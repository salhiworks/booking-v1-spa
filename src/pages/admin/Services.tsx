import { FormEvent, useEffect, useState } from 'react'
import {
  Clock,
  DollarSign,
  Edit3,
  Loader2,
  Plus,
  Power,
  PowerOff,
  Sparkles,
} from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { PageHeader } from '@/components/admin/AdminLayout'
import { Drawer } from '@/components/ui/Drawer'
import { useToast } from '@/components/ui/Toast'
import { cn, formatDuration, formatPrice } from '@/lib/utils'
import { imageForService } from '@/data/images'
import type { Service } from '@/types/database'

interface FormState {
  name: string
  description: string
  duration_minutes: number
  price: number
  is_active: boolean
}

const EMPTY: FormState = {
  name: '',
  description: '',
  duration_minutes: 60,
  price: 120,
  is_active: true,
}

export default function Services() {
  const toast = useToast()
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editing, setEditing] = useState<Service | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY)
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .order('created_at', { ascending: true })
    if (error) toast.error(error.message)
    setServices(data ?? [])
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  const openNew = () => {
    setEditing(null)
    setForm(EMPTY)
    setDrawerOpen(true)
  }

  const openEdit = (s: Service) => {
    setEditing(s)
    setForm({
      name: s.name,
      description: s.description ?? '',
      duration_minutes: s.duration_minutes,
      price: Number(s.price),
      is_active: s.is_active,
    })
    setDrawerOpen(true)
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      duration_minutes: Number(form.duration_minutes),
      price: Number(form.price),
      is_active: form.is_active,
    }
    if (!payload.name || payload.duration_minutes < 5 || payload.price < 0) {
      toast.error('Please fill all required fields correctly.')
      setSaving(false)
      return
    }

    let error
    if (editing) {
      const res = await supabase.from('services').update(payload).eq('id', editing.id)
      error = res.error
    } else {
      const res = await supabase.from('services').insert(payload)
      error = res.error
    }

    setSaving(false)
    if (error) {
      toast.error(error.message)
      return
    }
    toast.success(editing ? 'Treatment updated' : 'Treatment created')
    setDrawerOpen(false)
    setEditing(null)
    load()
  }

  const toggleActive = async (s: Service) => {
    const { error } = await supabase
      .from('services')
      .update({ is_active: !s.is_active })
      .eq('id', s.id)
    if (error) {
      toast.error(error.message)
      return
    }
    toast.success(`${s.name} ${!s.is_active ? 'activated' : 'deactivated'}`)
    setServices((prev) =>
      prev.map((p) => (p.id === s.id ? { ...p, is_active: !s.is_active } : p))
    )
  }

  return (
    <div>
      <PageHeader
        eyebrow="Treatments"
        title="Service catalog"
        description="Compose, edit, and curate every treatment offered by the house."
        actions={
          <button onClick={openNew} className="btn-primary !py-2.5 !px-5">
            <Plus size={16} />
            New treatment
          </button>
        }
      />

      {loading ? (
        <div className="py-20 flex items-center justify-center text-clay-300">
          <Loader2 className="animate-spin" />
        </div>
      ) : services.length === 0 ? (
        <EmptyServices onCreate={openNew} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {services.map((s) => (
            <ServiceCard
              key={s.id}
              service={s}
              onEdit={() => openEdit(s)}
              onToggle={() => toggleActive(s)}
            />
          ))}
        </div>
      )}

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? 'Edit treatment' : 'Compose treatment'}
        description={
          editing
            ? 'Update the details guests see while booking.'
            : 'Add a new treatment to your spa menu.'
        }
        footer={
          <>
            <button
              onClick={() => setDrawerOpen(false)}
              className="btn-ghost !py-2.5 !px-5"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="service-form"
              disabled={saving}
              className="btn-primary !py-2.5 !px-6"
            >
              {saving && <Loader2 size={14} className="animate-spin" />}
              {editing ? 'Save changes' : 'Create treatment'}
            </button>
          </>
        }
      >
        <form id="service-form" onSubmit={submit} className="space-y-5">
          <div>
            <label className="label">Treatment name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field"
              placeholder="Signature Aromatherapy Ritual"
            />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field resize-none"
              placeholder="A brief, evocative description guests will see on the website."
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Duration (minutes)</label>
              <div className="relative">
                <Clock
                  size={14}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-clay-300"
                />
                <input
                  required
                  type="number"
                  min={5}
                  step={5}
                  value={form.duration_minutes}
                  onChange={(e) =>
                    setForm({ ...form, duration_minutes: Number(e.target.value) })
                  }
                  className="input-field pl-11"
                />
              </div>
            </div>
            <div>
              <label className="label">Price (USD)</label>
              <div className="relative">
                <DollarSign
                  size={14}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-clay-300"
                />
                <input
                  required
                  type="number"
                  min={0}
                  step={1}
                  value={form.price}
                  onChange={(e) =>
                    setForm({ ...form, price: Number(e.target.value) })
                  }
                  className="input-field pl-11"
                />
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between p-4 rounded-2xl bg-cream-100 border border-clay-100">
            <div>
              <div className="font-medium text-olive-700 text-sm">Active</div>
              <div className="text-xs text-clay-300 mt-0.5">
                Inactive treatments are hidden from the public booking page.
              </div>
            </div>
            <Switch
              checked={form.is_active}
              onChange={(v) => setForm({ ...form, is_active: v })}
            />
          </div>
        </form>
      </Drawer>
    </div>
  )
}

function ServiceCard({
  service,
  onEdit,
  onToggle,
}: {
  service: Service
  onEdit: () => void
  onToggle: () => void
}) {
  return (
    <div
      className={cn(
        'group relative bg-cream-50 border border-clay-100 rounded-3xl shadow-soft hover:shadow-lift transition-all overflow-hidden',
        !service.is_active && 'opacity-90'
      )}
    >
      <div className="relative h-40">
        <img
          src={imageForService(service.name)}
          alt={service.name}
          className={cn(
            'h-full w-full object-cover transition-transform duration-500 group-hover:scale-105',
            !service.is_active && 'grayscale-[35%]'
          )}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso-500/45 via-transparent to-transparent" />
        <div className="absolute top-3 left-3">
          <span
            className={cn(
              'text-[10px] uppercase tracking-wider-2 px-2.5 py-1 rounded-full border font-medium',
              service.is_active
                ? 'bg-sage-100 text-sage-500 border-sage-200'
                : 'bg-cream-100 text-clay-300 border-clay-200'
            )}
          >
            {service.is_active ? '● Active' : '○ Inactive'}
          </span>
        </div>
      </div>
      <div className="p-6">
        <h3 className="font-display text-2xl text-olive-700 leading-tight">
          {service.name}
        </h3>
        {service.description && (
          <p className="text-sm text-espresso-300 mt-2 line-clamp-2 leading-relaxed">
            {service.description}
          </p>
        )}
        <div className="mt-5 flex items-center justify-between text-sm">
          <div className="flex items-center gap-4 text-clay-400">
            <span className="flex items-center gap-1.5">
              <Clock size={13} />
              {formatDuration(service.duration_minutes)}
            </span>
            <span className="flex items-center gap-1.5">
              <Sparkles size={13} className="text-gold-400" />
              {formatPrice(service.price)}
            </span>
          </div>
        </div>
        <div className="mt-5 pt-4 border-t border-clay-100 flex items-center gap-2">
          <button
            onClick={onEdit}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium text-olive-600 hover:bg-cream-100 transition-colors"
          >
            <Edit3 size={13} />
            Edit
          </button>
          <button
            onClick={onToggle}
            className={cn(
              'flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-colors',
              service.is_active
                ? 'text-clay-400 hover:bg-cream-100'
                : 'text-sage-500 hover:bg-sage-100'
            )}
          >
            {service.is_active ? (
              <>
                <PowerOff size={13} />
                Deactivate
              </>
            ) : (
              <>
                <Power size={13} />
                Activate
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

function EmptyServices({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="bg-cream-50 border border-dashed border-clay-200 rounded-3xl py-20 text-center">
      <div className="inline-flex w-14 h-14 rounded-2xl bg-cream-100 items-center justify-center text-clay-300 mb-4">
        <Sparkles size={20} />
      </div>
      <h3 className="font-display text-2xl text-olive-700">No treatments yet</h3>
      <p className="text-clay-300 mt-2 max-w-sm mx-auto">
        Compose your first treatment to begin accepting reservations on the spa
        website.
      </p>
      <button onClick={onCreate} className="btn-primary mt-6 !py-2.5 !px-5">
        <Plus size={16} />
        Add a treatment
      </button>
    </div>
  )
}

function Switch({
  checked,
  onChange,
}: {
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={cn(
        'relative w-12 h-7 rounded-full transition-colors',
        checked ? 'bg-olive-600' : 'bg-clay-100'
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
