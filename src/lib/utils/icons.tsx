import { Cloud, Network } from 'lucide-react'

export function getLocationIcon(location: string) {
  const className = 'w-3 h-3 text-gray-400'

  if (location === 'lan') {
    return <Network className={className} />
  } else if (location === 'wan') {
    return <Cloud className={className} />
  }
}
