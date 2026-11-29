
'use client'

import { useRef } from 'react'
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Gauge,
  ScanLine,
  Zap,
} from 'lucide-react'

import { Compare, Simulator, Discovery } from '@/components/lab-tools'
import { Header, Brand } from '@/components/lab-header'

export default function Home() {
  const heroRef = useRef<HTMLElement>(null)
  const reducedMotion = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })

  const imageY = useTransform(
    scrollYProgress,
    [0, 1],
    reducedMotion ? [0, 0] : [0, 100]
  )

  const imageScale = useTransform(
    scrollYProgress,
    [0, 1],
    reducedMotion ? [1, 1] : [1, 1.12]
  )

  return (
    <>
      <Header />

      <main>
        <section
          className="hero"
          id="baslangic"
          ref={heroRef}
        >
          <motion.div
            className="heroVisual"
            style={{
              y: imageY,
              scale: imageScale,
              position: 'absolute',
              inset: 0,
              overflow: 'hidden',
            }}
          >
            <picture
              style={{
                position: 'absolute',
                inset: 0,
                display: 'block',
                width: '100%',
                height: '100%',
              }}
            >
              <source
                media="(max-width: 650px)"
                srcSet="/images/ev-lab-hero-mobile.webp"
              />

              <img
                className="heroPhoto"
                src="/images/ev-lab-hero-desktop.webp"
                alt="Gerçek gövdesi dijital elektrik devrelerine dönüşen elektrikli otomobil"
                fetchPriority="high"
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center',
                }}
              />
            </picture>
          </motion.div>

          <div className="shade" />

          <div className="wrap heroInner">
            <motion.div
              className="heroCopy"
              initial={
                reducedMotion
                  ? false
                  : { opacity: 0, y: 35 }
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 1,
                ease: [0.22, 1, 0.36, 1],
                delay: 0.2,
              }}
            >
              <motion.div
                className="kicker"
                initial={
                  reducedMotion
                    ? false
                    : { opacity: 0, x: -20 }
                }
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.35 }}
              >
                <i />
                ELEKTRİKLİ MOBİLİTE LABORATUVARI
              </motion.div>

              <h1>
                Elektriğin
                <br />
                <motion.em
                  initial={
                    reducedMotion
                      ? false
                      : { opacity: 0, y: 25 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1, delay: 0.55 }}
                >
                  anatomisi.
                </motion.em>
              </h1>

              <motion.p
                initial={
                  reducedMotion
                    ? false
                    : { opacity: 0, y: 15 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.7 }}
              >
                Elektrikli araçları verilerle keşfet. Modelleri
                karşılaştır,
                <br className="wide" /> menzilini simüle et ve
                farkı gör.
              </motion.p>

              <motion.div
                className="actions"
                initial={
                  reducedMotion
                    ? false
                    : { opacity: 0, y: 20 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.9 }}
              >
                <motion.a
                  className="cta"
                  href="#karsilastir"
                  whileHover={
                    reducedMotion
                      ? undefined
                      : { y: -4, scale: 1.03 }
                  }
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.2 }}
                >
                  Araçları karşılaştır
                  <ArrowUpRight size={17} />
                </motion.a>

                <motion.a
                  className="cta outline"
                  href="#simulator"
                  whileHover={
                    reducedMotion
                      ? undefined
                      : { y: -4, scale: 1.03 }
                  }
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.2 }}
                >
                  <Gauge size={17} />
                  Menzil simülatörü
                </motion.a>
              </motion.div>
            </motion.div>

            <motion.div
              className="heroFoot"
              initial={
                reducedMotion
                  ? false
                  : { opacity: 0 }
              }
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 1.2 }}
            >
              <motion.a
                href="#karsilastir"
                animate={
                  reducedMotion
                    ? undefined
                    : { y: [0, 5, 0] }
                }
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                <ArrowDown size={13} />
                AŞAĞI KAYDIR
              </motion.a>

              <span>
                <ScanLine size={14} />
                EV-LAB STÜDYO &nbsp; / &nbsp; FIG. 01
              </span>
            </motion.div>
          </div>
        </section>

        <div className="indexStrip">
          <div className="wrap stripInner">
            <span>
              <Zap size={14} />
              LAB DİZİNİ
            </span>

            <a href="#karsilastir">
              <b>01</b> Karşılaştırma
            </a>

            <a href="#simulator">
              <b>02</b> Menzil simülatörü
            </a>

            <a href="#kesfet">
              <b>03</b> Keşif
            </a>

            <i />
          </div>
        </div>

        <Compare />
        <Simulator />
        <Discovery />
      </main>

      <footer>
        <div className="wrap footerInner">
          <Brand />
          <small>Elektrikli mobilite laboratuvarı</small>
          <a href="#baslangic">
            Başa dön <ArrowRight size={15} />
          </a>
        </div>
      </footer>
    </>
  )
}
