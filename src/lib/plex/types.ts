// Shared Plex domain types.
// Keep this file free of runtime imports so it can be safely used in both
// browser and server code without dragging server-only modules into the client bundle.

export interface Player {
  machineIdentifier: string
  address?: string
  device?: string
  model?: string
  platform?: string
  platformVersion?: string
  product?: string
  profile?: string
  remotePublicAddress?: string
  title?: string
  vendor?: string
  version?: string
  local?: boolean
  relayed?: boolean
  secure?: boolean
  state?: 'playing' | 'paused'
  userID?: number
}
