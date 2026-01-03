import { useAuth } from '@/lib/auth'
import { createFileRoute, Link } from '@tanstack/react-router'
import { Loader } from 'lucide-react'

export const Route = createFileRoute('/')({ component: HomeOrDashboard })

function HomeOrDashboard() {
  const { user, isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="min-h-[90vh] bg-gray-900 flex items-center justify-center">
        <Loader className="w-10 h-10 text-cyan-400 animate-spin" />
      </div>
    )
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-[90vh] bg-linear-to-br from-gray-900 to-black text-white flex items-center justify-center p-4">
        <div className="max-w-2xl text-center">
          <h1 className="text-5xl font-bold mb-4">ScreenRoll</h1>
          <p className="text-xl text-gray-300 mb-8">
            Showcase your Plex library with beautiful, customizable poster
            displays
          </p>
          <p className="text-gray-500 text-sm mt-8">
            Create stunning poster layouts and share your Now Playing content
          </p>
        </div>
      </div>
    )
  }

  // Dashboard content (from dashboard.tsx)
  return (
    <div className="min-h-[90vh] bg-gray-900">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Coming Soon Card: Now Playing */}
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-8 text-center hover:border-cyan-500/50 transition-colors flex flex-col">
            <div className="text-4xl mb-4">🎬</div>
            <h2 className="text-xl font-bold text-white mb-2">Now Playing</h2>
            <p className="text-gray-400 text-sm mb-4 grow">
              Display your Plex library's currently playing content
            </p>
            <Link
              to="/now-playing"
              className="w-full px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-black font-semibold rounded-lg transition-colors"
            >
              Go to Now Playing
            </Link>
          </div>
          {/* Coming Soon Card: Design Poster */}
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-8 text-center hover:border-cyan-500/50 transition-colors flex flex-col">
            <div className="text-4xl mb-4">🎨</div>
            <h2 className="text-xl font-bold text-white mb-2">Design Poster</h2>
            <p className="text-gray-400 text-sm mb-4 grow">
              Create custom poster layouts and styling
            </p>
            <button
              disabled
              type="button"
              className="disabled:opacity-50 disabled:cursor-not-allowed w-full px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-black font-semibold rounded-lg transition-colors"
            >
              Coming Soon
            </button>
          </div>
          {/* Coming Soon Card: Customize Display */}
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-8 text-center hover:border-cyan-500/50 transition-colors flex flex-col">
            <div className="text-4xl mb-4">⚙️</div>
            <h2 className="text-xl font-bold text-white mb-2">
              Customize Display
            </h2>
            <p className="text-gray-400 text-sm mb-4 grow">
              Choose headings, colors, and layout options
            </p>
            <button
              disabled
              type="button"
              className="disabled:opacity-50 disabled:cursor-not-allowed w-full px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-black font-semibold rounded-lg transition-colors"
            >
              Coming Soon
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
