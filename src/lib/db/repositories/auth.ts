import { orm } from '@/lib/db/client'
import {
  decryptFromStorage,
  encryptForStorage,
  isAuthEncryptionEnabled,
  isEncryptedAtRestValue,
} from '@/lib/db/crypto'
import { auth as authTable } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export async function getAuth(): Promise<{
  accessToken: string
  userData: string
} | null> {
  const row = await orm
    .select({
      accessToken: authTable.accessToken,
      userData: authTable.userData,
    })
    .from(authTable)
    .where(eq(authTable.id, 1))
    .get()

  if (!row) return null

  const accessToken = decryptFromStorage(row.accessToken)
  const userData = decryptFromStorage(row.userData)

  // Best-effort data upgrade: if encryption is enabled and the DB row is still
  // plaintext (from before AUTH_ENCRYPTION_KEY was configured), rewrite it.
  if (
    isAuthEncryptionEnabled() &&
    (!isEncryptedAtRestValue(row.accessToken) ||
      !isEncryptedAtRestValue(row.userData))
  ) {
    try {
      await orm
        .update(authTable)
        .set({
          accessToken: encryptForStorage(accessToken),
          userData: encryptForStorage(userData),
          updatedAt: new Date().toISOString(),
        })
        .where(eq(authTable.id, 1))
        .run()
    } catch {
      // Ignore upgrade failures; caller still gets decrypted values.
    }
  }

  return { accessToken, userData }
}

export async function saveAuth(
  accessToken: string,
  userData: string
): Promise<void> {
  const accessTokenToStore = encryptForStorage(accessToken)
  const userDataToStore = encryptForStorage(userData)

  const existing = await orm
    .select({ id: authTable.id })
    .from(authTable)
    .where(eq(authTable.id, 1))
    .get()

  if (existing) {
    await orm
      .update(authTable)
      .set({
        accessToken: accessTokenToStore,
        userData: userDataToStore,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(authTable.id, 1))
      .run()
    return
  }

  await orm
    .insert(authTable)
    .values({
      id: 1,
      accessToken: accessTokenToStore,
      userData: userDataToStore,
    })
    .run()
}

export async function deleteAuth(): Promise<void> {
  await orm.delete(authTable).where(eq(authTable.id, 1)).run()
}
