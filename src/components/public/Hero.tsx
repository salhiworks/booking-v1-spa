import { ArrowRight, Leaf, Sparkles, Star } from 'lucide-react'
import { images } from '@/data/images'

export function Hero({ onBook }: { onBook: () => void }) {
  return (
    <section
      id="top"
      className="relative min-h-screen pt-28 pb-20 overflow-hidden bg-cream-radial"
    >
      {/* Soft floating shapes */}
      <div className="absolute -top-32 -left-32 w-[420px] h-[420px] rounded-full bg-sage-200/40 blur-3xl" />
      <div className="absolute -bottom-40 right-0 w-[520px] h-[520px] rounded-full bg-clay-100/60 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-6 lg:px-10 grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Left column */}
        <div className="lg:col-span-6 animate-fade-up">
          <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-cream-50/80 backdrop-blur border border-clay-100/80 shadow-soft">
            <Star size={14} className="text-gold-400 fill-gold-300" />
            <span className="text-xs font-medium tracking-wider-2 uppercase text-olive-500">
              Voted Best Wellness Sanctuary 2024
            </span>
          </div>

          <h1 className="mt-7 font-display text-[3.4rem] sm:text-6xl lg:text-7xl xl:text-[5.4rem] leading-[0.98] tracking-tight text-olive-700">
            Where stillness <br />
            becomes <em className="italic font-light text-clay-400">ceremony</em>.
          </h1>

          <p className="mt-7 text-lg text-espresso-300 leading-relaxed max-w-xl">
            An intentional sanctuary in the heart of the city. Restorative massage,
            signature facials, and bespoke body rituals — composed for those who choose
            quiet over noise.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <button onClick={onBook} className="btn-primary group">
              Reserve your session
              <ArrowRight
                size={16}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </button>
            <a href="#services" className="btn-ghost">
              Explore treatments
            </a>
          </div>

          <div className="mt-14 grid grid-cols-3 gap-6 max-w-md">
            {[
              { v: '12+', l: 'Years caring' },
              { v: '24', l: 'Therapists' },
              { v: '4.9★', l: 'Guest rating' },
            ].map((s) => (
              <div key={s.l} className="border-l border-clay-100 pl-5">
                <div className="font-display text-3xl text-olive-700">{s.v}</div>
                <div className="text-[11px] uppercase tracking-wider-2 text-clay-300 mt-1">
                  {s.l}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right column — layered imagery */}
        <div className="lg:col-span-6 relative h-[640px] hidden md:block">
          <div className="absolute top-0 right-0 w-[78%] h-[78%] rounded-[3rem] overflow-hidden shadow-lift animate-float">
            <img
              src={images.hero}
              alt="A serene massage treatment in a calm spa room"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-olive-600/15 via-transparent to-transparent" />
          </div>

          <div className="absolute bottom-0 left-0 w-[58%] h-[52%] rounded-[2.4rem] overflow-hidden shadow-lift border-[6px] border-cream-50">
            <img
              src={images.heroSecondary}
              alt="Aromatic candles and stones at the spa"
              className="h-full w-full object-cover"
            />
          </div>

          {/* floating card */}
          <div className="absolute top-[44%] -left-2 lg:-left-6 bg-cream-50 rounded-2xl shadow-lift border border-clay-100 px-5 py-4 flex items-center gap-3 max-w-[260px] backdrop-blur">
            <div className="w-10 h-10 rounded-full bg-sage-100 flex items-center justify-center">
              <Leaf size={18} className="text-sage-500" />
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wider-2 text-clay-300">
                Today
              </div>
              <div className="text-sm text-olive-700 font-medium">
                Aromatherapy Ritual · 75 min
              </div>
            </div>
          </div>

          <div className="absolute bottom-[18%] right-[-1rem] bg-olive-600 text-cream-50 rounded-2xl px-5 py-4 shadow-lift max-w-[200px]">
            <div className="flex items-center gap-2 text-gold-200">
              <Sparkles size={14} />
              <span className="text-[11px] uppercase tracking-wider-2">Signature</span>
            </div>
            <div className="font-display text-xl mt-1 leading-tight">
              The Linden Lane Ritual
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
