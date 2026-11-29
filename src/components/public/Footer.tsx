import { Link } from 'react-router-dom'
import { Instagram, Mail, MapPin, Phone, type LucideIcon } from 'lucide-react'
import { Logo } from '@/components/ui/Logo'
import type { SpaSettings } from '@/types/database'

// Social profiles: add your profile URL to show its icon. Entries without a URL stay hidden.
const SOCIAL_LINKS: { label: string; href: string; icon: LucideIcon }[] = [
  { label: 'Instagram', href: '', icon: Instagram },
]

export function Footer({ settings }: { settings: SpaSettings }) {
  const iconLinks = [
    ...SOCIAL_LINKS,
    { label: 'Email', href: settings.spa_email ? `mailto:${settings.spa_email}` : '', icon: Mail },
  ].filter((link) => link.href)

  return (
    <footer id="contact" className="relative bg-olive-700 text-cream-100 overflow-hidden">
      <div className="absolute inset-0 grain pointer-events-none opacity-30" />
      <div className="absolute -top-40 -right-32 w-[480px] h-[480px] rounded-full bg-sage-300/10 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-6 lg:px-10 pt-24 pb-12">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16">
          <div className="lg:col-span-5">
            <Logo variant="light" />
            <p className="mt-6 text-cream-100/75 leading-relaxed max-w-md">
              {settings.spa_name} is an intentional sanctuary in the heart of the city —
              composed for those who believe stillness is a kind of luxury.
            </p>
            {iconLinks.length > 0 && (
              <div className="mt-8 flex gap-3">
                {iconLinks.map(({ label, href, icon: Icon }) => (
                  <SocialIcon key={label} label={label} href={href}>
                    <Icon size={16} />
                  </SocialIcon>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-3">
            <FooterTitle>Visit</FooterTitle>
            <ul className="space-y-3 text-sm text-cream-100/80">
              <li className="flex gap-3 items-start">
                <MapPin size={14} className="mt-1 text-gold-200 shrink-0" />
                <span>{settings.spa_address}</span>
              </li>
              <li className="flex gap-3 items-start">
                <Phone size={14} className="mt-1 text-gold-200 shrink-0" />
                <a
                  href={`tel:${settings.spa_phone}`}
                  className="hover:text-cream-50 transition-colors"
                >
                  {settings.spa_phone}
                </a>
              </li>
              <li className="flex gap-3 items-start">
                <Mail size={14} className="mt-1 text-gold-200 shrink-0" />
                <a
                  href={`mailto:${settings.spa_email}`}
                  className="hover:text-cream-50 transition-colors"
                >
                  {settings.spa_email}
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <FooterTitle>Sanctuary</FooterTitle>
            <ul className="space-y-2.5 text-sm text-cream-100/80">
              <li><a href="#services" className="hover:text-cream-50 transition-colors">Treatments</a></li>
              <li><a href="#about" className="hover:text-cream-50 transition-colors">About</a></li>
              <li><a href="#booking" className="hover:text-cream-50 transition-colors">Reserve</a></li>
              <li><Link to="/admin" className="hover:text-cream-50 transition-colors">Staff Portal</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <FooterTitle>Hours</FooterTitle>
            <ul className="space-y-2.5 text-sm text-cream-100/80">
              <li>Mon — Fri · 9 — 8</li>
              <li>Sat — Sun · 10 — 6</li>
              <li className="text-cream-100/50 mt-3 italic">By appointment only</li>
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-cream-100/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-cream-100/55">
          <div>© {new Date().getFullYear()} {settings.spa_name}. Crafted with care.</div>
          <div className="flex gap-6">
            <span>Privacy</span>
            <span>Terms</span>
            <span>Gift Cards</span>
          </div>
        </div>
      </div>
    </footer>
  )
}

function FooterTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[11px] uppercase tracking-wider-2 text-gold-200 mb-5 font-medium">
      {children}
    </div>
  )
}

function SocialIcon({
  label,
  href,
  children,
}: {
  label: string
  href: string
  children: React.ReactNode
}) {
  return (
    <a
      href={href}
      aria-label={label}
      className="w-10 h-10 rounded-full border border-cream-100/15 flex items-center justify-center text-cream-100/70 hover:text-cream-50 hover:border-cream-100/40 hover:bg-cream-100/5 transition-all"
    >
      {children}
    </a>
  )
}
