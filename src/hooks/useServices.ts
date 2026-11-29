import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Service } from '@/types/database'

export function useServices(opts?: { onlyActive?: boolean }) {
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [errorCode, setErrorCode] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    let query = supabase
      .from('services')
      .select('*')
      .order('created_at', { ascending: true })
    if (opts?.onlyActive) query = query.eq('is_active', true)
    const { data, error } = await query
    if (error) {
      setError(error.message)
      setErrorCode(error.code ?? null)
      setServices([])
    } else {
      setServices(data ?? [])
      setError(null)
      setErrorCode(null)
    }
    setLoading(false)
  }, [opts?.onlyActive])

  useEffect(() => {
    load()
  }, [load])

  return { services, loading, error, errorCode, reload: load }
}
