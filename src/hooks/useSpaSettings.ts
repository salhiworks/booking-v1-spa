import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { SpaSettings } from '@/types/database'

const DEFAULTS: SpaSettings = {
  id: 'default',
  spa_name: 'Serenity Spa',
  spa_email: 'hello@serenityspa.com',
  spa_phone: '(555) 010-2200',
  spa_address: '128 Linden Lane, Suite 4, Brooklyn NY',
  slot_interval_minutes: 30,
  booking_notice_hours: 2,
  created_at: new Date().toISOString(),
}

export function useSpaSettings() {
  const [settings, setSettings] = useState<SpaSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [errorCode, setErrorCode] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let mounted = true
    setError(false)
    ;(async () => {
      const { data, error } = await supabase
        .from('spa_settings')
        .select('*')
        .order('created_at', { ascending: true })
        .limit(1)
        .maybeSingle()
      if (!mounted) return
      if (error) console.error('[spa_settings]', error)
      setError(!!error)
      setErrorCode(error?.code ?? null)
      setSettings(data ?? null)
      setLoading(false)
    })()
    return () => {
      mounted = false
    }
  }, [reloadKey])

  const reload = () => setReloadKey((k) => k + 1)

  return { settings: settings ?? DEFAULTS, raw: settings, loading, error, errorCode, reload }
}
