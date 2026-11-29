import { useState, FormEvent, useEffect } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { ArrowRight, KeyRound, Loader2, Mail, ShieldAlert } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { Logo } from '@/components/ui/Logo'
import { images } from '@/data/images'

export default function AdminLogin() {
  const { signIn, user, isAdmin, loading, checkingAdmin, signOut } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [signedInButNotAdmin, setSignedInButNotAdmin] = useState(false)

  useEffect(() => {
    if (!loading && !checkingAdmin && user && !isAdmin) {
      setSignedInButNotAdmin(true)
    } else {
      setSignedInButNotAdmin(false)
    }
  }, [user, isAdmin, loading, checkingAdmin])

  if (!loading && !checkingAdmin && user && isAdmin) {
    return <Navigate to="/admin/overview" replace />
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    const { error } = await signIn(email, password)
    if (error) setError(error)
    setSubmitting(false)
  }

  const showLoadingCover = loading || Boolean(!submitting && user && checkingAdmin)

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-cream-50">
      {/* Visual side */}
      <div className="relative hidden lg:block overflow-hidden">
        <img
          src={images.about}
          alt="Calming spa interior"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-olive-700/85 via-olive-600/70 to-espresso-500/80" />
        <div className="relative h-full p-14 flex flex-col justify-between text-cream-50">
          <Logo variant="light" />
          <div>
            <div className="text-[11px] uppercase tracking-wider-2 text-gold-200 mb-3">
              Staff Portal
            </div>
            <h1 className="font-display text-5xl xl:text-6xl leading-[1.04] max-w-md">
              Tend the sanctuary, <em className="italic font-light text-clay-200">with care</em>.
            </h1>
            <p className="mt-6 text-cream-100/80 max-w-md leading-relaxed">
              A quiet console for therapists and managers — manage reservations,
              compose treatments, and keep the rhythm of the house.
            </p>
          </div>
          <div className="text-xs text-cream-100/55 tracking-wide">
            Authorized personnel only. All sessions are encrypted.
          </div>
        </div>
      </div>

      {/* Form side */}
      <div className="flex items-center justify-center p-8 sm:p-14">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-10">
            <Logo />
          </div>

          <div className="eyebrow mb-3">
            <span className="h-px w-6 bg-gold-300" />
            Staff sign in
          </div>
          <h2 className="font-display text-4xl text-olive-700 leading-tight">
            Welcome back.
          </h2>
          <p className="text-espresso-300 mt-2">
            Sign in with your authorized credentials to continue.
          </p>

          {signedInButNotAdmin && (
            <div className="mt-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 flex gap-3">
              <ShieldAlert size={18} className="shrink-0 mt-0.5" />
              <div className="text-sm">
                <div className="font-medium">You're signed in, but not authorized as an admin.</div>
                <p className="text-amber-700/80 mt-1">
                  Please contact your spa manager to be added to the admin team.
                </p>
                <button
                  onClick={signOut}
                  className="mt-2 text-amber-900 underline underline-offset-2 hover:text-amber-700"
                >
                  Sign out
                </button>
              </div>
            </div>
          )}

          <form onSubmit={onSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="login-email" className="label">Email</label>
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-clay-300"
                />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@serenityspa.com"
                  className="input-field pl-11"
                />
              </div>
            </div>
            <div>
              <label htmlFor="login-password" className="label">Password</label>
              <div className="relative">
                <KeyRound
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-clay-300"
                />
                <input
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-field pl-11"
                />
              </div>
            </div>

            {error && (
              <div role="alert" className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || showLoadingCover}
              className="btn-primary w-full"
            >
              {submitting || checkingAdmin ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  {checkingAdmin ? 'Verifying access…' : 'Signing in…'}
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div className="mt-10 pt-6 border-t border-clay-100 text-center text-sm">
            <Link
              to="/"
              className="text-clay-300 hover:text-olive-600 transition-colors"
            >
              ← Back to the spa
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
