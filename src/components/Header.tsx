import PlexChevron from '@/components/icons/plex-chevron'
import { useAuth } from '@/lib/auth'
import { plexLoginFlow } from '@/lib/plex/auth'
import { plexUserQuery } from '@/lib/plex/queries/user'
import { SiPlex } from '@icons-pack/react-simple-icons'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import {
  Clapperboard,
  Image,
  LogOut,
  Menu,
  Settings,
  TvMinimalPlay,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

export default function Header() {
  const { isAuthenticated, user, logout, login, isLoading, accessToken } =
    useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [isLoadingPlex, setIsLoadingPlex] = useState(false)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useQuery(plexUserQuery(accessToken, logout))

  useEffect(() => {
    if (!isDropdownOpen) return
    function handleClick(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [isDropdownOpen])

  // Listen for Plex auth success message from popup
  useEffect(() => {
    function handlePlexAuthMessage(event: MessageEvent) {
      // Only accept messages from our own origin
      if (event.origin !== window.location.origin) return
      if (event.data && event.data.type === 'plex-auth-success') {
        // Trigger login flow again to complete sign-in
        plexLoginFlow({ login })
      }
    }
    window.addEventListener('message', handlePlexAuthMessage)
    return () => window.removeEventListener('message', handlePlexAuthMessage)
  }, [login])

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
          type="button"
          onClick={() => setIsOpen(true)}
          className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
          aria-label="Open menu"
        >
          <Menu size={24} />
        </button>
        <h1 className="ml-4 flex items-center gap-2">
          <Clapperboard className="w-8 h-8 text-cyan-400" />
          <Link
            to="/"
            className="hover:text-cyan-400 transition-colors uppercase font-bebasNeue text-[33px] -mb-1"
          >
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
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  className={`cursor-pointer flex items-center p-0 rounded-full border-2 border-cyan-400 focus:outline-none ${isDropdownOpen ? 'ring-2 ring-cyan-400' : ''}`}
                  onClick={() => setIsDropdownOpen((open) => !open)}
                  aria-haspopup="true"
                  aria-expanded={isDropdownOpen}
                >
                  <img
                    src={user.thumb}
                    alt={user.username}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                </button>
                {isDropdownOpen && (
                  <div
                    className="absolute right-0 mt-2 w-64 bg-gray-900 border border-gray-700 rounded-xl shadow-xl z-30 min-w-50 text-white animate-fade-in"
                    tabIndex={-1}
                  >
                    <div className="px-4 pt-4 border-b border-gray-800 flex flex-col gap-1">
                      <div className="flex gap-2">
                        <img
                          src={user.thumb}
                          alt={user.username}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                        <div className="flex flex-col">
                          <div className="font-semibold text-base">
                            {user.username}
                          </div>
                          <div className="text-xs text-gray-400">
                            {user.email}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-plex-gamboge/70 -mt-0.5 text-xs">
                              Signed in with
                            </span>
                            <SiPlex className="w-8 h-8 text-plex-gamboge/80" />
                          </div>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        logout()
                        window.location.href = '/'
                      }}
                      className="cursor-pointer w-full flex items-center gap-2 p-4 text-left text-sm text-red-400 hover:bg-gray-800 rounded-b-xl"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={handleSignIn}
                className="tracking-tight uppercase flex items-center gap-2 px-4 py-2 bg-plex-gamboge hover:bg-plex-gamboge/80 rounded-lg transition-colors text-sm font-bold text-black"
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
            type="button"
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
            to="/players"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-800 transition-colors mb-2"
          >
            <TvMinimalPlay size={20} />
            <span className="font-medium">Players</span>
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
