import { FormEvent, useEffect, useId, useState } from 'react'
import { format } from 'date-fns'
import { CalendarOff, Loader2, Plus, Trash2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { PageHeader } from '@/components/admin/AdminLayout'
import { useToast } from '@/components/ui/Toast'
import { useBusinessToday } from '@/hooks/useBusinessToday'
import type { BlockedDate } from '@/types/database'

export default function BlockedDates() {
  const toast = useToast()
  const [items, setItems] = useState<BlockedDate[]>([])
  const [loading, setLoading] = useState(true)
  const today = useBusinessToday()
  const [date, setDate] = useState<string>(today)
  const [reason, setReason] = useState('')
  const [adding, setAdding] = useState(false)
  const fieldId = useId()

  const load = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('blocked_dates')
      .select('*')
      .order('blocked_date', { ascending: true })
    if (error) toast.error(error.message)
    setItems(data ?? [])
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  // Default to the spa's today once its time zone is known.
  useEffect(() => {
    setDate(today)
  }, [today])

  const add = async (e: FormEvent) => {
    e.preventDefault()
    if (!date) return
    setAdding(true)
    const { error } = await supabase
      .from('blocked_dates')
      .insert({ blocked_date: date, reason: reason.trim() || null })
    setAdding(false)
    if (error) {
      toast.error(error.message)
      return
    }
    toast.success('Date blocked')
    setDate(today)
    setReason('')
    load()
  }

  const remove = async (id: string) => {
    const { error } = await supabase.from('blocked_dates').delete().eq('id', id)
    if (error) {
      toast.error(error.message)
      return
    }
    toast.success('Date unblocked')
    setItems((prev) => prev.filter((i) => i.id !== id))
  }

  return (
    <div>
      <PageHeader
        eyebrow="Calendar"
        title="Blocked dates"
        description="Close the spa for holidays, retreats, or maintenance. Blocked days will be unavailable in booking."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <form
            onSubmit={add}
            className="bg-cream-50 border border-clay-100 rounded-3xl shadow-soft p-7 sticky top-24"
          >
            <div className="eyebrow text-gold-400 mb-1">
              <span className="h-px w-5 bg-gold-300" /> Add closure
            </div>
            <h3 className="font-display text-2xl text-olive-700 mb-5">Block a date</h3>

            <label htmlFor={`${fieldId}-date`} className="label">Date</label>
            <input
              id={`${fieldId}-date`}
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="input-field"
            />

            <label htmlFor={`${fieldId}-reason`} className="label mt-4">Reason (optional)</label>
            <textarea
              id={`${fieldId}-reason`}
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Therapist retreat · maintenance · holiday"
              className="input-field resize-none"
            />

            <button
              type="submit"
              disabled={adding}
              className="btn-primary w-full mt-5 !py-2.5"
            >
              {adding ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Plus size={14} />
              )}
              Block this date
            </button>
          </form>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-cream-50 border border-clay-100 rounded-3xl shadow-soft overflow-hidden">
            <div className="px-7 py-5 border-b border-clay-100 flex items-center justify-between">
              <h3 className="font-display text-2xl text-olive-700">All closures</h3>
              <span className="text-xs uppercase tracking-wider-2 text-clay-300">
                {items.length} blocked
              </span>
            </div>

            {loading ? (
              <div className="py-20 flex items-center justify-center text-clay-300">
                <Loader2 className="animate-spin" />
              </div>
            ) : items.length === 0 ? (
              <div className="py-20 text-center">
                <div className="inline-flex w-12 h-12 rounded-2xl bg-cream-100 items-center justify-center text-clay-300 mb-3 border border-clay-100">
                  <CalendarOff size={18} />
                </div>
                <div className="font-medium text-olive-700">No closures yet</div>
                <div className="text-sm text-clay-300 mt-1">
                  All dates are currently open for booking.
                </div>
              </div>
            ) : (
              <ul>
                {items.map((b) => (
                  <li
                    key={b.id}
                    className="flex items-center gap-5 px-7 py-5 border-b border-clay-100 last:border-b-0 hover:bg-cream-100/60 transition-colors"
                  >
                    <DateChip date={b.blocked_date} />
                    <div className="flex-1">
                      <div className="font-medium text-olive-700">
                        {format(new Date(b.blocked_date + 'T00:00:00'), 'EEEE, MMMM d, yyyy')}
                      </div>
                      <div className="text-sm text-clay-300 mt-0.5">
                        {b.reason || 'No reason provided'}
                      </div>
                    </div>
                    <button
                      onClick={() => remove(b.id)}
                      className="text-clay-300 hover:text-red-600 hover:bg-red-50 w-9 h-9 rounded-full flex items-center justify-center transition-colors"
                      title="Remove"
                    >
                      <Trash2 size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function DateChip({ date }: { date: string }) {
  const d = new Date(date + 'T00:00:00')
  return (
    <div className="w-14 h-14 rounded-2xl bg-cream-100 border border-clay-100 flex flex-col items-center justify-center shrink-0">
      <span className="text-[10px] uppercase text-clay-300 leading-none">
        {format(d, 'MMM')}
      </span>
      <span className="font-display text-xl text-olive-700 leading-tight">
        {format(d, 'd')}
      </span>
      <span className="text-[10px] text-clay-300 leading-none">
        {format(d, 'yyyy')}
      </span>
    </div>
  )
}
