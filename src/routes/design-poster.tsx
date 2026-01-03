import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/design-poster')({
  component: DesignPosterPage,
})

function DesignPosterPage() {
  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center">
      <h1 className="text-3xl font-bold text-white mb-4">Design Poster</h1>
      <p className="text-gray-300">
        This page will let you create custom poster layouts and styling.
      </p>
    </div>
  )
}
