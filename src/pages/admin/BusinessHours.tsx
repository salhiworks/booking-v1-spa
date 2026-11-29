import { useEffect, useState } from 'react'
import { Loader2, Save } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { PageHeader } from '@/components/admin/AdminLayout'
import { useToast } from '@/components/ui/Toast'
import { cn, WEEKDAY_NAMES } from '@/lib/utils'
import type { BusinessHours as BH } from '@/types/database'

interface RowState {
  id?: string
  weekday: number
  is_open: boolean
  start_time: string
  end_time: string
}

const DEFAULT_ROW = (weekday: number): RowState => ({
  weekday,
  is_open: weekday >= 1 && weekday <= 5,
  start_time: '09:00:00',
  end_time: '20:00:00',
})

const toInputTime = (t: string) => (t ? t.slice(0, 5) : '')

export default function BusinessHours() {
  const toast = useToast()
  const [rows, setRows] = useState<RowState[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      const { data } = await supabase
        .from('business_hours')
        .select('*')
        .order('weekday', { ascending: true })
      if (!mounted) return
      const map = new Map<number, BH>()
      ;(data ?? []).forEach((r) => map.set(r.weekday, r))
      const filled: RowState[] = Array.from({ length: 7 }, (_, i) => {
        const r = map.get(i)
        return r
          ? {
              id: r.id,
              weekday: r.weekday,
              is_open: r.is_open,
              start_time: r.start_time,
              end_time: r.end_time,
            }
          : DEFAULT_ROW(i)
      })
      setRows(filled)
      setLoading(false)
    })()
    return () => {
      mounted = false
    }
  }, [])

  const updateRow = (i: number, patch: Partial<RowState>) =>
    setRows((prev) => prev.map((r, idx) => (idx === i ? { ...r, ...patch } : r)))

  const saveAll = async () => {
    setSaving(true)
    try {
      for (const row of rows) {
        const payload = {
          weekday: row.weekday,
          is_open: row.is_open,
          start_time:
            row.start_time.length === 5 ? `${row.start_time}:00` : row.start_time,
          end_time:
            row.end_time.length === 5 ? `${row.end_time}:00` : row.end_time,
        }
        if (row.id) {
          const { error } = await supabase
            .from('business_hours')
            .update(payload)
            .eq('id', row.id)
          if (error) throw error
        } else {
          const { data, error } = await supabase
            .from('business_hours')
            .insert(payload)
            .select()
            .single()
          if (error) throw error
          if (data) {
            row.id = data.id
          }
        }
      }
      toast.success('Business hours saved')
    } catch (e: any) {
      toast.error(e.message ?? 'Could not save hours')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Schedule"
        title="Business hours"
        description="Set the rhythm of the house. Closed days will be hidden from the booking flow."
        actions={
          <button
            onClick={saveAll}
            disabled={saving || loading}
            className="btn-primary !py-2.5 !px-5"
          >
            {saving ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Save size={14} />
            )}
            Save changes
          </button>
        }
      />

      {loading ? (
        <div className="py-20 flex items-center justify-center text-clay-300">
          <Loader2 className="animate-spin" />
        </div>
      ) : (
        <div className="bg-cream-50 border border-clay-100 rounded-3xl shadow-soft overflow-hidden">
          {rows.map((r, i) => (
            <div
              key={r.weekday}
              className={cn(
                'grid grid-cols-12 items-center px-7 py-5 border-b border-clay-100 last:border-b-0',
                !r.is_open && 'bg-cream-100/40'
              )}
            >
              <div className="col-span-3">
                <div className="font-display text-xl text-olive-700">
                  {WEEKDAY_NAMES[r.weekday]}
                </div>
                <div className="text-xs text-clay-300 mt-0.5">
                  {r.is_open ? 'Open today' : 'Closed'}
                </div>
              </div>
              <div className="col-span-3 flex items-center gap-3">
                <Switch
                  label={`Open on ${WEEKDAY_NAMES[r.weekday]}`}
                  checked={r.is_open}
                  onChange={(v) => updateRow(i, { is_open: v })}
                />
                <span className="text-sm text-olive-700">
                  {r.is_open ? 'Open' : 'Closed'}
                </span>
              </div>
              <div className="col-span-6 flex items-center gap-3 justify-end">
                <TimeInput
                  label={`${WEEKDAY_NAMES[r.weekday]} opening time`}
                  value={toInputTime(r.start_time)}
                  onChange={(v) => updateRow(i, { start_time: `${v}:00` })}
                  disabled={!r.is_open}
                />
                <span className="text-clay-300 text-sm">to</span>
                <TimeInput
                  label={`${WEEKDAY_NAMES[r.weekday]} closing time`}
                  value={toInputTime(r.end_time)}
                  onChange={(v) => updateRow(i, { end_time: `${v}:00` })}
                  disabled={!r.is_open}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-clay-300 mt-4">
        Tip — adjusting hours immediately affects the available time slots in the
        booking flow.
      </p>
    </div>
  )
}

function Switch({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative w-12 h-7 rounded-full transition-colors shrink-0',
        checked ? 'bg-olive-600' : 'bg-clay-200'
      )}
    >
      <span
        className={cn(
          'absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-cream-50 shadow transition-transform',
          checked && 'translate-x-5'
        )}
      />
    </button>
  )
}

function TimeInput({
  label,
  value,
  onChange,
  disabled,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  disabled?: boolean
}) {
  return (
    <input
      type="time"
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className={cn(
        'px-3.5 py-2 rounded-xl bg-cream-100 border border-clay-100 text-sm text-olive-700 focus:outline-none focus:border-sage-300 transition-colors w-32',
        disabled && 'opacity-50 cursor-not-allowed'
      )}
    />
  )
}
