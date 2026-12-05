import { createClient } from '@supabase/supabase-js'

const envUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

const FALLBACK_URL = 'https://misty-block-bbc9.worksystemmaha.workers.dev'
const FALLBACK_ANON_KEY = 'sb_publishable_jtGKM8GW0tyr_hmNnEBiHA_4uPPxHml'

const url = (envUrl && envUrl.trim()) || FALLBACK_URL
const key = (envKey && envKey.trim()) || FALLBACK_ANON_KEY

export const supabaseConfigured = Boolean(url && key)

export const supabase = supabaseConfigured
  ? createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null
