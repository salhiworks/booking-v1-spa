import { useEffect, useMemo, useState } from 'react'
import { format } from 'date-fns'
import {
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { PageHeader } from '@/components/admin/AdminLayout'
import { cn, formatPrice } from '@/lib/utils'
import { useBusinessToday } from '@/hooks/useBusinessToday'
import type { Appointment, Service } from '@/types/database'

interface Joined extends Appointment {
  services?: Pick<Service, 'name' | 'price' | 'duration_minutes'> | null
}

export default function Overview() {
  const [appointments, setAppointments] = useState<Joined[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      const [a, s] = await Promise.all([
        supabase
          .from('appointments')
          .select('*, services(name, price, duration_minutes)')
          .order('appointment_date', { ascending: false })
          .order('start_time', { ascending: false })
          .limit(200),
        supabase.from('services').select('*'),
      ])
      if (!mounted) return
      setAppointments((a.data ?? []) as Joined[])
      setServices(s.data ?? [])
      setLoading(false)
    })()
    return () => {
      mounted = false
    }
  }, [])

  const today = useBusinessToday()
  const stats = useMemo(() => {
    const upcoming = appointments.filter(
      (a) =>
        a.appointment_date >= today &&
        a.status !== 'cancelled' &&
        a.status !== 'completed'
    )
    const pending = appointments.filter((a) => a.status === 'pending')
    const completed = appointments.filter((a) => a.status === 'completed')
    const activeServices = services.filter((s) => s.is_active).length

    const completedRevenue = completed.reduce(
      (sum, a) => sum + (a.services?.price ?? 0),
      0
    )

    return [
      {
        label: 'Upcoming',
        value: upcoming.length,
        sub: 'Reservations ahead',
        icon: Calendar,
        accent: 'sage',
      },
      {
        label: 'Pending review',
        value: pending.length,
        sub: 'Awaiting confirmation',
        icon: Clock,
        accent: 'gold',
      },
      {
        label: 'Completed',
        value: completed.length,
        sub: `${formatPrice(completedRevenue)} earned`,
        icon: CheckCircle2,
        accent: 'olive',
      },
      {
        label: 'Active treatments',
        value: activeServices,
        sub: `${services.length} total in catalog`,
        icon: Sparkles,
        accent: 'clay',
      },
    ] as const
  }, [appointments, services, today])

  const upcomingList = useMemo(
    () =>
      appointments
        .filter(
          (a) =>
            a.appointment_date >= today &&
            a.status !== 'cancelled' &&
            a.status !== 'completed'
        )
        .sort((a, b) =>
          (a.appointment_date + a.start_time).localeCompare(
            b.appointment_date + b.start_time
          )
        )
        .slice(0, 6),
    [appointments, today]
  )

  return (
    <div>
      <PageHeader
        eyebrow="Welcome back"
        title="Today at the spa"
        description="A quiet overview of reservations, treatments, and the rhythm of the house."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((s) => (
          <StatCard key={s.label} {...s} loading={loading} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
        {/* Upcoming list */}
        <div className="lg:col-span-2 bg-cream-50 rounded-3xl border border-clay-100 shadow-soft overflow-hidden">
          <div className="px-7 py-6 border-b border-clay-100 flex items-center justify-between">
            <div>
              <div className="eyebrow text-gold-400 mb-1">
                <span className="h-px w-5 bg-gold-300" /> Schedule
              </div>
              <h3 className="font-display text-2xl text-olive-700">
                Upcoming reservations
              </h3>
            </div>
            <span className="text-xs uppercase tracking-wider-2 text-clay-300">
              {upcomingList.length} sessions
            </span>
          </div>
          <div>
            {loading ? (
              <Skeletons />
            ) : upcomingList.length === 0 ? (
              <Empty
                icon={<Calendar size={20} />}
                title="No upcoming reservations"
                desc="As soon as guests book, you'll see them here."
              />
            ) : (
              <ul className="divide-y divide-clay-100">
                {upcomingList.map((a) => (
                  <li
                    key={a.id}
                    className="px-7 py-4 flex items-center gap-5 hover:bg-cream-100/60 transition-colors"
                  >
                    <DateChip date={a.appointment_date} />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-olive-700 truncate">
                        {a.full_name}
                      </div>
                      <div className="text-xs text-clay-300 truncate">
                        {a.services?.name ?? 'Treatment'} ·{' '}
                        {a.start_time.slice(0, 5)}
                      </div>
                    </div>
                    <StatusBadge status={a.status} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Activity */}
        <div className="bg-cream-50 rounded-3xl border border-clay-100 shadow-soft p-7">
          <div className="eyebrow text-gold-400 mb-1">
            <span className="h-px w-5 bg-gold-300" /> Pulse
          </div>
          <h3 className="font-display text-2xl text-olive-700 mb-5">House activity</h3>
          <ul className="space-y-4">
            <ActivityRow
              icon={<TrendingUp size={14} />}
              label="Most booked"
              value={
                services
                  .map((s) => ({
                    s,
                    count: appointments.filter((a) => a.service_id === s.id).length,
                  }))
                  .sort((a, b) => b.count - a.count)[0]?.s.name ?? '—'
              }
            />
            <ActivityRow
              icon={<CalendarCheck size={14} />}
              label="Total reservations"
              value={appointments.length.toString()}
            />
            <ActivityRow
              icon={<CheckCircle2 size={14} />}
              label="Completion rate"
              value={
                appointments.length === 0
                  ? '—'
                  : `${Math.round(
                      (appointments.filter((a) => a.status === 'completed').length /
                        appointments.length) *
                        100
                    )}%`
              }
            />
          </ul>
          <div className="mt-7 p-5 rounded-2xl bg-olive-600 text-cream-50 relative overflow-hidden">
            <div className="absolute -right-10 -bottom-10 w-32 h-32 rounded-full bg-gold-200/20 blur-2xl" />
            <div className="relative">
              <div className="text-[11px] uppercase tracking-wider-2 text-gold-200 mb-1">
                Reminder
              </div>
              <p className="text-sm leading-relaxed text-cream-100/85">
                Confirm pending reservations daily — guests appreciate a calm,
                personal note before their visit.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  accent,
  loading,
}: {
  label: string
  value: number
  sub: string
  icon: any
  accent: 'sage' | 'gold' | 'olive' | 'clay'
  loading: boolean
}) {
  const palette = {
    sage: 'bg-sage-100 text-sage-500',
    gold: 'bg-gold-50 text-gold-400',
    olive: 'bg-olive-100 text-olive-500',
    clay: 'bg-clay-50 text-clay-400',
  }[accent]

  return (
    <div className="bg-cream-50 border border-clay-100 rounded-3xl p-6 shadow-soft hover:shadow-lift transition-shadow">
      <div className="flex items-center justify-between mb-5">
        <div className={cn('w-11 h-11 rounded-2xl flex items-center justify-center', palette)}>
          <Icon size={18} />
        </div>
        <span className="text-[10px] uppercase tracking-wider-2 text-clay-300">
          {label}
        </span>
      </div>
      <div className="font-display text-4xl text-olive-700 leading-none">
        {loading ? <span className="opacity-30">—</span> : value}
      </div>
      <div className="mt-2 text-xs text-clay-300">{sub}</div>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    pending: 'bg-gold-50 text-gold-400 border-gold-100',
    confirmed: 'bg-sage-100 text-sage-500 border-sage-200',
    completed: 'bg-olive-100 text-olive-500 border-olive-200',
    cancelled: 'bg-red-50 text-red-600 border-red-100',
  }
  return (
    <span
      className={cn(
        'text-[10px] uppercase tracking-wider-2 px-2.5 py-1 rounded-full border font-medium',
        map[status] ?? map.pending
      )}
    >
      {status}
    </span>
  )
}

function DateChip({ date }: { date: string }) {
  const d = new Date(date + 'T00:00:00')
  return (
    <div className="w-12 h-12 rounded-xl bg-cream-100 border border-clay-100 flex flex-col items-center justify-center shrink-0">
      <span className="text-[10px] uppercase text-clay-300 leading-none">
        {format(d, 'MMM')}
      </span>
      <span className="font-display text-lg text-olive-700 leading-tight">
        {format(d, 'd')}
      </span>
    </div>
  )
}

function ActivityRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <li className="flex items-center justify-between text-sm">
      <span className="flex items-center gap-2.5 text-clay-300">
        <span className="w-7 h-7 rounded-lg bg-cream-100 border border-clay-100 flex items-center justify-center">
          {icon}
        </span>
        {label}
      </span>
      <span className="font-medium text-olive-700">{value}</span>
    </li>
  )
}

function Empty({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode
  title: string
  desc: string
}) {
  return (
    <div className="px-7 py-12 text-center">
      <div className="inline-flex w-12 h-12 rounded-2xl bg-cream-100 border border-clay-100 items-center justify-center text-clay-300 mb-3">
        {icon}
      </div>
      <div className="font-medium text-olive-700">{title}</div>
      <div className="text-sm text-clay-300 mt-1">{desc}</div>
    </div>
  )
}

function Skeletons() {
  return (
    <ul className="divide-y divide-clay-100">
      {[0, 1, 2].map((i) => (
        <li key={i} className="px-7 py-4 flex items-center gap-5 animate-pulse">
          <div className="w-12 h-12 rounded-xl bg-cream-100" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-1/3 bg-cream-100 rounded" />
            <div className="h-2.5 w-1/4 bg-cream-100 rounded" />
          </div>
          <div className="w-16 h-5 rounded-full bg-cream-100" />
        </li>
      ))}
    </ul>
  )
}
