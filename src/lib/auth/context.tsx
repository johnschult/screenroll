import type { User } from '@/lib/auth/plex/types'
import {
  deleteAuthServerFn,
  getAuthServerFn,
  saveAuthServerFn,
} from '@/lib/auth/server-fns'
import type React from 'react'
import { createContext, useContext, useEffect, useState } from 'react'

export interface AuthContextType {
  user: User | null
  accessToken: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (accessToken: string, user: User) => void
  logout: () => void
  checkAuth: () => Promise<boolean>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null)
  const [accessToken, setAccessToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const restoreAuth = async () => {
      try {
        const data = await getAuthServerFn()
        if (data?.accessToken && data?.userData) {
          setAccessToken(data.accessToken)
          setUser(JSON.parse(data.userData) as User)
        }
      } catch (error) {
        console.error('Failed to restore auth state:', error)
      } finally {
        setIsLoading(false)
      }
    }

    restoreAuth()
  }, [])

  const login = async (token: string, userData: User) => {
    setAccessToken(token)
    setUser(userData)
    try {
      await saveAuthServerFn({ data: { accessToken: token, userData } })
    } catch (error) {
      console.error('Failed to save auth to database:', error)
    }
  }

  const logout = async () => {
    setAccessToken(null)
    setUser(null)
    try {
      await deleteAuthServerFn()
    } catch (error) {
      console.error('Failed to delete auth from database:', error)
    }
    window.location.href = '/'
  }

  const checkAuth = async (): Promise<boolean> => {
    if (!accessToken) {
      return false
    }

    try {
      const response = await fetch('https://plex.tv/api/v2/user', {
        headers: {
          'X-Plex-Token': accessToken,
        },
      })

      if (!response.ok) {
        logout()
        return false
      }

      return true
    } catch (error) {
      console.error('Failed to verify auth:', error)
      logout()
      return false
    }
  }

  const value: AuthContextType = {
    user,
    accessToken,
    isAuthenticated: !!accessToken && !!user,
    isLoading,
    login,
    logout,
    checkAuth,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
