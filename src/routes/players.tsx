import { getPlayerIcon } from '@/components/session'
import type { Player } from '@/lib/db/repositories/plex/players'
import { playersQuery } from '@/lib/plex/queries/players'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'

const PlayerCard = ({ player }: { player: Player }) => {
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-8 text-center hover:border-cyan-500/50 transition-colors flex flex-col">
      <div className="flex items-center justify-center mb-4 text-2xl">
        {getPlayerIcon(player.platform ?? '')}
      </div>
      <h2 className="text-xl font-bold text-white mb-2">{player.address}</h2>
    </div>
  )
}

export const Route = createFileRoute('/players')({
  component: RouteComponent,
})

function RouteComponent() {
  const { data: players, isLoading, error } = useQuery(playersQuery)

  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
      {players?.map((player) => (
        <PlayerCard key={player.id} player={player} />
      ))}
    </div>
  )
}
