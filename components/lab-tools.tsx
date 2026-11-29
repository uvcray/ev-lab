
'use client'

import { useState } from 'react'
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
  Activity,
  Sparkles
} from 'lucide-react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'

const cars = [
  {
    name: 'Aero GT',
    type: 'SPORT SEDAN',
    range: 510,
    charge: 24,
    use: 16,
    price: 2400000
  },
  {
    name: 'Terra X',
    type: 'ELEKTRİKLİ SUV',
    range: 450,
    charge: 20,
    use: 19,
    price: 1950000
  }
]

const metrics = [
  { key: 'range', title: 'Menzil', unit: 'km', best: 0 },
  { key: 'charge', title: 'Şarj süresi', unit: 'dk', best: 1 },
  { key: 'use', title: 'Tüketim', unit: 'kWh/100 km', best: 0 }
] as const

function Label({ n, text }: { n: string; text: string }) {
  return (
    <div className="sectionLabel">
      <b>{n}</b>
      <span>/</span>
      {text}
    </div>
  )
}

export function Compare() {
  const [m, setM] = useState(0)
  const reduceMotion = useReducedMotion()

  const metric = metrics[m]
  const diff = Math.abs(cars[0][metric.key] - cars[1][metric.key])
  const winner = metric.best

  return (
    <section className="wrap section" id="karsilastir">
      <Label n="01" text="KARŞILAŞTIRMA LABI" />

      <div className="headingRow">
        <div>
          <h2>
            Yan yana. <em>Tüm farklarıyla.</em>
          </h2>
          <p>
            İki farklı karakter, aynı ölçütler. Farkları tek bakışta incele.
          </p>
        </div>

        <span className="sample">
          <i /> ÖRNEK VERİ
        </span>
      </div>

      <motion.div
        className="vehicles"
        initial={reduceMotion ? false : { opacity: 0, y: 35 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.8 }}
      >
        {cars.map((car, i) => (
          <motion.article
            key={car.name}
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
              <h3>{car.name}</h3>
            </div>

            <div
              className="carPhoto"
              role="img"
              aria-label={`${car.type} temsili görseli`}
            />

            <div className="carStat">
              <div>
                <small>{metric.title} · temsili</small>

                <AnimatePresence mode="wait">
                  <motion.strong
                    key={`${car.name}-${metric.key}`}
                    initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? undefined : { opacity: 0, y: -14 }}
                    transition={{ duration: 0.25 }}
                  >
                    {car[metric.key]}
                    <small>{metric.unit}</small>
                  </motion.strong>
                </AnimatePresence>
              </div>

              {i === winner && (
                <motion.span
                  className="advantage"
                  key={metric.key}
                  initial={reduceMotion ? false : { opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.35 }}
                >
                  <Trophy size={13} />
                  {diff} {metric.unit}
                  {m === 0
                    ? ' daha uzun'
                    : m === 1
                      ? ' daha kısa'
                      : ' daha az'}
                </motion.span>
              )}
            </div>

            <div className="metricTrack">
              <motion.div
                className="metricFill"
                initial={false}
                animate={{
                  width: `${(car[metric.key] / Math.max(...cars.map(c => c[metric.key])) ) * 100}%`
                }}
                transition={{
                  duration: reduceMotion ? 0 : 0.8,
                  ease: 'easeOut'
                }}
              />
            </div>
          </motion.article>
        ))}

        <motion.span
          className="versus"
          animate={
            reduceMotion
              ? undefined
              : { scale: [1, 1.08, 1], opacity: [0.7, 1, 0.7] }
          }
          transition={{ duration: 3, repeat: Infinity }}
        >
          VS
        </motion.span>
      </motion.div>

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

      <AnimatePresence mode="wait">
        <motion.div
          className="metricInsight"
          key={metric.key}
          initial={reduceMotion ? false : { opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
        >
          <div className="insightIcon">
            <Sparkles size={19} />
          </div>

          <div>
            <span className="mono">LABORATUVAR SONUCU</span>
            <strong>{cars[winner].name}</strong>
            <p>
              {metric.title} ölçütünde {diff} {metric.unit}{' '}
              {m === 0
                ? 'daha uzun menzil sunuyor.'
                : m === 1
                  ? 'daha kısa şarj süresine sahip.'
                  : 'daha az enerji tüketiyor.'}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>

      <p className="note">
        <Info size={13} />
        Modeller ve tüm değerler temsilidir; doğrulanmış araç özellikleri değildir.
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
      'Aero GT · 510 km. Örnek ikilide tek şarjla daha uzun mesafe.'
  },
  {
    title: 'En hızlı şarj',
    icon: Zap,
    detail:
      'Terra X · 20 dk. Temsili %10–80 şarj süresinde 4 dakika fark.'
  },
  {
    title: 'En verimli araçlar',
    icon: BatteryCharging,
    detail:
      'Aero GT · 16 kWh/100 km. Aynı mesafede daha az enerji tüketimi.'
  },
  {
    title: 'Fiyat / menzil karşılaştırması',
    icon: ArrowLeftRight,
    detail:
      'Temsili fiyatlarla Terra X: 1.950.000 ₺ / 450 km ≈ 4.333 ₺/km; Aero GT: 2.400.000 ₺ / 510 km ≈ 4.706 ₺/km.'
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

      <p>Önceliğini seç, temsili araçları yakından tanı.</p>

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
                DOSYA 0{i + 1} / ÖRNEK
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
