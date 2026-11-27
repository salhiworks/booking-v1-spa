import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'

interface AuthState {
  session: Session | null
  user: User | null
  isAdmin: boolean
  loading: boolean
  checkingAdmin: boolean
  signIn: (email: string, password: string) => Promise<{ error: string | null }>
  signOut: () => Promise<void>
  refresh: () => Promise<void>
}

const AuthContext = createContext<AuthState | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)
  const [checkingAdmin, setCheckingAdmin] = useState(false)

  const checkAdmin = useCallback(async (userId: string) => {
    setCheckingAdmin(true)
    try {
      const { data, error } = await supabase
        .from('admin_users')
        .select('id')
        .eq('user_id', userId)
        .maybeSingle()
      if (error) {
        console.error('[auth] admin check failed', error)
        setIsAdmin(false)
        return
      }
      setIsAdmin(Boolean(data))
    } finally {
      setCheckingAdmin(false)
    }
  }, [])

  const refresh = useCallback(async () => {
    const { data } = await supabase.auth.getSession()
    setSession(data.session)
    if (data.session?.user) {
      await checkAdmin(data.session.user.id)
    } else {
      setIsAdmin(false)
    }
  }, [checkAdmin])

  useEffect(() => {
    let isMounted = true
    supabase.auth.getSession().then(async ({ data }) => {
      if (!isMounted) return
      setSession(data.session)
      if (data.session?.user) {
        await checkAdmin(data.session.user.id)
      }
      setLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      // Supabase: never await another Supabase call inside this callback (it can
      // deadlock the client, e.g. "Verifying access" forever). Run it right after.
      setTimeout(async () => {
        setSession(newSession)
        if (newSession?.user) {
          await checkAdmin(newSession.user.id)
        } else {
          setIsAdmin(false)
        }
      }, 0);
    })

    return () => {
      isMounted = false
      subscription.unsubscribe()
    }
  }, [checkAdmin])

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return { error: error.message }
    return { error: null }
  }, [])

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
    setIsAdmin(false)
  }, [])

  const value = useMemo<AuthState>(
    () => ({
      session,
      user: session?.user ?? null,
      isAdmin,
      loading,
      checkingAdmin,
      signIn,
      signOut,
      refresh,
    }),
    [session, isAdmin, loading, checkingAdmin, signIn, signOut, refresh]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
