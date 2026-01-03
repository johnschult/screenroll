import { createFileRoute } from '@tanstack/react-router'
import { createClientOnlyFn } from '@tanstack/react-start'

export const Route = createFileRoute('/auth/callback')({
  component: CallbackClose,
})

const clientOnly = createClientOnlyFn(() => {
  if (window?.opener) {
    window.opener.postMessage(
      { type: 'plex-auth-success' },
      window.opener.location.origin
    )
    window.close()
  }
})

function CallbackClose() {
  clientOnly()
  return null
}
