import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { Logo } from '@/components/ui/Logo'
import { cn } from '@/lib/utils'

const links = [
  { id: 'services', label: 'Treatments' },
  { id: 'about', label: 'Sanctuary' },
  { id: 'booking', label: 'Reserve' },
  { id: 'contact', label: 'Visit' },
]

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollTo = (id: string) => {
    setOpen(false)
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <header
      className={cn(
        'fixed top-0 inset-x-0 z-50 transition-all duration-500',
        scrolled
          ? 'bg-cream-50/80 backdrop-blur-xl border-b border-clay-100/60 shadow-soft'
          : 'bg-transparent'
      )}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10 h-20 flex items-center justify-between">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault()
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
          className="transition-opacity hover:opacity-80"
        >
          <Logo variant={scrolled ? 'dark' : 'dark'} />
        </a>

        <nav className="hidden md:flex items-center gap-10">
          {links.map((link) => (
            <button
              key={link.id}
              onClick={() => scrollTo(link.id)}
              className="text-sm font-medium text-olive-600/80 hover:text-olive-700 transition-colors tracking-wide relative group"
            >
              {link.label}
              <span className="absolute -bottom-1.5 left-0 right-0 h-px bg-gold-300 scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300" />
            </button>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Link
            to="/admin"
            className="text-xs font-medium text-clay-300 hover:text-olive-600 tracking-wide transition-colors"
          >
            Staff
          </Link>
          <button onClick={() => scrollTo('booking')} className="btn-primary !py-2.5 !px-6">
            Book Treatment
          </button>
        </div>

        <button
          className="md:hidden text-olive-600 p-2"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* mobile menu */}
      <div
        className={cn(
          'md:hidden bg-cream-50/95 backdrop-blur-xl border-b border-clay-100/60 overflow-hidden transition-all duration-300',
          open ? 'max-h-96' : 'max-h-0'
        )}
      >
        <div className="px-6 py-6 space-y-3">
          {links.map((link) => (
            <button
              key={link.id}
              onClick={() => scrollTo(link.id)}
              className="block w-full text-left py-2 text-olive-600 font-medium"
            >
              {link.label}
            </button>
          ))}
          <Link
            to="/admin"
            className="block w-full text-left py-2 text-clay-300 text-sm"
          >
            Staff Portal
          </Link>
          <button onClick={() => scrollTo('booking')} className="btn-primary w-full mt-3">
            Book Treatment
          </button>
        </div>
      </div>
    </header>
  )
}
