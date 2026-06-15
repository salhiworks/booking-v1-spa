import { Navigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { ReactNode } from 'react'

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, isAdmin, loading, checkingAdmin } = useAuth()

  if (loading || checkingAdmin) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-cream-50 text-clay-300 gap-4">
        <Loader2 size={28} className="animate-spin text-sage-500" />
        <div className="text-sm tracking-wider-2 uppercase">Verifying access…</div>
      </div>
    )
  }

  if (!user) return <Navigate to="/admin" replace />

  if (!isAdmin) return <Navigate to="/admin" replace />

  return <>{children}</>
}
