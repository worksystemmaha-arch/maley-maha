import { createClient } from '@supabase/supabase-js'

const envUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

// ضعي رابط ومفتاح مشروع Supabase هنا كاحتياط إذا لم يمررهما GitHub Actions
const FALLBACK_URL = 'https://YOUR-PROJECT-REF.supabase.co'
const FALLBACK_ANON_KEY = 'YOUR-SUPABASE-ANON-KEY'

const url = (envUrl && envUrl.trim()) || FALLBACK_URL
const key = (envKey && envKey.trim()) || FALLBACK_ANON_KEY

export const supabaseConfigured = Boolean(
  url &&
  key &&
  !url.includes('YOUR-PROJECT-REF') &&
  !key.includes('YOUR-SUPABASE-ANON-KEY')
)

export const supabase = supabaseConfigured
  ? createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null
