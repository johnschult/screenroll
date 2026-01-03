import { orm } from '@/lib/db/client'
import { players as playersTable } from '@/lib/db/schema'
import type { Player as PlexPlayer } from '@/lib/plex/types'
import { eq } from 'drizzle-orm'

export type Player = PlexPlayer

export interface PlayerRow extends Player {
  id: number
  createdAt: string | null
  updatedAt: string | null
}

export async function listPlayers(): Promise<PlayerRow[]> {
  const rows = await orm.select().from(playersTable).all()

  // Drizzle returns column names matching schema property names.
  return rows as unknown as PlayerRow[]
}

export async function getPlayer(
  machineIdentifier: string
): Promise<PlayerRow | null> {
  const row = await orm
    .select()
    .from(playersTable)
    .where(eq(playersTable.machineIdentifier, machineIdentifier))
    .get()

  return (row as unknown as PlayerRow | undefined) ?? null
}

export async function createPlayer(player: Player): Promise<void> {
  await orm
    .insert(playersTable)
    .values({
      machineIdentifier: player.machineIdentifier,
      address: player.address,
      device: player.device,
      model: player.model,
      platform: player.platform,
      platformVersion: player.platformVersion,
      product: player.product,
      profile: player.profile,
      remotePublicAddress: player.remotePublicAddress,
      title: player.title,
      vendor: player.vendor,
      version: player.version,
      local: player.local ?? null,
      relayed: player.relayed ?? null,
      secure: player.secure ?? null,
      userID: player.userID,
    })
    .run()
}

export async function upsertPlayer(player: Player): Promise<void> {
  const existing = await orm
    .select({ id: playersTable.id })
    .from(playersTable)
    .where(eq(playersTable.machineIdentifier, player.machineIdentifier))
    .get()

  if (existing) {
    await orm
      .update(playersTable)
      .set({
        address: player.address,
        friendlyName: player.address,
        device: player.device,
        model: player.model,
        platform: player.platform,
        platformVersion: player.platformVersion,
        product: player.product,
        profile: player.profile,
        remotePublicAddress: player.remotePublicAddress,
        title: player.title,
        vendor: player.vendor,
        version: player.version,
        local: player.local ?? null,
        relayed: player.relayed ?? null,
        secure: player.secure ?? null,
        userID: player.userID,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(playersTable.machineIdentifier, player.machineIdentifier))
      .run()
    return
  }

  await orm
    .insert(playersTable)
    .values({
      machineIdentifier: player.machineIdentifier,
      address: player.address,
      device: player.device,
      model: player.model,
      platform: player.platform,
      platformVersion: player.platformVersion,
      product: player.product,
      profile: player.profile,
      remotePublicAddress: player.remotePublicAddress,
      title: player.title,
      vendor: player.vendor,
      version: player.version,
      local: player.local ?? null,
      relayed: player.relayed ?? null,
      secure: player.secure ?? null,
      userID: player.userID,
    })
    .run()
}

export async function playerExists(
  machineIdentifier: string
): Promise<boolean> {
  const row = await orm
    .select({ id: playersTable.id })
    .from(playersTable)
    .where(eq(playersTable.machineIdentifier, machineIdentifier))
    .get()

  return !!row
}

export async function updatePlayer(
  machineIdentifier: string,
  patch: Partial<Player>
): Promise<void> {
  // Only update known columns.
  await orm
    .update(playersTable)
    .set({
      address: patch.address,
      device: patch.device,
      model: patch.model,
      platform: patch.platform,
      platformVersion: patch.platformVersion,
      product: patch.product,
      profile: patch.profile,
      remotePublicAddress: patch.remotePublicAddress,
      title: patch.title,
      vendor: patch.vendor,
      version: patch.version,
      local: patch.local ?? null,
      relayed: patch.relayed ?? null,
      secure: patch.secure ?? null,
      userID: patch.userID,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(playersTable.machineIdentifier, machineIdentifier))
    .run()
}

export async function deletePlayer(machineIdentifier: string): Promise<void> {
  await orm
    .delete(playersTable)
    .where(eq(playersTable.machineIdentifier, machineIdentifier))
    .run()
}
