import { Heart, Leaf, ShieldCheck, Sparkles } from 'lucide-react'
import { images } from '@/data/images'
import { SectionHeader } from '@/components/ui/SectionHeader'

const values = [
  {
    icon: Leaf,
    title: 'Botanical-first',
    desc: 'Plant-based oils and small-batch botanicals sourced from organic growers.',
  },
  {
    icon: Heart,
    title: 'Certified Therapists',
    desc: 'Each therapist holds 600+ hours of training in restorative bodywork.',
  },
  {
    icon: Sparkles,
    title: 'Bespoke Rituals',
    desc: 'Treatments composed in conversation with you — never one-size-fits-all.',
  },
  {
    icon: ShieldCheck,
    title: 'Sanctuary First',
    desc: 'Phone-free rooms, warmed linens, and unhurried hours of stillness.',
  },
]

export function About() {
  return (
    <section
      id="about"
      className="relative py-28 lg:py-36 overflow-hidden bg-gradient-to-b from-cream-50 via-cream-100 to-cream-50"
    >
      <div className="absolute -top-32 right-0 w-[480px] h-[480px] rounded-full bg-sage-100/50 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-6 lg:px-10 grid lg:grid-cols-12 gap-14 items-center">
        {/* Image collage */}
        <div className="lg:col-span-6 relative h-[640px]">
          <div className="absolute top-0 left-0 w-[64%] h-[58%] rounded-[2.5rem] overflow-hidden shadow-lift">
            <img
              src={images.about}
              alt="Calming spa interior"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="absolute bottom-0 right-0 w-[58%] h-[52%] rounded-[2.5rem] overflow-hidden shadow-lift border-[6px] border-cream-50">
            <img
              src={images.aboutDetail}
              alt="Therapist hands during a treatment"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="absolute top-[22%] right-[12%] bg-cream-50 rounded-2xl px-6 py-5 shadow-lift border border-clay-100 max-w-[220px]">
            <div className="font-display text-3xl text-olive-700">10,400+</div>
            <div className="text-xs uppercase tracking-wider-2 text-clay-300 mt-1">
              Treatments since 2014
            </div>
          </div>
        </div>

        {/* Text */}
        <div className="lg:col-span-6">
          <SectionHeader
            eyebrow="Our Sanctuary"
            title={
              <>
                A house built for
                <br />
                <em className="italic font-light text-clay-400">slow rituals</em>.
              </>
            }
          />
          <div className="mt-6 space-y-4 text-espresso-300 leading-relaxed">
            <p>
              Serenity began as a small treatment room above a bakery on Linden Lane.
              A decade later, our atelier is still guided by the same idea — that
              wellness is not an event, but an unhurried conversation between body,
              breath, and place.
            </p>
            <p>
              We believe in the language of touch, the discipline of silence, and
              treatments composed by people who love what they do.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {values.map((v) => (
              <div
                key={v.title}
                className="group p-5 rounded-2xl border border-clay-100 bg-cream-50 hover:bg-cream-100 transition-colors"
              >
                <div className="w-11 h-11 rounded-xl bg-sage-100 flex items-center justify-center mb-3 group-hover:bg-sage-200 transition-colors">
                  <v.icon size={18} className="text-sage-500" />
                </div>
                <div className="font-medium text-olive-700">{v.title}</div>
                <p className="text-sm text-espresso-300 mt-1.5 leading-relaxed">
                  {v.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
