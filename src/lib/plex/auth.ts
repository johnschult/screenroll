import type { User } from '@/lib/auth'

// Plex OAuth Configuration
const PLEX_CLIENT_ID = import.meta.env.VITE_PLEX_CLIENT_ID || 'screenroll'
const PLEX_PRODUCT = 'ScreenRoll'
const PLEX_API_URL = 'https://plex.tv/api/v2'
const PLEX_AUTH_URL = 'https://app.plex.tv/auth'

/**
 * Validate Plex token by calling /user endpoint. Returns true if valid, false if not.
 */
export async function validatePlexToken(accessToken: string): Promise<boolean> {
  try {
    const response = await fetch(`${PLEX_API_URL}/user`, {
      headers: {
        'X-Plex-Token': accessToken,
        Accept: 'application/json',
      },
    })
    return response.ok
  } catch {
    return false
  }
}

export interface PlexAuthConfig {
  clientId: string
  redirectUri: string
}

/**
 * Generate a unique PIN for OAuth flow
 */
export async function generatePlexPin(): Promise<{ id: string; code: string }> {
  try {
    const response = await fetch('https://plex.tv/api/v2/pins', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
        'X-Plex-Product': PLEX_PRODUCT,
        'X-Plex-Client-Identifier': PLEX_CLIENT_ID,
      },
      body: new URLSearchParams({
        strong: 'true',
      }).toString(),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Plex API error:', response.status, errorText)
      throw new Error(`Failed to generate PIN: ${response.status}`)
    }

    const data = (await response.json()) as { id: string; code: string }
    console.log('PIN generated:', data)
    return { id: data.id, code: data.code }
  } catch (error) {
    console.error('Error generating Plex PIN:', error)
    throw error
  }
}

/**
 * Get the Plex authentication URL using PIN-based OAuth flow
 */
export function getPlexAuthUrl(pinCode: string): string {
  const forwardUrl = `${window.location.origin}/auth/callback`

  const params = new URLSearchParams({
    clientID: PLEX_CLIENT_ID,
    code: pinCode,
    forwardUrl: forwardUrl,
  })

  return `${PLEX_AUTH_URL}#?${params.toString()}`
}

/**
 * Check if a PIN has been authorized and get the auth token
 */
export async function checkPlexPin(pinId: string): Promise<string | null> {
  try {
    const response = await fetch(`https://plex.tv/api/v2/pins/${pinId}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        'X-Plex-Client-Identifier': PLEX_CLIENT_ID,
        'X-Plex-Product': PLEX_PRODUCT,
      },
    })

    if (!response.ok) {
      return null
    }

    const data = (await response.json()) as { authToken?: string; id?: string }
    return data.authToken || null
  } catch (error) {
    console.error('Error checking Plex PIN:', error)
    return null
  }
}

/**
 * Get the currently authenticated user's information
 */
export async function getCurrentPlexUser(
  accessToken: string
): Promise<User | null> {
  try {
    const response = await fetch(`${PLEX_API_URL}/user`, {
      headers: {
        'X-Plex-Token': accessToken,
        Accept: 'application/json',
      },
    })

    if (!response.ok) {
      return null
    }

    const data = (await response.json()) as {
      id: number
      email: string
      username: string
      thumb?: string
    }

    return {
      id: String(data.id),
      email: data.email,
      username: data.username,
      thumb: data.thumb,
    }
  } catch (error) {
    console.error('Error fetching Plex user:', error)
    return null
  }
}

/**
 * Initiate Plex login flow
 */
export async function initiatePlexLogin(): Promise<{
  pinId: string
  pinCode: string
  authUrl: string
}> {
  const { id, code } = await generatePlexPin()
  const authUrl = getPlexAuthUrl(code)

  return {
    pinId: id,
    pinCode: code,
    authUrl,
  }
}

/**
 * Shared Plex login flow for UI components
 * Usage: await plexLoginFlow({ login, setError })
 */
export async function plexLoginFlow({
  login,
  setError,
}: {
  login: (token: string, user: User) => void
  setError?: (msg: string) => void
}) {
  try {
    const { pinId: newPinId, authUrl: url } = await initiatePlexLogin()
    // Center the Plex auth popup window
    const popupWidth = 800
    const popupHeight = 700
    const left = window.screenX + (window.outerWidth - popupWidth) / 2
    const top = window.screenY + (window.outerHeight - popupHeight) / 2
    const windowFeatures = `width=${popupWidth},height=${popupHeight},left=${left},top=${top},resizable,scrollbars`
    const authWindow = window.open(url, 'PlexAuth', windowFeatures)
    let accessToken: string | null = null
    let cancelled = false
    // Poll for both PIN validation and window closure
    await new Promise<void>((resolve) => {
      const maxAttempts = 120
      let attempts = 0
      const interval = setInterval(async () => {
        attempts++
        // Check if window is closed
        if (authWindow?.closed) {
          cancelled = true
          clearInterval(interval)
          resolve()
          return
        }
        // Check for token
        const token = await checkPlexPin(newPinId)
        if (token) {
          accessToken = token
          clearInterval(interval)
          resolve()
          return
        }
        if (attempts >= maxAttempts) {
          clearInterval(interval)
          resolve()
        }
      }, 1000)
    })
    if (authWindow && !authWindow.closed) {
      authWindow.close()
    }
    if (!accessToken || cancelled) {
      if (setError) setError('Authentication timed out or was cancelled.')
      return
    }
    const plexUser = await getCurrentPlexUser(accessToken)
    if (!plexUser) {
      if (setError) setError('Failed to fetch user information.')
      return
    }
    login(accessToken, plexUser)
    window.location.href = '/'
  } catch {
    if (setError) setError('Authentication failed.')
  }
}

/**
 * Exchange PIN for access token (polling)
 */
export async function exchangePinForToken(
  pinId: string,
  maxAttempts: number = 60
): Promise<string | null> {
  let attempts = 0

  return new Promise((resolve) => {
    const interval = setInterval(async () => {
      attempts++

      const token = await checkPlexPin(pinId)
      if (token) {
        clearInterval(interval)
        resolve(token)
        return
      }

      if (attempts >= maxAttempts) {
        clearInterval(interval)
        resolve(null)
      }
    }, 1000) // Check every second
  })
}
