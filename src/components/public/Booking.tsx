import { forwardRef, useEffect, useImperativeHandle, useMemo, useState } from 'react'
import { addDays, format, isSameDay } from 'date-fns'
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  Check,
  Clock,
  Loader2,
  Mail,
  Phone,
  Sparkles,
  User,
} from 'lucide-react'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'
import { businessNow, businessToday, resolveTimeZone } from '@/lib/businessTime'
import { useServices } from '@/hooks/useServices'
import { useSpaSettings } from '@/hooks/useSpaSettings'
import { generateTimeSlots, getSelectableDates, TimeSlot } from '@/lib/availability'
import {
  cn,
  formatDateLong,
  formatDuration,
  formatPrice,
  minutesToTimeString,
  toDateString,
} from '@/lib/utils'
import { imageForService, images } from '@/data/images'
import type {
  BlockedDate,
  BookedSlot,
  BusinessHours,
  Service,
} from '@/types/database'

export interface BookingHandle {
  selectService: (service: Service) => void
}

interface FormState {
  full_name: string
  email: string
  phone: string
  notes: string
}

const STEPS = ['Treatment', 'Date & time', 'Your details', 'Requested'] as const

const SETUP_TITLE = "Online booking isn't set up yet."
const SETUP_SQL = 'Site owner: run the Full Setup SQL from the guide in the Supabase SQL Editor.'
const UPDATE_TITLE = 'Online booking needs a database update.'
const UPDATE_SQL =
  'Site owner: this database was set up with an earlier version of the guide. Don\'t run the Full Setup SQL again — it can\'t update existing tables. See "Database setup is out of date" in the project README.'
// A table is missing: a new, empty Supabase project.
const isMissingTable = (code?: string | null) => code === 'PGRST205' || code === '42P01'
const SETUP_TIME_ZONE = 'Site owner: choose your business time zone in the dashboard Settings.'
const LOAD_FAILED = "We couldn't load the available times. Please try again."

interface BookingNotice {
  title: string
  detail?: string
  retry?: boolean
}

export const Booking = forwardRef<BookingHandle, {}>((_, ref) => {
  const {
    services,
    loading: servicesLoading,
    error: servicesError,
    errorCode: servicesErrorCode,
    reload: reloadServices,
  } = useServices({ onlyActive: true })
  const {
    settings,
    raw,
    error: settingsError,
    errorCode: settingsErrorCode,
    reload: reloadSettings,
  } = useSpaSettings()
  // The spa's time zone: from its settings row, the default when there is no row,
  // null when the row has a missing or invalid time_zone.
  const timeZone = resolveTimeZone(raw)

  const [step, setStep] = useState(0)
  const [service, setService] = useState<Service | null>(null)
  const [date, setDate] = useState<Date | null>(null)
  const [slot, setSlot] = useState<TimeSlot | null>(null)
  const [form, setForm] = useState<FormState>({
    full_name: '',
    email: '',
    phone: '',
    notes: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const [businessHours, setBusinessHours] = useState<BusinessHours[]>([])
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([])
  const [appointments, setAppointments] = useState<BookedSlot[]>([])
  const [busyRefresh, setBusyRefresh] = useState(0)
  const [loadingAvailability, setLoadingAvailability] = useState(false)
  const [busyError, setBusyError] = useState<'missing' | 'failed' | null>(null)
  const [refError, setRefError] = useState<'setup' | 'failed' | null>(null)

  useImperativeHandle(ref, () => ({
    selectService: (s: Service) => {
      setService(s)
      setStep(1)
      setTimeout(() => {
        document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' })
      }, 60)
    },
  }))

  // Load availability data when entering step 1
  useEffect(() => {
    if (step < 1 || !timeZone) return
    let cancelled = false
    setLoadingAvailability(true)
    setBusyError(null)
    setRefError(null)
    // Visitors cannot read appointments; get_booked_slots returns busy times
    // only (no customer details). The range is at most 62 days.
    const today = businessToday(timeZone)
    Promise.all([
      supabase.from('business_hours').select('*'),
      supabase.from('blocked_dates').select('*'),
      isSupabaseConfigured
        ? supabase.rpc('get_booked_slots', {
            p_from: toDateString(today),
            p_to: toDateString(addDays(today, 60)),
          })
        : Promise.resolve({ data: [], error: null }),
    ])
      .then(([bh, bd, ap]) => {
        if (cancelled) return
        if (import.meta.env.PROD && (bh.error || bd.error)) {
          setRefError(isMissingTable(bh.error?.code) || isMissingTable(bd.error?.code) ? 'setup' : 'failed')
        }
        setBusinessHours(bh.data ?? [])
        setBlockedDates(bd.data ?? [])
        if (ap.error) {
          // Never "all times free": a missing function means older SQL, anything else is a retry.
          setBusyError(ap.error.code === 'PGRST202' || ap.error.code === '42883' ? 'missing' : 'failed')
          setSlot(null)
        }
        setAppointments(ap.error ? [] : ((ap.data as BookedSlot[] | null) ?? []))
      })
      .catch(() => {
        if (cancelled) return
        setBusyError('failed')
        setSlot(null)
      })
      .finally(() => !cancelled && setLoadingAvailability(false))
    return () => {
      cancelled = true
    }
  }, [step, busyRefresh, timeZone])

  const selectableDates = useMemo(
    () => (timeZone ? getSelectableDates(businessHours, blockedDates, 21, businessToday(timeZone)) : []),
    [businessHours, blockedDates, timeZone]
  )

  // Production never falls back to sample data: a failed load shows "try again".
  const loadFailed = import.meta.env.PROD && (!!servicesError || settingsError || !!refError)
  const setupMissing =
    loadFailed &&
    (isMissingTable(servicesErrorCode) || isMissingTable(settingsErrorCode) || refError === 'setup')
  const retryLoad = () => {
    if (servicesError) reloadServices()
    if (settingsError) reloadSettings()
    if (refError) setBusyRefresh((n) => n + 1)
  }

  // Shown instead of the time slots when booking cannot work yet (no time slots in that state).
  const notice: BookingNotice | null =
    timeZone === null
      ? raw?.time_zone === undefined
        ? { title: UPDATE_TITLE, detail: UPDATE_SQL }
        : { title: SETUP_TITLE, detail: SETUP_TIME_ZONE }
      : busyError === 'missing'
      ? { title: UPDATE_TITLE, detail: UPDATE_SQL }
      : busyError === 'failed'
      ? { title: LOAD_FAILED, retry: true }
      : null

  const slots = useMemo(() => {
    if (!service || !date || !timeZone || busyError) return []
    return generateTimeSlots({
      date,
      service,
      businessHours,
      blockedDates,
      appointments,
      settings,
      now: businessNow(timeZone),
    })
  }, [service, date, businessHours, blockedDates, appointments, settings, timeZone, busyError])

  const reset = () => {
    setStep(0)
    setService(null)
    setDate(null)
    setSlot(null)
    setForm({ full_name: '', email: '', phone: '', notes: '' })
    setSubmitError(null)
  }

  const submit = async () => {
    if (!service || !date || !slot) return
    setSubmitting(true)
    setSubmitError(null)
    try {
      const startMinutes = slot.start.getHours() * 60 + slot.start.getMinutes()
      const endMinutes = slot.end.getHours() * 60 + slot.end.getMinutes()
      const { error } = await supabase.from('appointments').insert({
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        service_id: service.id,
        appointment_date: toDateString(date),
        start_time: minutesToTimeString(startMinutes),
        end_time: minutesToTimeString(endMinutes),
        status: 'pending',
        notes: form.notes.trim() || null,
      })
      if (error) {
        if (error.code === '23P01') {
          // Someone took this time a moment ago: refresh busy times and go
          // back to time selection. The details stay filled in.
          setSubmitError(error.message || 'That time was just booked. Please choose another time.')
          setSlot(null)
          setBusyRefresh((n) => n + 1)
          setStep(1)
          return
        }
        throw error
      }
      setStep(3)
    } catch (e: any) {
      setSubmitError(e?.message || 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section
      id="booking"
      className="relative py-28 lg:py-36 bg-gradient-to-b from-cream-50 to-cream-100 overflow-hidden"
    >
      <div className="absolute inset-x-0 top-0 h-px bg-gold-line" />
      <div className="absolute -bottom-40 -left-32 w-[480px] h-[480px] rounded-full bg-sage-100/40 blur-3xl" />

      <div className="relative max-w-6xl mx-auto px-6 lg:px-10">
        {/* Heading */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-3 mb-5">
            <span className="h-px w-8 bg-gradient-to-r from-transparent via-gold-300 to-gold-300" />
            <span className="text-[11px] font-medium uppercase tracking-wider-2 text-gold-400">
              Reserve
            </span>
            <span className="h-px w-8 bg-gradient-to-l from-transparent via-gold-300 to-gold-300" />
          </div>
          <h2 className="font-display text-4xl md:text-5xl lg:text-6xl text-olive-700 leading-tight">
            Book your <em className="italic font-light text-clay-400">treatment</em>.
          </h2>
          <p className="mt-5 text-espresso-300">
            A few quiet steps to request your session — personally confirmed by our
            team.
          </p>
        </div>

        {/* Stepper */}
        <Stepper step={step} />

        {/* Card */}
        <div className="mt-10 bg-cream-50 rounded-3xl border border-clay-100 shadow-lift overflow-hidden">
          <div className="grid lg:grid-cols-12 min-h-[640px]">
            {/* Left summary column */}
            <aside className="hidden lg:flex lg:col-span-4 relative bg-olive-600 text-cream-50 flex-col p-10 overflow-hidden">
              <img
                src={service ? imageForService(service.name) : images.bookingAccent}
                alt=""
                className="absolute inset-0 h-full w-full object-cover opacity-30"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-olive-600/85 via-olive-600/70 to-olive-700/95" />

              <div className="relative">
                <div className="text-[11px] uppercase tracking-wider-2 text-gold-200 mb-2">
                  Your reservation
                </div>
                <div className="font-display text-3xl leading-tight">
                  {service ? service.name : 'Compose your ritual'}
                </div>
                {service?.description && (
                  <p className="mt-3 text-sm text-cream-100/85 leading-relaxed line-clamp-4">
                    {service.description}
                  </p>
                )}
              </div>

              <div className="relative mt-10 space-y-5 text-sm">
                <SummaryItem
                  icon={<Sparkles size={14} />}
                  label="Treatment"
                  value={
                    service
                      ? `${formatDuration(service.duration_minutes)} · ${formatPrice(
                          service.price
                        )}`
                      : 'Not selected'
                  }
                />
                <SummaryItem
                  icon={<CalendarDays size={14} />}
                  label="Date"
                  value={date ? formatDateLong(date) : 'Not selected'}
                />
                <SummaryItem
                  icon={<Clock size={14} />}
                  label="Time"
                  value={slot ? slot.label : 'Not selected'}
                />
              </div>

              <div className="relative mt-auto pt-10">
                <p className="text-xs text-cream-100/70 leading-relaxed border-t border-cream-100/15 pt-5">
                  Please arrive 10 minutes early to settle into the lounge. Free
                  cancellation up to 24 hours before your session.
                </p>
              </div>
            </aside>

            {/* Right form column */}
            <div className="lg:col-span-8 p-8 sm:p-10 lg:p-14">
              {setupMissing && (
                <div className="py-16 text-center">
                  <p className="text-olive-700 font-medium">{SETUP_TITLE}</p>
                  <p className="mt-1 text-xs text-clay-300">{SETUP_SQL}</p>
                </div>
              )}
              {loadFailed && !setupMissing && (
                <div className="py-16 text-center">
                  <p className="text-olive-700 font-medium">{LOAD_FAILED}</p>
                  <button type="button" onClick={retryLoad} className="btn-ghost mt-5">
                    Try again
                  </button>
                </div>
              )}
              {!loadFailed && step === 0 && (
                <StepService
                  services={services}
                  loading={servicesLoading}
                  selected={service}
                  onSelect={(s) => setService(s)}
                  onNext={() => service && setStep(1)}
                />
              )}
              {!loadFailed && step === 1 && service && (
                <StepDateTime
                  service={service}
                  loading={loadingAvailability}
                  selectableDates={selectableDates}
                  date={date}
                  setDate={(d) => {
                    setDate(d)
                    setSlot(null)
                  }}
                  slot={slot}
                  setSlot={setSlot}
                  slots={slots}
                  error={submitError}
                  notice={notice}
                  onRetry={() => setBusyRefresh((n) => n + 1)}
                  onBack={() => setStep(0)}
                  onNext={() => slot && setStep(2)}
                />
              )}
              {!loadFailed && step === 2 && service && date && slot && (
                <StepDetails
                  form={form}
                  setForm={setForm}
                  onBack={() => setStep(1)}
                  onSubmit={submit}
                  submitting={submitting}
                  error={submitError}
                />
              )}
              {step === 3 && service && date && slot && (
                <StepSuccess
                  service={service}
                  date={date}
                  slot={slot}
                  fullName={form.full_name}
                  onAnother={reset}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
})

Booking.displayName = 'Booking'

// ────────────────────────────────────────────────────────────────────────────────
// Sub components
// ────────────────────────────────────────────────────────────────────────────────

function Stepper({ step }: { step: number }) {
  return (
    <div className="flex items-center justify-center gap-2 sm:gap-4">
      {STEPS.map((label, i) => {
        const active = i === step
        const done = i < step
        return (
          <div key={label} className="flex items-center gap-2 sm:gap-4">
            <div
              className={cn(
                'flex items-center gap-2.5 transition-colors',
                active ? 'text-olive-700' : done ? 'text-sage-500' : 'text-clay-300'
              )}
            >
              <span
                className={cn(
                  'w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-medium border transition-all',
                  active && 'bg-olive-600 text-cream-50 border-olive-600 scale-110',
                  done && 'bg-sage-200 border-sage-300 text-olive-700',
                  !active && !done && 'border-clay-200 bg-cream-50'
                )}
              >
                {done ? <Check size={12} /> : i + 1}
              </span>
              <span className="text-xs font-medium tracking-wider uppercase hidden sm:inline">
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <span
                className={cn(
                  'w-8 sm:w-14 h-px transition-colors',
                  done ? 'bg-sage-300' : 'bg-clay-100'
                )}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}

function SummaryItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div>
      <div className="flex items-center gap-2 text-[10px] uppercase tracking-wider-2 text-cream-100/60 mb-1">
        {icon}
        {label}
      </div>
      <div className="font-medium">{value}</div>
    </div>
  )
}

function StepService({
  services,
  loading,
  selected,
  onSelect,
  onNext,
}: {
  services: Service[]
  loading: boolean
  selected: Service | null
  onSelect: (s: Service) => void
  onNext: () => void
}) {
  return (
    <div className="flex flex-col h-full">
      <StepTitle index={1} title="Choose your treatment" />
      <div className="mt-7 grid sm:grid-cols-2 gap-3.5 flex-1">
        {loading ? (
          <div className="col-span-2 py-12 flex items-center justify-center text-clay-300">
            <Loader2 className="animate-spin" />
          </div>
        ) : (
          services.map((s) => {
            const active = selected?.id === s.id
            return (
              <button
                key={s.id}
                onClick={() => onSelect(s)}
                className={cn(
                  'group relative text-left rounded-2xl border p-5 transition-all duration-300',
                  active
                    ? 'border-olive-500 bg-olive-500/[0.04] shadow-soft'
                    : 'border-clay-100 hover:border-clay-200 hover:bg-cream-100/60'
                )}
              >
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0">
                    <img
                      src={imageForService(s.name)}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="font-display text-lg text-olive-700 leading-tight truncate">
                        {s.name}
                      </div>
                      <div
                        className={cn(
                          'w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center transition-all',
                          active
                            ? 'border-olive-500 bg-olive-500'
                            : 'border-clay-200 group-hover:border-clay-300'
                        )}
                      >
                        {active && <Check size={11} className="text-cream-50" />}
                      </div>
                    </div>
                    <div className="text-xs text-clay-300 mt-1.5">
                      {formatDuration(s.duration_minutes)} · {formatPrice(s.price)}
                    </div>
                    {s.description && (
                      <p className="text-xs text-espresso-300 mt-2 line-clamp-2 leading-relaxed">
                        {s.description}
                      </p>
                    )}
                  </div>
                </div>
              </button>
            )
          })
        )}
      </div>
      <StepActions onNext={onNext} nextDisabled={!selected} />
    </div>
  )
}

function StepDateTime({
  service,
  loading,
  selectableDates,
  date,
  setDate,
  slot,
  setSlot,
  slots,
  error,
  notice,
  onRetry,
  onBack,
  onNext,
}: {
  service: Service
  loading: boolean
  selectableDates: Date[]
  date: Date | null
  setDate: (d: Date) => void
  slot: TimeSlot | null
  setSlot: (s: TimeSlot) => void
  slots: TimeSlot[]
  error?: string | null
  notice: BookingNotice | null
  onRetry: () => void
  onBack: () => void
  onNext: () => void
}) {
  return (
    <div className="flex flex-col h-full">
      <StepTitle
        index={2}
        title="Choose a date & time"
        subtitle={`${service.name} · ${formatDuration(service.duration_minutes)}`}
      />

      {error && (
        <div role="alert" className="mt-4 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="mt-7">
        <div className="label">Select a date</div>
        {loading ? (
          <div className="py-10 flex items-center justify-center text-clay-300">
            <Loader2 className="animate-spin" />
          </div>
        ) : selectableDates.length === 0 ? (
          <div className="py-10 text-center text-clay-300 border border-dashed border-clay-200 rounded-2xl">
            No dates currently available. Please check back soon.
          </div>
        ) : (
          <div className="flex gap-2.5 overflow-x-auto pb-3 -mx-1 px-1">
            {selectableDates.map((d) => {
              const active = date && isSameDay(d, date)
              return (
                <button
                  key={d.toISOString()}
                  onClick={() => setDate(d)}
                  className={cn(
                    'shrink-0 w-20 py-3.5 rounded-2xl border text-center transition-all duration-200',
                    active
                      ? 'bg-olive-600 text-cream-50 border-olive-600 shadow-soft scale-[1.03]'
                      : 'border-clay-100 hover:border-clay-200 bg-cream-50'
                  )}
                >
                  <div
                    className={cn(
                      'text-[10px] uppercase tracking-wider-2',
                      active ? 'text-gold-200' : 'text-clay-300'
                    )}
                  >
                    {format(d, 'EEE')}
                  </div>
                  <div
                    className={cn(
                      'font-display text-2xl mt-1',
                      active ? 'text-cream-50' : 'text-olive-700'
                    )}
                  >
                    {format(d, 'd')}
                  </div>
                  <div
                    className={cn(
                      'text-[10px] uppercase mt-0.5',
                      active ? 'text-cream-100/80' : 'text-clay-300'
                    )}
                  >
                    {format(d, 'MMM')}
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>

      <div className="mt-8 flex-1 min-h-0">
        <div className="label">Available times</div>
        {notice ? (
          <div className="py-8 px-4 text-center text-clay-300 border border-dashed border-clay-200 rounded-2xl">
            <p className="font-medium text-olive-700">{notice.title}</p>
            {notice.detail && <p className="mt-1 text-xs">{notice.detail}</p>}
            {notice.retry && (
              <button type="button" onClick={onRetry} className="btn-ghost mt-4">
                Try again
              </button>
            )}
          </div>
        ) : !date ? (
          <div className="text-sm text-clay-300 italic">
            Select a date to view available time slots.
          </div>
        ) : slots.length === 0 ? (
          <div className="py-8 text-center text-clay-300 border border-dashed border-clay-200 rounded-2xl">
            <Clock className="mx-auto mb-2 text-clay-200" />
            No openings on this date. Try another day.
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-2.5">
            {slots.map((s) => {
              const active = slot?.start.getTime() === s.start.getTime()
              return (
                <button
                  key={s.start.toISOString()}
                  onClick={() => setSlot(s)}
                  className={cn(
                    'py-2.5 rounded-xl border text-sm font-medium transition-all',
                    active
                      ? 'bg-olive-600 text-cream-50 border-olive-600 shadow-soft'
                      : 'border-clay-100 bg-cream-50 hover:border-clay-300 text-olive-700'
                  )}
                >
                  {s.label}
                </button>
              )
            })}
          </div>
        )}
      </div>

      <StepActions onBack={onBack} onNext={onNext} nextDisabled={!slot} />
    </div>
  )
}

function StepDetails({
  form,
  setForm,
  onBack,
  onSubmit,
  submitting,
  error,
}: {
  form: FormState
  setForm: (f: FormState) => void
  onBack: () => void
  onSubmit: () => void
  submitting: boolean
  error: string | null
}) {
  const valid =
    form.full_name.trim().length > 1 &&
    /\S+@\S+\.\S+/.test(form.email) &&
    form.phone.trim().length >= 7

  return (
    <div className="flex flex-col h-full">
      <StepTitle index={3} title="Your details" subtitle="So we can prepare for you" />

      <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-5 flex-1">
        <FormField label="Full Name" htmlFor="booking-name" icon={<User size={14} />}>
          <input
            id="booking-name"
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            placeholder="Olivia Carter"
            className="input-field"
          />
        </FormField>
        <FormField label="Email" htmlFor="booking-email" icon={<Mail size={14} />}>
          <input
            id="booking-email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="olivia@example.com"
            className="input-field"
          />
        </FormField>
        <FormField label="Phone" htmlFor="booking-phone" icon={<Phone size={14} />}>
          <input
            id="booking-phone"
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="(555) 010-2200"
            className="input-field"
          />
        </FormField>
        <FormField label="Notes (optional)" htmlFor="booking-notes" icon={<Sparkles size={14} />} full>
          <textarea
            id="booking-notes"
            rows={3}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Any preferences, allergies, or things to keep in mind?"
            className="input-field resize-none"
          />
        </FormField>
      </div>

      {error && (
        <div role="alert" className="mt-4 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      <StepActions
        onBack={onBack}
        onNext={onSubmit}
        nextDisabled={!valid || submitting}
        nextLabel={submitting ? 'Sending request…' : 'Request booking'}
        nextIcon={
          submitting ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />
        }
      />
    </div>
  )
}

function StepSuccess({
  service,
  date,
  slot,
  fullName,
  onAnother,
}: {
  service: Service
  date: Date
  slot: TimeSlot
  fullName: string
  onAnother: () => void
}) {
  return (
    <div className="flex flex-col h-full text-center items-center justify-center py-6 animate-fade-up">
      <div className="w-20 h-20 rounded-full bg-sage-100 border border-sage-200 flex items-center justify-center text-sage-500 mb-6 relative">
        <CalendarCheck size={32} />
        <span className="absolute inset-0 rounded-full border-2 border-sage-300/50 animate-ping" />
      </div>

      <div className="eyebrow text-gold-400 mb-3">Reservation request received</div>
      <h3 className="font-display text-4xl text-olive-700 leading-tight">
        Thank you, <em className="italic font-light text-clay-400">{fullName.split(' ')[0]}</em>.
      </h3>
      <p role="status" className="mt-3 text-espresso-300 max-w-md">
        Your treatment request has been received. Our team will confirm your session
        shortly via email.
      </p>

      <div className="mt-8 w-full max-w-md text-left bg-cream-100 rounded-2xl border border-clay-100 p-6 space-y-3">
        <SummaryRow label="Treatment" value={service.name} />
        <SummaryRow label="Duration" value={formatDuration(service.duration_minutes)} />
        <SummaryRow label="Date" value={formatDateLong(date)} />
        <SummaryRow label="Time" value={slot.label} />
        <SummaryRow label="Investment" value={formatPrice(service.price)} bold />
      </div>

      <button onClick={onAnother} className="btn-ghost mt-8">
        Book another session
      </button>
    </div>
  )
}

function SummaryRow({
  label,
  value,
  bold,
}: {
  label: string
  value: string
  bold?: boolean
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs uppercase tracking-wider-2 text-clay-300">{label}</span>
      <span className={cn('text-olive-700', bold && 'font-medium')}>{value}</span>
    </div>
  )
}

function StepTitle({
  index,
  title,
  subtitle,
}: {
  index: number
  title: string
  subtitle?: string
}) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wider-2 text-gold-400">
        Step {index} of 3
      </div>
      <h3 className="font-display text-3xl md:text-4xl text-olive-700 mt-1.5 leading-tight">
        {title}
      </h3>
      {subtitle && <div className="text-sm text-clay-300 mt-1.5">{subtitle}</div>}
    </div>
  )
}

function FormField({
  label,
  htmlFor,
  icon,
  full,
  children,
}: {
  label: string
  htmlFor?: string
  icon?: React.ReactNode
  full?: boolean
  children: React.ReactNode
}) {
  return (
    <div className={cn(full && 'sm:col-span-2')}>
      <label htmlFor={htmlFor} className="label flex items-center gap-2">
        {icon && <span className="text-clay-300">{icon}</span>}
        {label}
      </label>
      {children}
    </div>
  )
}

function StepActions({
  onBack,
  onNext,
  nextDisabled,
  nextLabel = 'Continue',
  nextIcon = <ArrowRight size={16} />,
}: {
  onBack?: () => void
  onNext?: () => void
  nextDisabled?: boolean
  nextLabel?: string
  nextIcon?: React.ReactNode
}) {
  return (
    <div className="mt-8 pt-7 border-t border-clay-100 flex items-center justify-between">
      {onBack ? (
        <button onClick={onBack} className="btn-ghost !py-2.5 !px-5 group">
          <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-0.5" />
          Back
        </button>
      ) : (
        <span />
      )}
      {onNext && (
        <button
          onClick={onNext}
          disabled={nextDisabled}
          className="btn-primary group"
        >
          {nextLabel}
          {nextIcon}
        </button>
      )}
    </div>
  )
}
