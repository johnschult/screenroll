import { sql } from 'drizzle-orm'
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

export const auth = sqliteTable('auth', {
  id: integer('id')
    .primaryKey()
    .$default(() => 1),
  accessToken: text('access_token').notNull(),
  userData: text('user_data').notNull(),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').default(sql`CURRENT_TIMESTAMP`),
})

export const players = sqliteTable('players', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  friendlyName: text('friendly_name'),
  machineIdentifier: text('player_identifier').notNull().unique(),
  address: text('address'),
  device: text('device'),
  model: text('model'),
  platform: text('platform'),
  platformVersion: text('platform_version'),
  product: text('product'),
  profile: text('profile'),
  remotePublicAddress: text('remote_public_address'),
  title: text('title'),
  vendor: text('vendor'),
  version: text('version'),
  local: integer('local', { mode: 'boolean' }),
  relayed: integer('relayed', { mode: 'boolean' }),
  secure: integer('secure', { mode: 'boolean' }),
  userID: integer('user_id'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').default(sql`CURRENT_TIMESTAMP`),
})
