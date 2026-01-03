import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/customize-display')({
  component: CustomizeDisplayPage,
})

function CustomizeDisplayPage() {
  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center">
      <h1 className="text-3xl font-bold text-white mb-4">Customize Display</h1>
      <p className="text-gray-300">
        This page will let you choose headings, colors, and layout options.
      </p>
    </div>
  )
}
