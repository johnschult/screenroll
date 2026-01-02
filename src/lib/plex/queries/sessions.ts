import type { User } from '@/lib/auth'
import type { Player } from '@/lib/plex/types'
import { PlexAPI } from '@lukehagar/plexjs'
import type { Metadata } from '@lukehagar/plexjs/sdk/models/shared'
import { queryOptions } from '@tanstack/react-query'
import { upsertPlayersServerFn } from '../server-fns'

// convert integer to Mbps for example 23 Mbps from 23634
export function formatBandwidth(bandwidth: number): string {
  const mbps = bandwidth / 1024
  return `${mbps.toFixed()} Mbps`
}

// {"json":{"address":"192.168.68.92","device":"Apple TV","machineIdentifier":"F9206776-D8D2-4EA7-8C52-83CBF0A741D1","model":"11,1","platform":"tvOS","platformVersion":"26.3","playbackId":"90074A79-BDB6-4438-B589-0B1762B8EF0C","playbackSessionId":"EE984B63-1B8F-4CF9-869A-7DF2AE5E5E63","product":"Plex for Apple TV","profile":"tvOS","remotePublicAddress":"24.98.132.96","state":"playing","title":"Apple TV","vendor":"Apple","version":"8.45","local":true,"relayed":false,"secure":true,"userID":1}}

export interface Session {
  bandwidth?: number
  location?: string
}
export interface EnhancedMetadata extends Metadata {
  live?: string
  User: User
  Player: Player
  Session: Session
}

// Accepts an optional onUnauthorized callback to handle sign-out
async function fetchSessions(token: string): Promise<EnhancedMetadata[]> {
  const serverURL = import.meta.env?.VITE_PLEX_SERVER_URL as string

  const plexAPI = new PlexAPI({
    token,
    serverURL,
  })

  let sessions: EnhancedMetadata[] = []
  try {
    const result = await plexAPI.status.listSessions()
    sessions =
      (result.object?.mediaContainer?.metadata as EnhancedMetadata[]) || []
  } catch (err: unknown) {
    if (
      (typeof err === 'object' &&
        err !== null &&
        'name' in err &&
        (err as { name: string }).name === 'SDKValidationError') ||
      (err as { name: string }).name === 'ResponseValidationError'
    ) {
      const body = (err as { body?: unknown }).body
      const rawData = typeof body === 'string' ? JSON.parse(body) : body

      // Manually cast the raw "Metadata" array to the SDK type
      sessions = (rawData?.MediaContainer?.Metadata as EnhancedMetadata[]) || []
    } else {
      throw err
    }
  }

  if (sessions?.length) {
    // Fire-and-forget server-side sync. Keep DB logic out of the browser bundle.
    void upsertPlayersServerFn({
      data: { players: sessions.map((s) => s.Player) },
    }).catch((e: unknown) => {
      console.error('Failed to upsert players:', e)
    })
  }
  return sessions || []
}

// Accepts an optional onUnauthorized callback to handle sign-out
export const sessionsQuery = (token: string | null) => {
  return queryOptions({
    queryKey: ['plex', 'sessions', token],
    queryFn: () => {
      if (!token) return Promise.resolve([] as EnhancedMetadata[])
      return fetchSessions(token)
    },
    enabled: !!token,
    refetchInterval: 10 * 1000, // Refetch every 10 seconds
  })
}

export enum ContentRating {
  'NC-17' = 'NC-17',
  'PG-13' = 'PG-13',
  'TV-14' = 'TV-14',
  'TV-G' = 'TV-G',
  'TV-MA' = 'TV-MA',
  'TV-PG' = 'TV-PG',
  'TV-Y' = 'TV-Y',
  'TV-Y7' = 'TV-Y7',
  G = 'G',
  PG = 'PG',
  R = 'R',
}

enum Glyph {
  E = 'E',
  q = 'q',
  Q = 'Q',
  r = 'r',
  R = 'R',
  t = 't',
  T = 'T',
  u = 'u',
  w = 'w',
  W = 'W',
  y = 'y',
}

export const ratingGlyphs: Record<ContentRating, Glyph> = {
  [ContentRating.G]: Glyph.Q,
  [ContentRating.PG]: Glyph.W,
  [ContentRating.R]: Glyph.R,
  [ContentRating['NC-17']]: Glyph.T,
  [ContentRating['PG-13']]: Glyph.E,
  [ContentRating['TV-14']]: Glyph.y,
  [ContentRating['TV-G']]: Glyph.r,
  [ContentRating['TV-MA']]: Glyph.u,
  [ContentRating['TV-PG']]: Glyph.t,
  [ContentRating['TV-Y']]: Glyph.q,
  [ContentRating['TV-Y7']]: Glyph.w,
}
