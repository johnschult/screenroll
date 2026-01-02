import { queryOptions } from '@tanstack/react-query'
import { listPlayersServerFn } from '../server-fns'

export async function fetchPlayers() {
  const players = await listPlayersServerFn()
  return players
}

export const playersQuery = queryOptions({
  queryKey: ['plex', 'players'],
  queryFn: fetchPlayers,
})
