import { Suspense } from 'react'
import { connection } from 'next/server'
import { getPublicSupabaseClient } from '@/lib/supabase/client'

async function BrandsStatus() {
  await connection()
  let message: string
  try {
    const { data, error, status } = await getPublicSupabaseClient()
      .schema('public').from('brands').select('id, name, country')
      .abortSignal(AbortSignal.timeout(10000))
    if (error) {
      message = status === 0 ? 'Supabase sunucusuna ulaşılamadı. Ağ bağlantısını kontrol edin.'
        : status === 401 || status === 403 ? 'Erişim reddedildi. Yayınlanabilir anahtarı ve okuma izinlerini kontrol edin.'
        : `Markalar okunamadı (HTTP ${status}). public.brands tablosunu ve sorgulanan sütunları kontrol edin.`
    } else {
      message = `Bağlantı başarılı. Getirilen marka sayısı: ${data.length}.`
    }
  } catch (error) {
    message = error instanceof Error && error.message.startsWith('Supabase proje')
      ? error.message : 'Supabase bağlantısı kurulamadı. Adresi, anahtarı ve ağ bağlantısını kontrol edin.'
  }
  return <p>{message}</p>
}

export function BrandsConnectionTest() {
  return <section className="wrap py-4 text-sm" aria-labelledby="brands-test-title">
    <h2 id="brands-test-title" className="mono">GEÇİCİ SUPABASE BAĞLANTI TESTİ</h2>
    <div role="status" className="mt-1"><Suspense fallback={<p>Markalar yükleniyor…</p>}><BrandsStatus /></Suspense></div>
  </section>
}
