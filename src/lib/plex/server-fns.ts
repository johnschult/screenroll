import {
  createPlayer,
  deletePlayer,
  getPlayer,
  listPlayers,
  updatePlayer,
  upsertPlayer,
} from '@/lib/db'
import { createServerFn } from '@tanstack/react-start'

type PlayerInput = {
  player: Record<string, unknown>
}

type MachineIdentifierInput = {
  machineIdentifier: string
}

type UpdatePlayerInput = {
  machineIdentifier: string
  patch: Record<string, unknown>
}

type UpsertPlayersInput = {
  players: Array<Record<string, unknown>>
}

function validateMachineIdentifierInput(data: unknown): MachineIdentifierInput {
  if (typeof data !== 'object' || data === null)
    throw new Error('Invalid payload')
  const d = data as { machineIdentifier?: unknown }
  if (typeof d.machineIdentifier !== 'string' || !d.machineIdentifier) {
    throw new Error('Missing machineIdentifier')
  }
  return { machineIdentifier: d.machineIdentifier }
}

function toPlayer(p: Record<string, unknown>) {
  const machineIdentifier = p.machineIdentifier
  if (typeof machineIdentifier !== 'string' || !machineIdentifier) {
    throw new Error('Player missing machineIdentifier')
  }
  return {
    machineIdentifier,
    address: typeof p.address === 'string' ? p.address : undefined,
    device: typeof p.device === 'string' ? p.device : undefined,
    model: typeof p.model === 'string' ? p.model : undefined,
    platform: typeof p.platform === 'string' ? p.platform : undefined,
    platformVersion:
      typeof p.platformVersion === 'string' ? p.platformVersion : undefined,
    product: typeof p.product === 'string' ? p.product : undefined,
    profile: typeof p.profile === 'string' ? p.profile : undefined,
    remotePublicAddress:
      typeof p.remotePublicAddress === 'string'
        ? p.remotePublicAddress
        : undefined,
    title: typeof p.title === 'string' ? p.title : undefined,
    vendor: typeof p.vendor === 'string' ? p.vendor : undefined,
    version: typeof p.version === 'string' ? p.version : undefined,
    local: typeof p.local === 'boolean' ? p.local : undefined,
    relayed: typeof p.relayed === 'boolean' ? p.relayed : undefined,
    secure: typeof p.secure === 'boolean' ? p.secure : undefined,
    state:
      p.state === 'playing' || p.state === 'paused'
        ? (p.state as 'playing' | 'paused')
        : undefined,
    userID: typeof p.userID === 'number' ? p.userID : undefined,
  }
}

function validatePlayerInput(data: unknown): PlayerInput {
  if (typeof data !== 'object' || data === null)
    throw new Error('Invalid payload')
  const d = data as { player?: unknown }
  if (typeof d.player !== 'object' || d.player === null)
    throw new Error('Missing player')
  // validate required fields
  toPlayer(d.player as Record<string, unknown>)
  return { player: d.player as Record<string, unknown> }
}

function validateUpdatePlayerInput(data: unknown): UpdatePlayerInput {
  if (typeof data !== 'object' || data === null)
    throw new Error('Invalid payload')
  const d = data as { machineIdentifier?: unknown; patch?: unknown }
  if (typeof d.machineIdentifier !== 'string' || !d.machineIdentifier) {
    throw new Error('Missing machineIdentifier')
  }
  if (typeof d.patch !== 'object' || d.patch === null) {
    throw new Error('Missing patch')
  }
  return {
    machineIdentifier: d.machineIdentifier,
    patch: d.patch as Record<string, unknown>,
  }
}

function validateUpsertPlayersInput(data: unknown): UpsertPlayersInput {
  if (typeof data !== 'object' || data === null) {
    throw new Error('Invalid payload')
  }

  const d = data as { players?: unknown }
  if (!Array.isArray(d.players)) {
    throw new Error('Missing players')
  }

  // Minimal validation: ensure each player has a machineIdentifier string
  for (const p of d.players) {
    if (typeof p !== 'object' || p === null) {
      throw new Error('Invalid player')
    }
    const machineIdentifier = (p as { machineIdentifier?: unknown })
      .machineIdentifier
    if (typeof machineIdentifier !== 'string' || !machineIdentifier) {
      throw new Error('Player missing machineIdentifier')
    }
  }

  return { players: d.players as Array<Record<string, unknown>> }
}

export const listPlayersServerFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    return await listPlayers()
  }
)

export const getPlayerServerFn = createServerFn({ method: 'POST' })
  .inputValidator(validateMachineIdentifierInput)
  .handler(async ({ data }) => {
    return await getPlayer(data.machineIdentifier)
  })

export const createPlayerServerFn = createServerFn({ method: 'POST' })
  .inputValidator(validatePlayerInput)
  .handler(async ({ data }) => {
    await createPlayer(toPlayer(data.player))
    return { success: true }
  })

export const updatePlayerServerFn = createServerFn({ method: 'POST' })
  .inputValidator(validateUpdatePlayerInput)
  .handler(async ({ data }) => {
    await updatePlayer(
      data.machineIdentifier,
      toPlayer({ machineIdentifier: data.machineIdentifier, ...data.patch })
    )
    return { success: true }
  })

export const deletePlayerServerFn = createServerFn({ method: 'POST' })
  .inputValidator(validateMachineIdentifierInput)
  .handler(async ({ data }) => {
    await deletePlayer(data.machineIdentifier)
    return { success: true }
  })

export const upsertPlayerServerFn = createServerFn({ method: 'POST' })
  .inputValidator(validatePlayerInput)
  .handler(async ({ data }) => {
    await upsertPlayer(toPlayer(data.player))
    return { success: true }
  })

export const upsertPlayersServerFn = createServerFn({ method: 'POST' })
  .inputValidator(validateUpsertPlayersInput)
  .handler(async ({ data }) => {
    // Upsert sequentially to keep sqlite writes simple/consistent.
    for (const p of data.players) {
      await upsertPlayer(toPlayer(p))
    }

    return { success: true, count: data.players.length }
  })
