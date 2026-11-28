import { useEffect, useMemo, useState } from 'react'
import { format } from 'date-fns'
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Filter,
  Mail,
  Phone,
  Search,
  StickyNote,
  XCircle,
} from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { PageHeader } from '@/components/admin/AdminLayout'
import { Drawer } from '@/components/ui/Drawer'
import { useToast } from '@/components/ui/Toast'
import { cn } from '@/lib/utils'
import type { Appointment, AppointmentStatus, Service } from '@/types/database'

interface JoinedAppointment extends Appointment {
  services?: Pick<Service, 'name' | 'price' | 'duration_minutes'> | null
}

const STATUS_FILTERS: Array<{ key: 'all' | AppointmentStatus; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
]

export default function Appointments() {
  const toast = useToast()
  const [data, setData] = useState<JoinedAppointment[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | AppointmentStatus>('all')
  const [search, setSearch] = useState('')
  const [active, setActive] = useState<JoinedAppointment | null>(null)
  const [updating, setUpdating] = useState(false)

  const load = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('appointments')
      .select('*, services(name, price, duration_minutes)')
      .order('appointment_date', { ascending: false })
      .order('start_time', { ascending: false })
    if (error) toast.error(error.message)
    setData((data ?? []) as JoinedAppointment[])
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  const updateStatus = async (id: string, status: AppointmentStatus) => {
    setUpdating(true)
    const { error } = await supabase
      .from('appointments')
      .update({ status })
      .eq('id', id)
    setUpdating(false)
    if (error) {
      // The row keeps its previous status; 23P01 = overlaps another booking.
      toast.error(error.code === '23P01' ? 'This time overlaps another booking.' : error.message)
    } else {
      toast.success(`Status updated to ${status}`)
      setData((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status } : a))
      )
      setActive((curr) => (curr ? { ...curr, status } : curr))
    }
  }

  const filtered = useMemo(() => {
    return data.filter((a) => {
      if (filter !== 'all' && a.status !== filter) return false
      if (search) {
        const q = search.toLowerCase()
        return (
          a.full_name.toLowerCase().includes(q) ||
          a.email.toLowerCase().includes(q) ||
          a.phone.toLowerCase().includes(q) ||
          a.services?.name?.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [data, filter, search])

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: data.length }
    for (const a of data) c[a.status] = (c[a.status] ?? 0) + 1
    return c
  }, [data])

  return (
    <div>
      <PageHeader
        eyebrow="Appointments"
        title="Reservations"
        description="Manage every guest reservation — confirm, complete, or cancel sessions with care."
      />

      {/* Filters */}
      <div className="bg-cream-50 border border-clay-100 rounded-3xl shadow-soft mb-6 p-4 flex flex-wrap gap-3 items-center justify-between">
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={cn(
                'px-4 py-2 rounded-full text-xs font-medium transition-all flex items-center gap-2',
                filter === f.key
                  ? 'bg-olive-600 text-cream-50 shadow-soft'
                  : 'bg-cream-100 text-clay-400 hover:bg-cream-200/70'
              )}
            >
              {f.label}
              <span
                className={cn(
                  'inline-flex items-center justify-center text-[10px] px-1.5 rounded-full min-w-5',
                  filter === f.key ? 'bg-olive-700 text-gold-200' : 'bg-cream-50 text-clay-300'
                )}
              >
                {counts[f.key] ?? 0}
              </span>
            </button>
          ))}
        </div>
        <div className="relative">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-clay-300" />
          <input
            type="text"
            placeholder="Search guests, email, phone…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 pr-4 py-2 rounded-full bg-cream-100 border border-clay-100 text-sm w-72 focus:outline-none focus:border-sage-300 transition-colors"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-cream-50 border border-clay-100 rounded-3xl shadow-soft overflow-hidden">
        <div className="grid grid-cols-12 px-7 py-4 border-b border-clay-100 text-[10px] uppercase tracking-wider-2 text-clay-300">
          <div className="col-span-3">Guest</div>
          <div className="col-span-3">Treatment</div>
          <div className="col-span-2">Date & time</div>
          <div className="col-span-2">Contact</div>
          <div className="col-span-2 text-right">Status</div>
        </div>
        {loading ? (
          <div className="py-16 text-center text-clay-300">Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <div className="inline-flex w-12 h-12 rounded-2xl bg-cream-100 items-center justify-center text-clay-300 mb-3 border border-clay-100">
              <Filter size={18} />
            </div>
            <div className="font-medium text-olive-700">No reservations match</div>
            <div className="text-sm text-clay-300 mt-1">
              Try a different filter or search term.
            </div>
          </div>
        ) : (
          <ul>
            {filtered.map((a) => (
              <li
                key={a.id}
                onClick={() => setActive(a)}
                className="grid grid-cols-12 items-center px-7 py-4 border-b border-clay-100 last:border-b-0 hover:bg-cream-100/60 cursor-pointer transition-colors"
              >
                <div className="col-span-3 flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-olive-600 text-cream-50 flex items-center justify-center text-xs font-medium shrink-0">
                    {a.full_name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="font-medium text-olive-700 truncate">{a.full_name}</div>
                    <div className="text-xs text-clay-300 truncate">
                      {a.notes ? '✦ ' + a.notes.slice(0, 40) : 'No notes'}
                    </div>
                  </div>
                </div>
                <div className="col-span-3 text-sm text-olive-700 min-w-0">
                  <div className="truncate">{a.services?.name ?? '—'}</div>
                  <div className="text-xs text-clay-300 mt-0.5">
                    {a.services?.duration_minutes
                      ? `${a.services.duration_minutes} min`
                      : ''}
                  </div>
                </div>
                <div className="col-span-2 text-sm text-olive-700">
                  <div>
                    {format(new Date(a.appointment_date + 'T00:00:00'), 'MMM d')}
                  </div>
                  <div className="text-xs text-clay-300">{a.start_time.slice(0, 5)}</div>
                </div>
                <div className="col-span-2 text-xs text-clay-400 truncate">
                  <div className="truncate">{a.email}</div>
                  <div className="truncate">{a.phone}</div>
                </div>
                <div className="col-span-2 flex justify-end">
                  <StatusPill status={a.status} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Drawer
        open={Boolean(active)}
        onClose={() => setActive(null)}
        title="Reservation details"
        description={active?.services?.name ?? undefined}
        footer={
          active && (
            <>
              <button
                onClick={() => setActive(null)}
                className="btn-ghost !py-2.5 !px-5"
              >
                Close
              </button>
            </>
          )
        }
      >
        {active && (
          <div className="space-y-7">
            <DetailHeader appointment={active} />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <DetailItem
                icon={<Calendar size={14} />}
                label="Date"
                value={format(
                  new Date(active.appointment_date + 'T00:00:00'),
                  'EEEE, MMM d, yyyy'
                )}
              />
              <DetailItem
                icon={<Clock size={14} />}
                label="Time"
                value={`${active.start_time.slice(0, 5)} – ${active.end_time.slice(0, 5)}`}
              />
              <DetailItem
                icon={<Mail size={14} />}
                label="Email"
                value={active.email}
                href={`mailto:${active.email}`}
              />
              <DetailItem
                icon={<Phone size={14} />}
                label="Phone"
                value={active.phone}
                href={`tel:${active.phone}`}
              />
            </div>

            {active.notes && (
              <div className="p-5 rounded-2xl bg-cream-100 border border-clay-100">
                <div className="flex items-center gap-2 text-[10px] uppercase tracking-wider-2 text-clay-300 mb-2">
                  <StickyNote size={13} /> Notes from guest
                </div>
                <div className="text-sm text-olive-700 leading-relaxed whitespace-pre-wrap">
                  {active.notes}
                </div>
              </div>
            )}

            <div>
              <div className="label">Update status</div>
              <div className="grid grid-cols-2 gap-2.5">
                <StatusButton
                  active={active.status === 'pending'}
                  onClick={() => updateStatus(active.id, 'pending')}
                  disabled={updating}
                  icon={<Clock size={14} />}
                  label="Pending"
                  tone="gold"
                />
                <StatusButton
                  active={active.status === 'confirmed'}
                  onClick={() => updateStatus(active.id, 'confirmed')}
                  disabled={updating}
                  icon={<Check size={14} />}
                  label="Confirmed"
                  tone="sage"
                />
                <StatusButton
                  active={active.status === 'completed'}
                  onClick={() => updateStatus(active.id, 'completed')}
                  disabled={updating}
                  icon={<CheckCircle2 size={14} />}
                  label="Completed"
                  tone="olive"
                />
                <StatusButton
                  active={active.status === 'cancelled'}
                  onClick={() => updateStatus(active.id, 'cancelled')}
                  disabled={updating}
                  icon={<XCircle size={14} />}
                  label="Cancelled"
                  tone="red"
                />
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  )
}

function DetailHeader({ appointment }: { appointment: JoinedAppointment }) {
  return (
    <div className="flex items-start gap-4">
      <div className="w-14 h-14 rounded-2xl bg-olive-600 text-cream-50 flex items-center justify-center font-display text-xl">
        {appointment.full_name
          .split(' ')
          .map((p) => p[0])
          .slice(0, 2)
          .join('')
          .toUpperCase()}
      </div>
      <div>
        <div className="font-display text-2xl text-olive-700 leading-tight">
          {appointment.full_name}
        </div>
        <div className="mt-1.5">
          <StatusPill status={appointment.status} />
        </div>
      </div>
    </div>
  )
}

function DetailItem({
  icon,
  label,
  value,
  href,
}: {
  icon: React.ReactNode
  label: string
  value: string
  href?: string
}) {
  const Tag: any = href ? 'a' : 'div'
  return (
    <Tag
      href={href}
      className={cn(
        'p-4 rounded-2xl bg-cream-100 border border-clay-100 block',
        href && 'hover:border-clay-200 transition-colors'
      )}
    >
      <div className="text-[10px] uppercase tracking-wider-2 text-clay-300 flex items-center gap-1.5 mb-1.5">
        {icon}
        {label}
      </div>
      <div className="text-sm text-olive-700 break-all">{value}</div>
    </Tag>
  )
}

function StatusPill({ status }: { status: string }) {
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

function StatusButton({
  active,
  onClick,
  disabled,
  icon,
  label,
  tone,
}: {
  active: boolean
  onClick: () => void
  disabled?: boolean
  icon: React.ReactNode
  label: string
  tone: 'gold' | 'sage' | 'olive' | 'red'
}) {
  const palette: Record<string, string> = {
    gold: 'border-gold-200 bg-gold-50/50 text-gold-400',
    sage: 'border-sage-200 bg-sage-100/40 text-sage-500',
    olive: 'border-olive-200 bg-olive-100/40 text-olive-500',
    red: 'border-red-200 bg-red-50/40 text-red-600',
  }
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'flex items-center gap-2.5 px-4 py-3 rounded-xl border text-sm font-medium transition-all justify-center',
        active ? palette[tone] : 'border-clay-100 bg-cream-50 text-clay-400 hover:border-clay-200',
        disabled && 'opacity-60'
      )}
    >
      {icon}
      {label}
      {active && <Check size={12} className="ml-1 opacity-70" />}
    </button>
  )
}
