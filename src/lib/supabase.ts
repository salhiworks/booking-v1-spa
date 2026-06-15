import { createClient, SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ?? ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? ''

function isValidUrl(value: string) {
  if (!value) return false
  try {
    new URL(value)
    return !value.includes('PASTE_YOUR_')
  } catch {
    return false
  }
}

export const isSupabaseConfigured =
  isValidUrl(supabaseUrl) && Boolean(supabaseAnonKey) && !supabaseAnonKey.includes('PASTE_YOUR_')

let client: SupabaseClient
if (isSupabaseConfigured) {
  client = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  })
} else {
  console.warn(
    '[Serenity] Supabase credentials missing. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env, then restart the dev server.'
  )
  // Inert client — every call rejects gracefully so the UI can still render.
  // We use a stub URL to satisfy createClient's validation.
  client = createClient('https://placeholder.supabase.co', 'placeholder', {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
}

export const supabase = client
