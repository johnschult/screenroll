import type { Tag } from '@lukehagar/plexjs/sdk/models/shared'

/**
 * Extract the key from the guid.
 * @param guid - The guid from session/metadata (Tag[] or string)
 * @returns The key for the session
 */
export const keyFromGuid = (
  guid: Tag[] | string | undefined
): string | null => {
  let guidStr: string

  if (!guid) return null
  if (typeof guid === 'string') {
    guidStr = guid
  } else if (Array.isArray(guid) && guid.length > 0) {
    guidStr = guid[0].tag ?? ''
  } else {
    return null
  }

  const match = guidStr.match(/plex:\/\/(movie|episode)\/(\w+)/)
  return match ? match[2] : null
}
