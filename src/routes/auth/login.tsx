import { createFileRoute } from '@tanstack/react-router'
import { Clapperboard, Copy, Loader } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../../lib/auth-context'
import { exchangePinForToken, getCurrentPlexUser, initiatePlexLogin } from '../../lib/plex-auth'

export const Route = createFileRoute('/auth/login')({ component: LoginPage })

function LoginPage() {
  const { login } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [authUrl, setAuthUrl] = useState<string | null>(null)
  const [pinCode, setPinCode] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const handleSignIn = async () => {
    setIsLoading(true)
    setError(null)

    try {
      // Step 1: Initiate the Plex login flow
      const { pinId: newPinId, pinCode: code, authUrl: url } = await initiatePlexLogin()
      setPinCode(code)
      setAuthUrl(url)

      // Open Plex auth URL in a new popup window
      const authWindow = window.open(url, 'PlexAuth', 'width=800,height=600')

      // Step 2: Poll for PIN validation
      const accessToken = await exchangePinForToken(newPinId, 120) // 2 minute timeout

      // Close the auth window after authentication completes or times out
      if (authWindow && !authWindow.closed) {
        authWindow.close()
      }

      if (!accessToken) {
        setError('Authentication timed out or was cancelled.')
        setIsLoading(false)
        return
      }

      // Step 3: Get user information
      const user = await getCurrentPlexUser(accessToken)
      if (!user) {
        setError('Failed to fetch user information.')
        setIsLoading(false)
        return
      }

      // Step 4: Store auth data and redirect
      login(accessToken, user)

      // Redirect to dashboard
      window.location.href = '/'
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred during authentication'
      console.error('Authentication error:', err)
      setError(errorMessage)
      setIsLoading(false)
    }
  }

  const copyToClipboard = () => {
    if (pinCode) {
      navigator.clipboard.writeText(pinCode)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-900 to-black text-white flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <Clapperboard className="w-16 h-16 text-cyan-400" />
          </div>
          <h1 className="text-4xl font-bold mb-2">ScreenRoll</h1>
          <p className="text-gray-400">Sign in with your Plex account</p>
        </div>

        <div className="bg-gray-800 rounded-lg p-8 border border-gray-700">
          {error && (
            <div className="mb-4 p-4 bg-red-900/20 border border-red-700 rounded-lg text-red-200 text-sm">
              {error}
            </div>
          )}

          {pinCode && !isLoading && (
            <div className="mb-6 p-4 bg-blue-900/20 border border-blue-700 rounded-lg text-blue-200">
              <p className="font-semibold mb-3 text-sm">Follow these steps:</p>
              <ol className="text-sm space-y-2 mb-4">
                <li className="flex gap-2">
                  <span className="font-bold text-cyan-400">1.</span>
                  <span>Click the button below to open Plex</span>
                </li>
                <li className="flex gap-2">
                  <span className="font-bold text-cyan-400">2.</span>
                  <span>Log in to your Plex account</span>
                </li>
                <li className="flex gap-2">
                  <span className="font-bold text-cyan-400">3.</span>
                  <span>Enter this code when prompted:</span>
                </li>
              </ol>
              <div className="bg-gray-900 rounded p-4 flex items-center justify-between">
                <code className="text-cyan-400 font-mono text-xl font-bold tracking-widest">
                  {pinCode}
                </code>
                <button
                  onClick={copyToClipboard}
                  className="ml-3 p-2 hover:bg-gray-700 rounded transition-colors"
                  title="Copy code"
                >
                  <Copy className="w-5 h-5" />
                </button>
              </div>
              {copied && <p className="text-green-400 text-xs mt-2">Copied to clipboard!</p>}
            </div>
          )}

          <button
            onClick={handleSignIn}
            disabled={isLoading}
            className="w-full px-6 py-3 bg-cyan-500 hover:bg-cyan-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-black font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            {isLoading && <Loader className="w-4 h-4 animate-spin" />}
            {isLoading ? 'Waiting for authorization...' : 'Sign in with Plex'}
          </button>

          {authUrl && (
            <a
              href={authUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full mt-4 px-6 py-3 bg-cyan-500 hover:bg-cyan-600 text-black font-bold rounded-lg transition-colors block text-center"
            >
              Open Plex Login
            </a>
          )}

          <p className="text-gray-400 text-sm text-center mt-6">
            ScreenRoll uses Plex's secure OAuth authentication. No passwords are shared with us.
          </p>
        </div>
      </div>
    </div>
  )
}
