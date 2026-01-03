import { queryOptions } from '@tanstack/react-query'

async function fetchEpisodeRating(
  token: string,
  ratingKey: string
): Promise<string | null> {
  const serverURL = import.meta.env?.VITE_PLEX_SERVER_URL as string
  const episodeURL = `${serverURL}/library/metadata/${ratingKey}?X-Plex-Token=${token}`

  const response = await fetch(episodeURL, {
    headers: {
      Accept: 'application/json',
      'X-Plex-Container-Format': 'json',
    },
  })

  if (!response.ok) {
    throw new Error(`Failed to fetch episode rating (${response.status})`)
  }

  const data: unknown = await response.json()

  // Plex commonly returns: { MediaContainer: { Metadata: [{ contentRating: "TV-14" }] } }
  const rating =
    typeof data === 'object' &&
    data !== null &&
    'MediaContainer' in data &&
    typeof (data as any).MediaContainer === 'object' &&
    (data as any).MediaContainer !== null
      ? (data as any).MediaContainer?.Metadata?.[0]?.contentRating
      : (data as any)?.contentRating

  return typeof rating === 'string' ? rating : null
}

export const episodeRatingQuery = (
  token: string | null,
  ratingKey: string | number | null | undefined
) =>
  queryOptions({
    queryKey: ['plex', 'episodeRating', ratingKey, token],
    enabled:
      !!token &&
      (typeof ratingKey === 'string' || typeof ratingKey === 'number'),
    staleTime: 5 * 60 * 1000,
    queryFn: () => {
      if (!token) return Promise.resolve(null)
      if (typeof ratingKey !== 'string' && typeof ratingKey !== 'number') {
        return Promise.resolve(null)
      }
      return fetchEpisodeRating(token, String(ratingKey))
    },
  })
