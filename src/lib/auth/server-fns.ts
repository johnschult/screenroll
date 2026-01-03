import type { User } from '@/lib/auth/plex/types'
import { deleteAuth, getAuth, saveAuth } from '@/lib/db'
import { createServerFn } from '@tanstack/react-start'

export const getAuthServerFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    return await getAuth()
  }
)

function validateSaveAuthInput(data: unknown): {
  accessToken: string
  userData: User
} {
  if (typeof data !== 'object' || data === null) {
    throw new Error('Invalid auth payload')
  }

  const d = data as { accessToken?: unknown; userData?: unknown }

  if (typeof d.accessToken !== 'string' || !d.accessToken) {
    throw new Error('Missing accessToken')
  }

  if (typeof d.userData !== 'object' || d.userData === null) {
    throw new Error('Missing userData')
  }

  return {
    accessToken: d.accessToken,
    userData: d.userData as User,
  }
}

export const saveAuthServerFn = createServerFn({ method: 'POST' })
  .inputValidator(validateSaveAuthInput)
  .handler(async ({ data }) => {
    await saveAuth(data.accessToken, JSON.stringify(data.userData))
    return { success: true }
  })

export const deleteAuthServerFn = createServerFn({ method: 'POST' }).handler(
  async () => {
    await deleteAuth()
    return { success: true }
  }
)
