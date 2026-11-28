// Production build without Supabase config: never show a broken site or a
// dashboard. Tell the site owner what to add instead.
export function SetupScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-cream-100">
      <div className="card max-w-lg w-full p-8 sm:p-10 text-center">
        <h1 className="font-display text-3xl text-olive-700 leading-tight">
          This website isn't connected to its database yet.
        </h1>
        <p className="mt-4 text-sm text-espresso-300 leading-relaxed">
          Site owner: add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your hosting environment
          variables, then redeploy.
        </p>
      </div>
    </div>
  )
}
