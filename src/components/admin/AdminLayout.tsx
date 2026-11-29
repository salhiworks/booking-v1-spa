import { ReactNode, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  Calendar,
  CalendarOff,
  Clock3,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Sparkles,
  X,
} from 'lucide-react'
import { Logo } from '@/components/ui/Logo'
import { useAuth } from '@/hooks/useAuth'
import { useSpaSettings } from '@/hooks/useSpaSettings'
import { cn } from '@/lib/utils'

const NAV = [
  { to: '/admin/overview', label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/appointments', label: 'Appointments', icon: Calendar },
  { to: '/admin/services', label: 'Services', icon: Sparkles },
  { to: '/admin/hours', label: 'Business Hours', icon: Clock3 },
  { to: '/admin/blocked', label: 'Blocked Dates', icon: CalendarOff },
  { to: '/admin/settings', label: 'Spa Settings', icon: Settings },
] as const

export function AdminLayout() {
  const { user, signOut } = useAuth()
  const { settings } = useSpaSettings()
  const [open, setOpen] = useState(false)
  const location = useLocation()

  const current = NAV.find((n) => location.pathname.startsWith(n.to))

  return (
    <div className="min-h-screen flex bg-cream-100">
      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 w-72 bg-cream-50 border-r border-clay-100 flex flex-col transition-transform duration-300 lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="px-7 py-6 border-b border-clay-100 flex items-center justify-between">
          <Link to="/admin/overview" onClick={() => setOpen(false)}>
            <Logo />
          </Link>
          <button
            className="lg:hidden text-clay-300"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          <div className="px-3 mb-3 text-[10px] font-medium tracking-wider-2 uppercase text-clay-300">
            Manage
          </div>
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                cn(
                  'group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all',
                  isActive
                    ? 'bg-olive-600 text-cream-50 shadow-soft'
                    : 'text-espresso-400 hover:bg-cream-100 hover:text-olive-700'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    size={16}
                    className={cn(
                      isActive ? 'text-gold-200' : 'text-clay-300 group-hover:text-olive-600'
                    )}
                  />
                  {item.label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-clay-100">
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-cream-100">
            <div className="w-10 h-10 rounded-full bg-olive-600 text-cream-50 flex items-center justify-center font-medium text-sm">
              {(user?.email ?? 'A').slice(0, 1).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs uppercase tracking-wider-2 text-clay-300">
                Admin
              </div>
              <div
                className="text-sm font-medium text-olive-700 truncate"
                title={user?.email ?? ''}
              >
                {user?.email}
              </div>
            </div>
            <button
              onClick={signOut}
              className="text-clay-300 hover:text-olive-600 transition-colors"
              title="Sign out"
            >
              <LogOut size={16} />
            </button>
          </div>
          <div className="mt-3 px-3 text-[10px] tracking-wider-2 uppercase text-clay-300/70">
            {settings.spa_name}
          </div>
        </div>
      </aside>

      {open && (
        <div
          className="fixed inset-0 z-30 bg-espresso-500/50 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Main */}
      <div className="flex-1 lg:pl-72">
        <header className="sticky top-0 z-20 bg-cream-100/90 backdrop-blur-xl border-b border-clay-100/60">
          <div className="px-6 lg:px-10 h-16 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                className="lg:hidden text-clay-300"
                onClick={() => setOpen(true)}
                aria-label="Open menu"
              >
                <Menu size={20} />
              </button>
              <div>
                <div className="text-[10px] tracking-wider-2 uppercase text-clay-300">
                  {settings.spa_name}
                </div>
                <div className="text-sm font-medium text-olive-700">
                  {current?.label ?? 'Dashboard'}
                </div>
              </div>
            </div>
            <Link
              to="/"
              className="text-xs text-clay-300 hover:text-olive-600 tracking-wide transition-colors"
            >
              ↗ View Spa Website
            </Link>
          </div>
        </header>
        <main className="px-6 lg:px-10 py-10 max-w-7xl mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string
  title: string
  description?: string
  actions?: ReactNode
}) {
  return (
    <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 mb-10">
      <div>
        {eyebrow && (
          <div className="eyebrow mb-2 text-gold-400">
            <span className="h-px w-6 bg-gold-300" />
            {eyebrow}
          </div>
        )}
        <h1 className="font-display text-4xl lg:text-5xl text-olive-700 leading-tight">
          {title}
        </h1>
        {description && (
          <p className="mt-2 text-espresso-300 max-w-2xl">{description}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-3">{actions}</div>}
    </div>
  )
}
