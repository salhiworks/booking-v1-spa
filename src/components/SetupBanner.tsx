import { AlertTriangle } from 'lucide-react'
import { isSupabaseConfigured } from '@/lib/supabase'

export function SetupBanner() {
  if (isSupabaseConfigured) return null
  return (
    <div className="fixed bottom-4 right-4 z-[120] max-w-sm bg-cream-50 border border-amber-200 rounded-2xl shadow-lift p-5">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
          <AlertTriangle size={16} />
        </div>
        <div className="text-sm">
          <div className="font-medium text-olive-700">Connect Supabase to enable bookings</div>
          <p className="text-espresso-300 mt-1.5 leading-relaxed">
            Open the project's <code className="px-1.5 py-0.5 rounded bg-cream-100 text-olive-600 text-[12px]">.env</code> file and replace:
          </p>
          <pre className="mt-2 text-[11px] bg-cream-100 border border-clay-100 rounded-lg p-2 text-olive-700 overflow-x-auto">
{`VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...`}
          </pre>
          <p className="text-clay-300 mt-2 text-[11px]">
            Save the file, then restart the dev server.
          </p>
        </div>
      </div>
    </div>
  )
}
