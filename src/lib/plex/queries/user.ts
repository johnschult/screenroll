import type { User } from '@/lib/auth'
import { queryOptions } from '@tanstack/react-query'

export async function fetchPlexUser(token: string): Promise<User> {
  const response = await fetch('https://plex.tv/api/v2/user', {
    headers: {
      'X-Plex-Token': token,
      Accept: 'application/json',
    },
  })
  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('401 Unauthorized')
    }
    throw new Error(`API error occurred: Status ${response.status}`)
  }
  const data = await response.json()
  // Map response to PlexUser type
  return {
    id: String(data.id),
    email: data.email,
    username: data.username,
    thumb: data.thumb,
  }
}

export const plexUserQuery = (token: string | null, logout: () => void) => {
  return queryOptions({
    queryKey: ['plex', 'user', token],
    queryFn: async (): Promise<User | null> => {
      if (!token) return null
      try {
        return await fetchPlexUser(token)
      } catch (err: unknown) {
        if (
          typeof err === 'object' &&
          err !== null &&
          'message' in err &&
          typeof (err as { message?: string }).message === 'string' &&
          ((err as { message: string }).message.includes('401') ||
            (err as { message: string }).message
              .toLowerCase()
              .includes('unauthorized'))
        ) {
          logout()
          return null
        }
        throw err
      }
    },
    enabled: !!token,
    refetchInterval: 30000, // every 30 seconds
  })
}
