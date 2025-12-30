import { Link } from '@tanstack/react-router'
import { Clapperboard, Image, LogOut, Menu, Settings, X } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../lib/auth-context'
import { plexLoginFlow } from '../lib/plex-auth'
import PlexChevron from './PlexChevron'

export default function Header() {
  const { isAuthenticated, user, logout, login, isLoading } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [isLoadingPlex, setIsLoadingPlex] = useState(false)

  const handleSignIn = async () => {
    setIsLoadingPlex(true)
    try {
      await plexLoginFlow({ login })
    } finally {
      setIsLoadingPlex(false)
    }
  }
  return (
    <>
      <header className="p-4 flex items-center bg-gray-900 text-white shadow-lg border-b border-gray-700">
        <button
          onClick={() => setIsOpen(true)}
          className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
          aria-label="Open menu"
        >
          <Menu size={24} />
        </button>
        <h1 className="ml-4 text-2xl font-bold flex items-center gap-2">
          <Clapperboard className="w-6 h-6 text-cyan-400" />
          <Link to="/" className="hover:text-cyan-400 transition-colors uppercase">
            ScreenRoll
          </Link>
        </h1>
        <div className="flex-1" />
        <div className="flex items-center min-h-11">
          {/* Fade transition for auth area, keep everything in a row */}
          <div
            className={`flex flex-row items-center gap-4 transition-opacity duration-200 ease-in-out ${isLoading ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
          >
            {isAuthenticated && user ? (
              <>
                {user.thumb && (
                  <img
                    src={user.thumb}
                    alt={user.username}
                    className="w-10 h-10 rounded-full border border-cyan-400"
                  />
                )}
                <span className="text-sm text-gray-300 whitespace-nowrap">
                  <span className="font-semibold text-white">{user.username}</span>
                </span>
                <button
                  onClick={() => {
                    logout()
                    window.location.href = '/'
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors text-sm font-extrabold"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </>
            ) : (
              <button
                onClick={handleSignIn}
                className="flex items-center gap-2 px-4 py-2 bg-plex-gamboge hover:bg-plex-gamboge/80 rounded-lg transition-colors text-sm font-bold text-black"
                disabled={isLoadingPlex}
              >
                <PlexChevron />
                {isLoadingPlex ? 'Signing in...' : 'Sign in with Plex'}
              </button>
            )}
          </div>
        </div>
      </header>

      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-gray-900 text-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <h2 className="text-xl font-bold">Navigation</h2>
          <button
            onClick={() => setIsOpen(false)}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
            aria-label="Close menu"
          >
            <X size={24} />
          </button>
        </div>
        <nav className="flex-1 p-4 overflow-y-auto">
                    <Link
                      to="/"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-800 transition-colors mb-2"
                    >
                      <Clapperboard size={20} />
                      <span className="font-medium">Home</span>
                    </Link>
          <Link
            to="/now-playing"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-800 transition-colors mb-2"
          >
            <Clapperboard size={20} />
            <span className="font-medium">Now Playing</span>
          </Link>
          <Link
            to="/design-poster"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-800 transition-colors mb-2"
          >
            <Image size={20} />
            <span className="font-medium">Design Poster</span>
          </Link>
          <Link
            to="/customize-display"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-800 transition-colors mb-2"
          >
            <Settings size={20} />
            <span className="font-medium">Customize Display</span>
          </Link>
        </nav>
      </aside>
    </>
  )
}
