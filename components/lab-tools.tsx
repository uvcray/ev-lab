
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
  Sparkles,
  Ruler,
  CarFront,
  Settings2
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
  length: number | null
  width: number | null
  height: number | null
  wheelbase: number | null
  boot: number | null
  battery: number | null
  range: number | null
  power: number | null
  torque: number | null
  acceleration: number | null
  topSpeed: number | null
  acCharge: number | null
  dcCharge: number | null
  drivetrain: string | null
}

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
            length_mm,
            width_mm,
            height_mm,
            wheelbase_mm,
            boot_capacity_l,
            brands(name),
            vehicle_specs(
              version_name,
              battery_capacity_kwh,
              range_wltp_km,
              power_kw,
              torque_nm,
              top_speed_kmh,
              acceleration_0_100,
              ac_charge_kw,
              dc_charge_kw,
              drivetrain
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
            id: String(item.id),
            name: item.model_name || 'İsimsiz model',
            brand: brandData?.name || 'Bilinmeyen marka',
            type: item.body_type || 'ELEKTRİKLİ ARAÇ',
            year: item.model_year || null,
            version: specs?.version_name || '',

            length: item.length_mm ?? null,
            width: item.width_mm ?? null,
            height: item.height_mm ?? null,
            wheelbase: item.wheelbase_mm ?? null,
            boot: item.boot_capacity_l ?? null,

            battery: specs?.battery_capacity_kwh ?? null,
            range: specs?.range_wltp_km ?? null,
            power: specs?.power_kw ?? null,
            torque: specs?.torque_nm ?? null,
            acceleration: specs?.acceleration_0_100 ?? null,
            topSpeed: specs?.top_speed_kmh ?? null,
            acCharge: specs?.ac_charge_kw ?? null,
            dcCharge: specs?.dc_charge_kw ?? null,
            drivetrain: specs?.drivetrain ?? null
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

type SpecRow = {
  label: string
  key: keyof Vehicle
  unit: string
  higherIsBetter?: boolean
}

const dimensionRows: SpecRow[] = [
  { label: 'Uzunluk', key: 'length', unit: 'mm' },
  { label: 'Genişlik', key: 'width', unit: 'mm' },
  { label: 'Yükseklik', key: 'height', unit: 'mm' },
  { label: 'Aks mesafesi', key: 'wheelbase', unit: 'mm' },
  { label: 'Bagaj hacmi', key: 'boot', unit: 'L' }
]

const performanceRows: SpecRow[] = [
  { label: 'Motor gücü', key: 'power', unit: 'kW', higherIsBetter: true },
  { label: 'Tork', key: 'torque', unit: 'Nm', higherIsBetter: true },
  { label: '0-100 km/sa', key: 'acceleration', unit: 'sn' },
  { label: 'Azami hız', key: 'topSpeed', unit: 'km/sa', higherIsBetter: true },
  { label: 'Çekiş sistemi', key: 'drivetrain', unit: '' }
]

const batteryRows: SpecRow[] = [
  { label: 'Batarya kapasitesi', key: 'battery', unit: 'kWh', higherIsBetter: true },
  { label: 'WLTP menzili', key: 'range', unit: 'km', higherIsBetter: true },
  { label: 'AC şarj gücü', key: 'acCharge', unit: 'kW', higherIsBetter: true },
  { label: 'DC şarj gücü', key: 'dcCharge', unit: 'kW', higherIsBetter: true }
]

function formatValue(value: unknown, unit: string) {
  if (value === null || value === undefined || value === '') {
    return 'Veri yok'
  }

  if (typeof value === 'number') {
    return `${Number.isInteger(value) ? value : value.toFixed(1)}${unit ? ` ${unit}` : ''}`
  }

  return String(value)
}

function SpecTable({
  title,
  subtitle,
  icon: Icon,
  rows,
  carA,
  carB
}: {
  title: string
  subtitle: string
  icon: typeof Ruler
  rows: SpecRow[]
  carA: Vehicle
  carB: Vehicle
}) {
  return (
    <div className="specPanel">
      <div className="specPanelHead">
        <div className="specPanelIcon">
          <Icon size={19} />
        </div>
        <div>
          <span className="mono">TEKNİK VERİ / KARŞILAŞTIRMA</span>
          <h3>{title}</h3>
          <p>{subtitle}</p>
        </div>
      </div>

      <div className="specTable">
        <div className="specTableHead">
          <span>ÖZELLİK</span>
          <span>{carA.brand} {carA.name}</span>
          <span>{carB.brand} {carB.name}</span>
        </div>

        {rows.map(row => {
          const valueA = carA[row.key]
          const valueB = carB[row.key]
          const bothNumbers =
            typeof valueA === 'number' &&
            typeof valueB === 'number'

          let winner: 'A' | 'B' | null = null

          if (bothNumbers && valueA !== valueB) {
            if (row.label === '0-100 km/sa') {
              winner = valueA < valueB ? 'A' : 'B'
            } else {
              winner = valueA > valueB ? 'A' : 'B'
            }
          }

          return (
            <div className="specTableRow" key={row.key}>
              <span className="specLabel">{row.label}</span>
              <span className={winner === 'A' ? 'specValue winner' : 'specValue'}>
                {formatValue(valueA, row.unit)}
                {winner === 'A' && <Trophy size={12} />}
              </span>
              <span className={winner === 'B' ? 'specValue winner' : 'specValue'}>
                {formatValue(valueB, row.unit)}
                {winner === 'B' && <Trophy size={12} />}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function Compare() {
  const { vehicles, loading, error } = useVehicles()
  const [selectedA, setSelectedA] = useState('')
  const [selectedB, setSelectedB] = useState('')
  const reduceMotion = useReducedMotion()

  const carA =
    vehicles.find(car => car.id === selectedA) || vehicles[0]

  const carB =
    vehicles.find(car => car.id === selectedB) ||
    vehicles.find(car => car.id !== carA?.id) ||
    vehicles[0]

  return (
    <section className="wrap section" id="karsilastir">
      <Label n="01" text="KARŞILAŞTIRMA LABI" />

      <div className="headingRow">
        <div>
          <h2>
            Yan yana. <em>Tüm farklarıyla.</em>
          </h2>
          <p>
            Araçların boyutlarını, performansını ve teknik altyapısını karşılaştır.
          </p>
        </div>

        <span className="sample">
          <i /> SUPABASE VERİSİ
        </span>
      </div>

      {loading && (
        <div className="metricInsight">
          <div className="insightIcon">
            <BatteryCharging size={19} />
          </div>
          <div>
            <span className="mono">EV-LAB VERİ MERKEZİ</span>
            <strong>Araçlar yükleniyor...</strong>
            <p>Supabase veritabanına bağlanılıyor.</p>
          </div>
        </div>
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

      {!loading && !error && carA && carB && (
        <>
          <motion.div
            className="vehicles"
            initial={reduceMotion ? false : { opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6 }}
          >
            {[carA, carB].map((car, i) => (
              <motion.article
                key={`${car.id}-${i}`}
                className={`vehicle v${i}`}
                whileHover={reduceMotion ? undefined : { y: -5 }}
                transition={{ duration: 0.3 }}
              >
                <div className="vehicleHead">
                  <span className="mono">
                    ARAÇ {i === 0 ? 'A' : 'B'} <span>/</span> {car.type}
                  </span>

                  <h3>{car.brand}</h3>
                  <h3>{car.name}</h3>

                  <select
                    aria-label={`Araç ${i === 0 ? 'A' : 'B'} seçimi`}
                    value={car.id}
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
                          option.id === (i === 0 ? carB.id : carA.id)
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
                    <small>WLTP menzili</small>
                    <strong>
                      {formatValue(car.range, 'km')}
                    </strong>
                  </div>
                  <div>
                    <small>Batarya</small>
                    <strong>
                      {formatValue(car.battery, 'kWh')}
                    </strong>
                  </div>
                </div>

                <div className="metricTrack">
                  <div
                    className="metricFill"
                    style={{
                      width: `${
                        car.range && Math.max(carA.range || 0, carB.range || 0)
                          ? (car.range / Math.max(carA.range || 1, carB.range || 1)) * 100
                          : 0
                      }%`
                    }}
                  />
                </div>

                {car.version && (
                  <p className="note">Versiyon: {car.version}</p>
                )}
              </motion.article>
            ))}

            <span className="versus">VS</span>
          </motion.div>

          <div className="specIntro">
            <span className="mono">EV-LAB / ENGINEERING DATA</span>
            <h3>Teknik <em>karşılaştırma</em></h3>
            <p>
              Ölçülerden performansa kadar iki aracın teknik verilerini incele.
            </p>
          </div>

          <div className="specGrid">
            <SpecTable
              title="Boyutlar ve ölçüler"
              subtitle="Araç gövdesi ve kullanım alanı"
              icon={Ruler}
              rows={dimensionRows}
              carA={carA}
              carB={carB}
            />

            <SpecTable
              title="Performans ve sürüş"
              subtitle="Motor, hızlanma ve çekiş sistemi"
              icon={Gauge}
              rows={performanceRows}
              carA={carA}
              carB={carB}
            />

            <SpecTable
              title="Batarya ve şarj"
              subtitle="Enerji kapasitesi ve şarj altyapısı"
              icon={Zap}
              rows={batteryRows}
              carA={carA}
              carB={carB}
            />
          </div>
        </>
      )}

      <p className="note">
        <Info size={13} />
        Veriler Supabase araç kayıtlarından alınır. Eksik teknik özellikler ayrıca belirtilir.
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
              initial={reduceMotion ? false : { opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -15 }}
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
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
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
