import { eq } from 'drizzle-orm'
import { auth as authTable } from '@/lib/db/schema'
import { orm } from '@/lib/db/client'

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
  return row
}

export async function saveAuth(
  accessToken: string,
  userData: string
): Promise<void> {
  const existing = await orm
    .select({ id: authTable.id })
    .from(authTable)
    .where(eq(authTable.id, 1))
    .get()

  if (existing) {
    await orm
      .update(authTable)
      .set({ accessToken, userData, updatedAt: new Date().toISOString() })
      .where(eq(authTable.id, 1))
      .run()
    return
  }

  await orm.insert(authTable).values({ id: 1, accessToken, userData }).run()
}

export async function deleteAuth(): Promise<void> {
  await orm.delete(authTable).where(eq(authTable.id, 1)).run()
}
