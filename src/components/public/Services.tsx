import { ArrowUpRight, Clock, Loader2 } from 'lucide-react'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { useServices } from '@/hooks/useServices'
import { imageForService } from '@/data/images'
import { formatDuration, formatPrice } from '@/lib/utils'
import type { Service } from '@/types/database'

export function Services({ onSelect }: { onSelect: (service: Service) => void }) {
  const { services, loading } = useServices({ onlyActive: true })

  return (
    <section id="services" className="relative py-28 lg:py-36 bg-cream-50">
      <div className="absolute top-0 inset-x-0 h-px bg-gold-line" />
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-16">
          <SectionHeader
            eyebrow="The Treatments"
            title={
              <>
                A curated menu of
                <br />
                <em className="italic font-light text-clay-400">restorative rituals</em>.
              </>
            }
          />
          <p className="max-w-md text-espresso-300 leading-relaxed lg:text-right">
            Every treatment is composed by hand — pairing attentive therapists with
            small-batch botanicals, warm linens, and unhurried silence.
          </p>
        </div>

        {loading ? (
          <div className="py-20 flex items-center justify-center text-clay-300">
            <Loader2 className="animate-spin" />
          </div>
        ) : services.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {services.map((service, i) => (
              <ServiceCard
                key={service.id}
                service={service}
                index={i}
                onSelect={() => onSelect(service)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

function ServiceCard({
  service,
  index,
  onSelect,
}: {
  service: Service
  index: number
  onSelect: () => void
}) {
  return (
    <button
      onClick={onSelect}
      className="group relative text-left overflow-hidden rounded-3xl bg-cream-50 border border-clay-100 hover:border-clay-200 transition-all duration-500 hover:-translate-y-1 hover:shadow-lift"
      style={{ animationDelay: `${index * 70}ms` }}
    >
      <div className="relative h-64 overflow-hidden">
        <img
          src={imageForService(service.name)}
          alt={service.name}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso-500/40 via-transparent to-transparent" />
        <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-cream-50/90 backdrop-blur text-[11px] uppercase tracking-wider-2 text-olive-600 font-medium flex items-center gap-1.5">
          <Clock size={11} className="text-gold-400" />
          {formatDuration(service.duration_minutes)}
        </div>
        <div className="absolute bottom-4 right-4 w-10 h-10 rounded-full bg-cream-50/90 backdrop-blur flex items-center justify-center text-olive-600 transition-all group-hover:bg-olive-500 group-hover:text-cream-50">
          <ArrowUpRight size={16} />
        </div>
      </div>

      <div className="p-7">
        <div className="flex items-start justify-between gap-4 mb-3">
          <h3 className="font-display text-2xl text-olive-700 leading-tight">
            {service.name}
          </h3>
          <div className="text-right shrink-0">
            <div className="font-display text-2xl text-olive-700">
              {formatPrice(service.price)}
            </div>
          </div>
        </div>
        {service.description && (
          <p className="text-sm text-espresso-300 leading-relaxed line-clamp-3">
            {service.description}
          </p>
        )}
        <div className="mt-6 pt-5 border-t border-clay-100 flex items-center justify-between">
          <span className="text-xs text-clay-300 uppercase tracking-wider-2">
            Reserve session
          </span>
          <span className="text-sm font-medium text-olive-600 group-hover:text-clay-400 transition-colors flex items-center gap-1.5">
            Book now
            <ArrowUpRight size={14} />
          </span>
        </div>
      </div>
    </button>
  )
}

function EmptyState() {
  return (
    <div className="py-20 text-center">
      <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-cream-100 border border-clay-100 mb-6">
        <Clock className="text-clay-300" />
      </div>
      <h3 className="font-display text-2xl text-olive-700">Treatments coming soon</h3>
      <p className="text-clay-300 mt-2">
        Our spa menu is currently being curated by our therapists.
      </p>
    </div>
  )
}
