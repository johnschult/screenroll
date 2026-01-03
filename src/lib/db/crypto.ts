import crypto from 'node:crypto'

const ENVELOPE_PREFIX = 'enc:v1:'

function getPassphrase(): string | null {
  const v = process.env.AUTH_ENCRYPTION_KEY
  if (typeof v !== 'string' || v.trim().length === 0) return null
  return v
}

export function isAuthEncryptionEnabled(): boolean {
  return getPassphrase() !== null
}

export function isEncryptedAtRestValue(value: string): boolean {
  return value.startsWith(ENVELOPE_PREFIX)
}

function b64(buf: Buffer): string {
  return buf.toString('base64')
}

function fromB64(s: string): Buffer {
  return Buffer.from(s, 'base64')
}

function deriveKey(passphrase: string, salt: Buffer): Buffer {
  // scrypt gives us a stable 32-byte key from an env passphrase + per-record salt.
  return crypto.scryptSync(passphrase, salt, 32)
}

export function encryptForStorage(plaintext: string): string {
  const passphrase = getPassphrase()
  if (!passphrase) return plaintext

  const salt = crypto.randomBytes(16)
  const iv = crypto.randomBytes(12) // recommended length for GCM
  const key = deriveKey(passphrase, salt)

  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv)
  const ciphertext = Buffer.concat([
    cipher.update(plaintext, 'utf8'),
    cipher.final(),
  ])
  const tag = cipher.getAuthTag()

  // enc:v1:<salt>:<iv>:<tag>:<ciphertext>
  return `${ENVELOPE_PREFIX}${b64(salt)}:${b64(iv)}:${b64(tag)}:${b64(ciphertext)}`
}

export function decryptFromStorage(stored: string): string {
  const passphrase = getPassphrase()
  if (!passphrase) return stored
  if (!stored.startsWith(ENVELOPE_PREFIX)) return stored

  const payload = stored.slice(ENVELOPE_PREFIX.length)
  const parts = payload.split(':')
  if (parts.length !== 4) return stored

  const [saltB64, ivB64, tagB64, ciphertextB64] = parts
  const salt = fromB64(saltB64)
  const iv = fromB64(ivB64)
  const tag = fromB64(tagB64)
  const ciphertext = fromB64(ciphertextB64)

  const key = deriveKey(passphrase, salt)
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv)
  decipher.setAuthTag(tag)

  const plaintext = Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ]).toString('utf8')

  return plaintext
}


