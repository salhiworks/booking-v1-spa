import { FormEvent, useEffect, useId, useState } from 'react'
import {
  Building2,
  Clock3,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  Timer,
} from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { PageHeader } from '@/components/admin/AdminLayout'
import { useToast } from '@/components/ui/Toast'
import type { SpaSettings } from '@/types/database'
import { DEFAULT_TIME_ZONE, timeZoneOptions } from '@/lib/businessTime'

interface FormState {
  spa_name: string
  spa_email: string
  spa_phone: string
  spa_address: string
  slot_interval_minutes: number
  booking_notice_hours: number
  time_zone: string
}

const TZ_REMINDER_KEY = 'bookingV1:tzReminderDismissed'

function readTzReminderDismissed(): boolean {
  try {
    return localStorage.getItem(TZ_REMINDER_KEY) === '1'
  } catch {
    return false
  }
}

const EMPTY: FormState = {
  spa_name: '',
  spa_email: '',
  spa_phone: '',
  spa_address: '',
  slot_interval_minutes: 30,
  booking_notice_hours: 2,
  time_zone: DEFAULT_TIME_ZONE,
}

export default function Settings() {
  const toast = useToast()
  const [existing, setExisting] = useState<SpaSettings | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  // The time zone stored in the settings row (the reminder follows the saved value, not the select).
  const [savedTimeZone, setSavedTimeZone] = useState<string>(DEFAULT_TIME_ZONE)
  const [tzReminderDismissed, setTzReminderDismissed] = useState(readTzReminderDismissed)
  const fieldId = useId()

  const dismissTzReminder = () => {
    setTzReminderDismissed(true)
    try {
      localStorage.setItem(TZ_REMINDER_KEY, '1')
    } catch {
      // Storage unavailable: the reminder stays hidden for this visit only.
    }
  }

  useEffect(() => {
    let mounted = true
    ;(async () => {
      const { data } = await supabase
        .from('spa_settings')
        .select('*')
        .order('created_at', { ascending: true })
        .limit(1)
        .maybeSingle()
      if (!mounted) return
      if (data) {
        setExisting(data)
        setForm({
          spa_name: data.spa_name,
          spa_email: data.spa_email,
          spa_phone: data.spa_phone,
          spa_address: data.spa_address,
          slot_interval_minutes: data.slot_interval_minutes,
          booking_notice_hours: data.booking_notice_hours,
          time_zone: data.time_zone ?? DEFAULT_TIME_ZONE,
        })
        setSavedTimeZone(data.time_zone || DEFAULT_TIME_ZONE)
      }
      setLoading(false)
    })()
    return () => {
      mounted = false
    }
  }, [])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const payload = form
    try {
      if (existing) {
        const { error } = await supabase
          .from('spa_settings')
          .update(payload)
          .eq('id', existing.id)
        if (error) throw error
      } else {
        const { data, error } = await supabase
          .from('spa_settings')
          .insert(payload)
          .select()
          .single()
        if (error) throw error
        if (data) setExisting(data)
      }
      setSavedTimeZone(payload.time_zone)
      toast.success('Settings saved')
    } catch (e: any) {
      toast.error(e.message ?? 'Could not save settings')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="py-20 flex items-center justify-center text-clay-300">
        <Loader2 className="animate-spin" />
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        eyebrow="Atelier"
        title="Spa settings"
        description="The voice, contact, and operational pulse of your sanctuary."
      />

      <form onSubmit={submit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card title="Spa profile" description="How guests find and recognize you.">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Field label="Spa name" htmlFor={`${fieldId}-name`} icon={<Building2 size={14} />} full>
                  <input
                    id={`${fieldId}-name`}
                    required
                    value={form.spa_name}
                    onChange={(e) => setForm({ ...form, spa_name: e.target.value })}
                    className="input-field"
                  />
                </Field>
                <Field label="Email" htmlFor={`${fieldId}-email`} icon={<Mail size={14} />}>
                  <input
                    id={`${fieldId}-email`}
                    required
                    type="email"
                    value={form.spa_email}
                    onChange={(e) => setForm({ ...form, spa_email: e.target.value })}
                    className="input-field"
                  />
                </Field>
                <Field label="Phone" htmlFor={`${fieldId}-phone`} icon={<Phone size={14} />}>
                  <input
                    id={`${fieldId}-phone`}
                    required
                    value={form.spa_phone}
                    onChange={(e) => setForm({ ...form, spa_phone: e.target.value })}
                    className="input-field"
                  />
                </Field>
                <Field label="Address" htmlFor={`${fieldId}-address`} icon={<MapPin size={14} />} full>
                  <textarea
                    id={`${fieldId}-address`}
                    rows={2}
                    required
                    value={form.spa_address}
                    onChange={(e) =>
                      setForm({ ...form, spa_address: e.target.value })
                    }
                    className="input-field resize-none"
                  />
                </Field>
              </div>
            </Card>

            <Card
              title="Booking rules"
              description="The rhythm of how reservations are accepted."
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Field
                  label="Slot interval (minutes)"
                  htmlFor={`${fieldId}-interval`}
                  icon={<Timer size={14} />}
                  hint="Spacing between time slots, e.g. every 30 minutes."
                >
                  <input
                    id={`${fieldId}-interval`}
                    required
                    type="number"
                    min={5}
                    step={5}
                    value={form.slot_interval_minutes}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        slot_interval_minutes: Number(e.target.value),
                      })
                    }
                    className="input-field"
                  />
                </Field>
                <Field
                  label="Booking notice (hours)"
                  htmlFor={`${fieldId}-notice`}
                  icon={<Clock3 size={14} />}
                  hint="Minimum hours before a session that guests can still book."
                >
                  <input
                    id={`${fieldId}-notice`}
                    required
                    type="number"
                    min={0}
                    step={1}
                    value={form.booking_notice_hours}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        booking_notice_hours: Number(e.target.value),
                      })
                    }
                    className="input-field"
                  />
                </Field>
                <Field
                  label="Time Zone"
                  htmlFor={`${fieldId}-timezone`}
                  icon={<Clock3 size={14} />}
                  hint="Bookings, availability and booking notice use this time zone."
                >
                  <select
                    id={`${fieldId}-timezone`}
                    value={form.time_zone}
                    onChange={(e) =>
                      setForm({ ...form, time_zone: e.target.value })
                    }
                    className="input-field"
                  >
                    {timeZoneOptions(form.time_zone).map((tz) => (
                      <option key={tz} value={tz}>
                        {tz}
                      </option>
                    ))}
                  </select>
                  {savedTimeZone === DEFAULT_TIME_ZONE && !tzReminderDismissed && (
                    <p className="text-xs text-clay-300 mt-1.5">
                      Is this your business's time zone? The sample setup uses {DEFAULT_TIME_ZONE}.
                      Choose yours so available times and booking notice are right.{' '}
                      <button
                        type="button"
                        onClick={dismissTzReminder}
                        className="font-medium text-olive-700 underline underline-offset-2"
                      >
                        It's correct
                      </button>
                    </p>
                  )}
                </Field>
              </div>
            </Card>
          </div>

          <aside className="lg:col-span-1">
            <div className="sticky top-24 bg-olive-600 text-cream-50 rounded-3xl p-7 shadow-lift overflow-hidden relative">
              <div className="absolute -right-20 -top-16 w-48 h-48 rounded-full bg-gold-200/20 blur-2xl" />
              <div className="relative">
                <div className="text-[11px] uppercase tracking-wider-2 text-gold-200 mb-2">
                  Live preview
                </div>
                <div className="font-display text-3xl leading-tight">
                  {form.spa_name || 'Your spa name'}
                </div>
                <div className="mt-5 space-y-2.5 text-sm text-cream-100/85">
                  <div className="flex items-center gap-2.5">
                    <MapPin size={13} className="text-gold-200 shrink-0" />
                    {form.spa_address || 'Your address'}
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Phone size={13} className="text-gold-200 shrink-0" />
                    {form.spa_phone || 'Your phone'}
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Mail size={13} className="text-gold-200 shrink-0" />
                    {form.spa_email || 'Your email'}
                  </div>
                </div>
                <div className="mt-7 pt-5 border-t border-cream-100/15 grid grid-cols-2 gap-4 text-cream-100/80">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider-2 text-cream-100/55 mb-1">
                      Slot
                    </div>
                    <div className="font-display text-2xl">
                      {form.slot_interval_minutes}m
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider-2 text-cream-100/55 mb-1">
                      Notice
                    </div>
                    <div className="font-display text-2xl">
                      {form.booking_notice_hours}h
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>

        <div className="mt-8 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="btn-primary !py-3 !px-7"
          >
            {saving ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Save size={14} />
            )}
            Save settings
          </button>
        </div>
      </form>
    </div>
  )
}

function Card({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <div className="bg-cream-50 border border-clay-100 rounded-3xl shadow-soft p-7">
      <h3 className="font-display text-2xl text-olive-700 leading-tight">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-espresso-300 mt-1.5 mb-6">{description}</p>
      )}
      <div className={description ? '' : 'mt-6'}>{children}</div>
    </div>
  )
}

function Field({
  label,
  htmlFor,
  icon,
  full,
  hint,
  children,
}: {
  label: string
  htmlFor: string
  icon?: React.ReactNode
  full?: boolean
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div className={full ? 'md:col-span-2' : ''}>
      <label htmlFor={htmlFor} className="label flex items-center gap-2">
        {icon && <span className="text-clay-300">{icon}</span>}
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-clay-300 mt-1.5">{hint}</p>}
    </div>
  )
}
