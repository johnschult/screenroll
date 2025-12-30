import { createFileRoute } from '@tanstack/react-router'
import { CheckCircle, Loader } from 'lucide-react'
import { useEffect, useState } from 'react'

export const Route = createFileRoute('/auth/callback')({
  component: AuthCallbackPage,
})

function AuthCallbackPage() {
  const [status, setStatus] = useState<'processing' | 'success' | 'error'>('processing')
  const [message, setMessage] = useState('Processing authentication...')

  useEffect(() => {
    // The actual authentication happens in the login page
    // This page serves as a callback endpoint but the main auth flow
    // is managed via PIN polling in the login component
    
    // You could add additional processing here if needed
    // For now, we'll just show success and the parent window will handle the redirect
    
    setTimeout(() => {
      setStatus('success')
      setMessage('Authentication successful! You can close this window.')
    }, 1000)
  }, [])

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-900 to-black text-white flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center">
        {status === 'processing' && (
          <>
            <Loader className="w-12 h-12 text-cyan-400 mx-auto mb-4 animate-spin" />
            <p className="text-lg">{message}</p>
          </>
        )}

        {status === 'success' && (
          <>
            <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-4" />
            <p className="text-lg">{message}</p>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="w-12 h-12 text-red-400 mx-auto mb-4">✕</div>
            <p className="text-lg text-red-400">{message}</p>
          </>
        )}
      </div>
    </div>
  )
}
