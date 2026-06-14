/* eslint-disable react-refresh/only-export-components, react-hooks/set-state-in-effect */
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Role, Profile } from '../types'
import { hasSupabaseConfig, supabase, supabaseConfigError } from '../lib/supabase'

interface AuthContextValue {
  profile: Profile | null
  isAuthenticated: boolean
  isLoading: boolean
  authMode: 'supabase'
  setupError: string
  signInWithPassword: (email: string, password: string) => Promise<void>
  signUpWithPassword: (
    email: string,
    password: string,
    fullName: string,
  ) => Promise<{ requiresEmailConfirmation: boolean }>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function mapProfile(row: {
  id: string
  email: string | null
  full_name: string | null
  role: string
  is_active: boolean | null
  created_at?: string | null
  updated_at?: string | null
}): Profile {
  return {
    id: row.id,
    email: row.email ?? '',
    fullName: row.full_name ?? row.email ?? 'User',
    role: row.role as Role,
    isActive: Boolean(row.is_active),
    createdAt: row.created_at ?? undefined,
    updatedAt: row.updated_at ?? undefined,
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isLoading, setIsLoading] = useState(hasSupabaseConfig)

  async function loadProfile() {
    if (!hasSupabaseConfig) {
      setProfile(null)
      setIsLoading(false)
      return
    }

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      setProfile(null)
      setIsLoading(false)
      return
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('id,email,full_name,role,is_active,created_at,updated_at')
      .eq('id', user.id)
      .maybeSingle()

    if (error) {
      setProfile(null)
      setIsLoading(false)
      throw error
    }

    if (!data || !data.is_active) {
      await supabase.auth.signOut()
      setProfile(null)
      setIsLoading(false)
      return
    }

    setProfile(mapProfile(data))
    setIsLoading(false)
  }

  useEffect(() => {
    let isMounted = true

    loadProfile().catch(() => {
      if (isMounted) {
        setProfile(null)
        setIsLoading(false)
      }
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) {
        setProfile(null)
        setIsLoading(false)
        return
      }

      loadProfile().catch(() => {
        setProfile(null)
        setIsLoading(false)
      })
    })

    return () => {
      isMounted = false
      subscription.unsubscribe()
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      profile,
      isAuthenticated: Boolean(profile),
      isLoading,
      authMode: 'supabase',
      setupError: supabaseConfigError,
      async signInWithPassword(email, password) {
        if (!hasSupabaseConfig) {
          throw new Error(supabaseConfigError)
        }

        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) {
          throw error
        }
        await loadProfile()
      },
      async signUpWithPassword(email, password, fullName) {
        if (!hasSupabaseConfig) {
          throw new Error(supabaseConfigError)
        }

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
            },
            emailRedirectTo: `${window.location.origin}/app/dashboard`,
          },
        })
        if (error) {
          throw error
        }
        if (!data.session) {
          return { requiresEmailConfirmation: true }
        }
        await loadProfile()
        return { requiresEmailConfirmation: false }
      },
      async signOut() {
        if (hasSupabaseConfig) {
          await supabase.auth.signOut()
        }
        setProfile(null)
      },
      refreshProfile: loadProfile,
    }),
    [isLoading, profile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return value
}
