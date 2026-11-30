
'use client'

import { useEffect, useState } from 'react'
import {
  ArrowUpRight,
  BatteryCharging,
  Gauge,
  Route,
  SlidersHorizontal,
  Zap,
  ArrowLeftRight,
  ChevronDown,
  Info,
  Trophy,
  Sparkles
} from 'lucide-react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { getPublicSupabaseClient } from '../lib/supabase/client'

type Vehicle = {
  id: string
  name: string
  brand: string
  type: string
  year: number | null
  version: string

  // Boyutlar
  length: number | null
  width: number | null
  height: number | null
  wheelbase: number | null
  boot: number | null

  // Batarya ve menzil
  battery: number | null
  range: number | null

  // Performans
  power: number | null
  torque: number | null
  acceleration: number | null
  topSpeed: number | null

  // Şarj ve çekiş
  acCharge: number | null
  dcCharge: number | null
  drivetrain: string | null

  // Mevcut karşılaştırma alanları
  charge: number | null
}

type MetricKey = 'range' | 'charge' | 'power'

const metrics: {
  key: MetricKey
  title: string
  unit: string
}[] = [
  { key: 'range', title: 'WLTP menzili', unit: 'km' },
  { key: 'charge', title: 'DC şarj gücü', unit: 'kW' },
  { key: 'power', title: 'Motor gücü', unit: 'kW' }
]

function Label({ n, text }: { n: string; text: string }) {
  return (
    <div className="sectionLabel">
      <b>{n}</b>
      <span>/</span>
      {text}
    </div>
  )
}

function useVehicles() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadVehicles() {
      try {
        setLoading(true)
        setError('')

        const supabase = getPublicSupabaseClient()

        const { data, error: queryError } = await supabase
          .from('vehicles')
          .select(`
            id,
            model_name,
            model_year,
            body_type,
            brands(name),
            vehicle_specs(
              version_name,
              range_wltp_km,
              power_kw,
              dc_charge_kw
            )
          `)
          .order('model_year', { ascending: false })

        if (queryError) throw queryError

        const formatted: Vehicle[] = (data || []).map((item: any) => {
          const brandData = Array.isArray(item.brands)
            ? item.brands[0]
            : item.brands

          const specs = Array.isArray(item.vehicle_specs)
            ? item.vehicle_specs[0]
            : item.vehicle_specs

          return {
            id: item.id,
            name: item.model_name || 'İsimsiz model',
            brand: brandData?.name || 'Bilinmeyen marka',
            type: item.body_type || 'ELEKTRİKLİ ARAÇ',
            year: item.model_year || null,
            version: specs?.version_name || '',
            range: specs?.range_wltp_km ?? null,
            charge: specs?.dc_charge_kw ?? null,
            power: specs?.power_kw ?? null
          }
        })

        if (active) setVehicles(formatted)
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Araç verileri yüklenirken bir hata oluştu.'
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadVehicles()

    return () => {
      active = false
    }
  }, [])

  return { vehicles, loading, error }
}

export function Compare() {
  const { vehicles, loading, error } = useVehicles()
  const [selectedA, setSelectedA] = useState('')
  const [selectedB, setSelectedB] = useState('')
  const [m, setM] = useState(0)
  const reduceMotion = useReducedMotion()

  const carA =
    vehicles.find(car => car.id === selectedA) || vehicles[0]

  const carB =
    vehicles.find(car => car.id === selectedB) ||
    vehicles.find(car => car.id !== carA?.id) ||
    vehicles[0]

  const cars = [carA, carB].filter(Boolean) as Vehicle[]
  const metric = metrics[m]

  const valueA = carA ? carA[metric.key] : null
  const valueB = carB ? carB[metric.key] : null

  const hasBothValues =
    valueA !== null &&
    valueA !== undefined &&
    valueB !== null &&
    valueB !== undefined

  const winnerIndex =
    hasBothValues && valueB > valueA ? 1 : 0

  const diff = hasBothValues
    ? Math.abs(valueA - valueB)
    : 0

  const maxValue = Math.max(
    valueA || 0,
    valueB || 0,
    1
  )

  return (
    <section className="wrap section" id="karsilastir">
      <Label n="01" text="KARŞILAŞTIRMA LABI" />

      <div className="headingRow">
        <div>
          <h2>
            Yan yana. <em>Tüm farklarıyla.</em>
          </h2>
          <p>
            Gerçek araç verilerini karşılaştır. Farkları tek bakışta incele.
          </p>
        </div>

        <span className="sample">
          <i /> SUPABASE VERİSİ
        </span>
      </div>

      {loading && (
        <motion.div
          className="metricInsight"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="insightIcon">
            <BatteryCharging size={19} />
          </div>
          <div>
            <span className="mono">EV-LAB VERİ MERKEZİ</span>
            <strong>Araçlar yükleniyor...</strong>
            <p>Supabase veritabanına bağlanılıyor.</p>
          </div>
        </motion.div>
      )}

      {!loading && error && (
        <div className="metricInsight">
          <div className="insightIcon">
            <Info size={19} />
          </div>
          <div>
            <span className="mono">BAĞLANTI HATASI</span>
            <strong>Veriler yüklenemedi</strong>
            <p>{error}</p>
          </div>
        </div>
      )}

      {!loading && !error && vehicles.length === 0 && (
        <div className="metricInsight">
          <div className="insightIcon">
            <Info size={19} />
          </div>
          <div>
            <span className="mono">VERİ MERKEZİ</span>
            <strong>Henüz araç bulunamadı</strong>
            <p>Supabase vehicles tablosunda araç kaydı bulunmuyor.</p>
          </div>
        </div>
      )}

      {!loading && !error && vehicles.length > 0 && (
        <>
          <motion.div
            className="vehicles"
            initial={reduceMotion ? false : { opacity: 0, y: 35 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.8 }}
          >
            {cars.map((car, i) => {
              const value = car[metric.key]
              const selectedValue = i === 0 ? selectedA : selectedB

              return (
                <motion.article
                  key={`${car.id}-${i}`}
                  className={`vehicle v${i}`}
                  initial={reduceMotion ? false : { opacity: 0, y: 35 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  whileHover={reduceMotion ? undefined : { y: -8 }}
                  transition={{ duration: 0.5, delay: i * 0.12 }}
                >
                  <div className="vehicleHead">
                    <span className="mono">
                      ARAÇ {i ? 'B' : 'A'} <span>/</span> {car.type}
                    </span>

                    <h3>{car.brand}</h3>
                    <h3>{car.name}</h3>

                    <select
                      aria-label={`Araç ${i ? 'B' : 'A'} seçimi`}
                      value={selectedValue || car.id}
                      onChange={e =>
                        i === 0
                          ? setSelectedA(e.target.value)
                          : setSelectedB(e.target.value)
                      }
                      style={{
                        width: '100%',
                        marginTop: '12px',
                        padding: '11px',
                        color: 'inherit',
                        background: '#171918',
                        border: '1px solid #454945',
                        borderRadius: '6px',
                        font: 'inherit'
                      }}
                    >
                      {vehicles.map(option => (
                        <option
                          key={option.id}
                          value={option.id}
                          disabled={
                            vehicles.length > 1 &&
                            option.id ===
                              (i === 0
                                ? carB?.id
                                : carA?.id)
                          }
                        >
                          {option.brand} {option.name}
                          {option.year ? ` (${option.year})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div
                    className="carPhoto"
                    role="img"
                    aria-label={`${car.brand} ${car.name} araç görseli`}
                  />

                  <div className="carStat">
                    <div>
                      <small>{metric.title}</small>

                      <AnimatePresence mode="wait">
                        <motion.strong
                          key={`${car.id}-${metric.key}-${value}`}
                          initial={
                            reduceMotion
                              ? false
                              : { opacity: 0, y: 14 }
                          }
                          animate={{ opacity: 1, y: 0 }}
                          exit={
                            reduceMotion
                              ? undefined
                              : { opacity: 0, y: -14 }
                          }
                          transition={{ duration: 0.25 }}
                        >
                          {value ?? 'Veri yok'}
                          {value !== null && (
                            <small>{metric.unit}</small>
                          )}
                        </motion.strong>
                      </AnimatePresence>
                    </div>

                    {hasBothValues &&
                      diff > 0 &&
                      i === winnerIndex && (
                        <motion.span
                          className="advantage"
                          key={`${metric.key}-${diff}`}
                          initial={
                            reduceMotion
                              ? false
                              : { opacity: 0, scale: 0.8 }
                          }
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.35 }}
                        >
                          <Trophy size={13} />
                          {diff} {metric.unit} daha yüksek
                        </motion.span>
                      )}
                  </div>

                  <div className="metricTrack">
                    <motion.div
                      className="metricFill"
                      initial={false}
                      animate={{
                        width: `${((value || 0) / maxValue) * 100}%`
                      }}
                      transition={{
                        duration: reduceMotion ? 0 : 0.8,
                        ease: 'easeOut'
                      }}
                    />
                  </div>

                  {car.version && (
                    <p className="note">
                      Versiyon: {car.version}
                    </p>
                  )}
                </motion.article>
              )
            })}

            {cars.length === 2 && (
              <motion.span
                className="versus"
                animate={
                  reduceMotion
                    ? undefined
                    : {
                        scale: [1, 1.08, 1],
                        opacity: [0.7, 1, 0.7]
                      }
                }
                transition={{ duration: 3, repeat: Infinity }}
              >
                VS
              </motion.span>
            )}
          </motion.div>

          {vehicles.length > 1 && (
            <div className="metricBar">
              <span>
                <SlidersHorizontal size={15} />
                Ölçüt seç
              </span>

              <div className="choices">
                {metrics.map((v, i) => (
                  <button
                    key={v.key}
                    aria-pressed={m === i}
                    onClick={() => setM(i)}
                  >
                    {v.title}
                  </button>
                ))}
              </div>
            </div>
          )}

          {vehicles.length > 1 && (
            <AnimatePresence mode="wait">
              <motion.div
                className="metricInsight"
                key={`${metric.key}-${carA?.id}-${carB?.id}`}
                initial={
                  reduceMotion ? false : { opacity: 0, y: 15 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={
                  reduceMotion
                    ? undefined
                    : { opacity: 0, y: -10 }
                }
                transition={{ duration: 0.3 }}
              >
                <div className="insightIcon">
                  <Sparkles size={19} />
                </div>

                <div>
                  <span className="mono">LABORATUVAR SONUCU</span>
                  {hasBothValues ? (
                    <>
                      <strong>
                        {diff === 0
                          ? 'Eşit performans'
                          : `${cars[winnerIndex].brand} ${cars[winnerIndex].name}`}
                      </strong>
                      <p>
                        {diff === 0
                          ? `${metric.title} değerleri eşit.`
                          : `${metric.title} ölçütünde ${diff} ${metric.unit} daha yüksek değere sahip.`}
                      </p>
                    </>
                  ) : (
                    <>
                      <strong>Yetersiz teknik veri</strong>
                      <p>
                        Bu ölçüt için iki aracın da teknik verisi bulunmuyor.
                      </p>
                    </>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </>
      )}

      <p className="note">
        <Info size={13} />
        Veriler Supabase araç kayıtlarından alınır. Eksik teknik özellikler
        ayrıca belirtilir.
      </p>
    </section>
  )
}

const modes = [
  ['Ekonomi', 0.9],
  ['Normal', 1],
  ['Spor', 1.15]
] as const

function estimate(t: number, s: number, mode: number) {
  const consumption =
    (11 + 0.0007 * s * s + 0.12 * Math.abs(20 - t)) *
    modes[mode][1]

  return Math.round(7200 / consumption)
}

export function Simulator() {
  const [t, setT] = useState(20)
  const [s, setS] = useState(90)
  const [mode, setMode] = useState(1)
  const reduceMotion = useReducedMotion()

  const result = estimate(t, s, mode)

  return (
    <section className="wrap section" id="simulator">
      <Label n="02" text="MENZİL SİMÜLATÖRÜ" />

      <h2>
        Koşulları değiştir. <em>Menzilini gör.</em>
      </h2>

      <p>
        Sıcaklık, hız ve sürüş tarzının etkisini örnek bir araçta dene.
      </p>

      <div className="simPanel">
        <div className="controls">
          <label>
            Dış sıcaklık
            <b>{t} °C</b>
            <input
              type="range"
              min={-15}
              max={40}
              value={t}
              onChange={e => setT(+e.target.value)}
            />
          </label>

          <label>
            Ortalama hız
            <b>{s} km/sa</b>
            <input
              type="range"
              min={30}
              max={150}
              value={s}
              onChange={e => setS(+e.target.value)}
            />
          </label>

          <span>Sürüş modu</span>

          <div className="choices">
            {modes.map(([name], i) => (
              <button
                key={name}
                aria-pressed={mode === i}
                onClick={() => setMode(i)}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        <div className="result">
          <Gauge />
          <span className="mono">TAHMİNİ MENZİL</span>

          <AnimatePresence mode="wait">
            <motion.output
              key={result}
              initial={
                reduceMotion ? false : { opacity: 0, y: 15 }
              }
              animate={{ opacity: 1, y: 0 }}
              exit={
                reduceMotion
                  ? undefined
                  : { opacity: 0, y: -15 }
              }
              transition={{ duration: 0.3 }}
              aria-live="polite"
            >
              {result} <small>km</small>
            </motion.output>
          </AnimatePresence>

          <p>
            72 kWh kullanılabilir batarya kapasitesiyle hesaplanan temsili tahmin.
          </p>
        </div>
      </div>
    </section>
  )
}

const topics = [
  {
    title: 'En uzun menzil',
    icon: Route,
    detail:
      'WLTP menzil değeri, elektrikli araçların tek şarjla kat edebildiği mesafeyi karşılaştırmak için kullanılır.'
  },
  {
    title: 'En hızlı şarj',
    icon: Zap,
    detail:
      'DC şarj gücü, aracın uyumlu hızlı şarj istasyonlarında ulaşabildiği maksimum güç değerini gösterir.'
  },
  {
    title: 'Motor performansı',
    icon: BatteryCharging,
    detail:
      'Motor gücü kW cinsinden ifade edilir. Araçların performans karakterini karşılaştırırken kullanılabilir.'
  },
  {
    title: 'Teknik özellikler',
    icon: ArrowLeftRight,
    detail:
      'Batarya kapasitesi, tork, azami hız ve çekiş sistemi gibi teknik özellikler araç seçiminde önemlidir.'
  }
]

export function Discovery() {
  const reduceMotion = useReducedMotion()

  return (
    <section className="wrap section" id="kesfet">
      <Label n="03" text="KEŞİF REHBERİ" />

      <h2>
        Elektrikli dünyayı <em>keşfet.</em>
      </h2>

      <p>
        Elektrikli araç teknolojilerini ve teknik özellikleri yakından tanı.
      </p>

      <motion.div
        className="discovery"
        initial={reduceMotion ? false : { opacity: 0, y: 25 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.7, staggerChildren: 0.12 }}
      >
        {topics.map(({ title, icon: Icon, detail }, i) => (
          <motion.details
            key={title}
            initial={
              reduceMotion ? false : { opacity: 0, y: 20 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            whileHover={reduceMotion ? undefined : { y: -5 }}
            transition={{ duration: 0.4 }}
          >
            <summary>
              <span className="topicTop">
                <Icon size={23} />
                <ArrowUpRight size={18} />
              </span>

              <small className="mono">
                DOSYA 0{i + 1} / EV-LAB
              </small>

              <strong>{title}</strong>
              <ChevronDown size={15} />
            </summary>

            <p>{detail}</p>
          </motion.details>
        ))}
      </motion.div>
    </section>
  )
}
