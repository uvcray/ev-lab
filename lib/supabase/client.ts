import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let client: SupabaseClient | undefined

export function getPublicSupabaseClient() {
  if (client) return client
  const configuredUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
  if (!configuredUrl || !key) {
    throw new Error('Supabase proje adresi veya yayınlanabilir anahtar tanımlanmamış.')
  }
  const url = /^[a-z0-9]{20}$/.test(configuredUrl)
    ? `https://${configuredUrl}.supabase.co`
    : configuredUrl
  if (!URL.canParse(url) || new URL(url).protocol !== 'https:') {
    throw new Error('Supabase proje adresi geçersiz; HTTPS adresini kontrol edin.')
  }
  client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }) },
  })
  return client
}
