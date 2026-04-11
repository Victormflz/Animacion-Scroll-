import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import styles from './Hero.module.css'

gsap.registerPlugin(ScrollTrigger)

export default function Hero() {
  const sectionRef = useRef(null)
  const videoRef   = useRef(null)
  const textRef    = useRef(null)   // Fase 1: nombre
  const phase2Ref  = useRef(null)   // Fase 2: propuesta de valor
  const phase3Ref  = useRef(null)   // Fase 3: target
  const phase4Ref  = useRef(null)   // Fase 4: CTA
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 100)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    const setVH = () => {
      document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`)
    }
    setVH()
    window.addEventListener('resize', setVH, { passive: true })
    window.addEventListener('orientationchange', () => setTimeout(setVH, 150), { passive: true })
    return () => window.removeEventListener('resize', setVH)
  }, [])

  useEffect(() => {
    const video   = videoRef.current
    const section = sectionRef.current
    if (!video || !section) return

    let ctx

    const ease = t => t * t * (3 - 2 * t)

    // Devuelve { opacity, y } para un elemento que entra y sale
    const phaseFade = (p, inStart, inEnd, outStart, outEnd) => {
      if (p <= inStart) return { opacity: 0, y: 40 }
      if (p <= inEnd) {
        const t = ease((p - inStart) / (inEnd - inStart))
        return { opacity: t, y: 40 * (1 - t) }
      }
      if (p <= outStart) return { opacity: 1, y: 0 }
      if (p <= outEnd) {
        const t = ease((p - outStart) / (outEnd - outStart))
        return { opacity: 1 - t, y: -40 * t }
      }
      return { opacity: 0, y: -40 }
    }

    const applyPhase = (ref, state) => {
      if (!ref.current) return
      ref.current.style.opacity = state.opacity
      ref.current.style.transform = `translateY(${state.y}px)`
    }

    const init = () => {
      if (!isFinite(video.duration) || video.duration === 0) return
      video.currentTime = video.duration * 0.05

      ctx = gsap.context(() => {
        ScrollTrigger.create({
          trigger: section,
          start: 'top top',
          end: '+=2000',
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          scrub: 0.5,
          onUpdate: (self) => {
            const p = self.progress
            const mapped = 0.05 + p * 0.95

            if (video.readyState >= 2 && isFinite(video.duration)) {
              video.currentTime = mapped * video.duration
            }

            // Fase 1 — Nombre: visible hasta 0.15, sale 0.15→0.26
            if (textRef.current) {
              const exitT  = Math.max(0, Math.min((p - 0.15) / 0.11, 1))
              const exitEase = ease(exitT)
              textRef.current.style.opacity   = 1 - exitEase
              textRef.current.style.transform = `translateY(${exitEase * -60}px)`
            }

            // Fase 2 — "Construyo experiencias digitales en grande."
            applyPhase(phase2Ref, phaseFade(p, 0.26, 0.34, 0.47, 0.55))

            // Fase 3 — "Para startups con ambición."
            applyPhase(phase3Ref, phaseFade(p, 0.55, 0.63, 0.74, 0.81))

            // Fase 4 — "Hablemos."
            applyPhase(phase4Ref, phaseFade(p, 0.81, 0.89, 0.97, 1.00))
          }
        })
        setTimeout(() => ScrollTrigger.refresh(), 300)
      })
    }

    if (video.readyState >= 1 && isFinite(video.duration)) init()
    else video.addEventListener('loadedmetadata', init, { once: true })

    return () => {
      ctx?.revert()
      video.removeEventListener('loadedmetadata', init)
    }
  }, [])

  return (
    <section ref={sectionRef} className={styles.section}>
      <div className={styles.frame}>

        <video
          ref={videoRef}
          src="/hero.mp4"
          muted
          playsInline
          preload="metadata"
          className={styles.video}
          onLoadedMetadata={() => {
            if (videoRef.current) {
              videoRef.current.currentTime = videoRef.current.duration * 0.05
            }
          }}
        />

        <div className={styles.vignette} />
        <div className={styles.vignetteBottom} />

        {/* Fase 1 — Nombre */}
        <div ref={textRef} className={styles.heroText}>
          <h1 className={styles.name}>
            <span
              className={`${styles.nameLine} ${mounted ? styles.nameLineVisible : ''}`}
              style={{ transitionDelay: '0.1s' }}
            >Víctor</span>
            <span
              className={`${styles.nameLine} ${mounted ? styles.nameLineVisible : ''}`}
              style={{ transitionDelay: '0.25s' }}
            >Flórez</span>
          </h1>
          <p className={`${styles.eyebrow} ${mounted ? styles.eyebrowVisible : ''}`}>
            Diseñador Web · Creativo
          </p>
        </div>

        {/* Fase 2 — Propuesta de valor */}
        <div className={styles.phaseWrapper}>
          <div ref={phase2Ref} className={styles.phaseText}>
            <span className={styles.phaseLabel}>Diseño & Desarrollo</span>
            <h2 className={styles.phaseBig}>Construyo experiencias<br />digitales en grande.</h2>
            <p className={styles.phaseSub}>Webs que retienen,<br />convierten y escalan.</p>
          </div>
        </div>

        {/* Fase 3 — Target */}
        <div className={styles.phaseWrapper}>
          <div ref={phase3Ref} className={styles.phaseText}>
            <h2 className={styles.phaseBig}>Para startups<br />con ambición.</h2>
            <p className={styles.phaseSub}>Sin plantillas.<br />Sin límites creativos.</p>
          </div>
        </div>

        {/* Fase 4 — CTA */}
        <div className={styles.phaseWrapper}>
          <div ref={phase4Ref} className={styles.phaseText}>
            <h2 className={styles.phaseBig}>Hablemos.</h2>
            <p className={styles.phaseSub}>Tu próxima web<br />empieza aquí.</p>
          </div>
        </div>

        {/* Scroll hint */}
        <div className={styles.scrollHint}>
          <div className={styles.scrollLine} />
          <span className={styles.scrollLabel}>SCROLL</span>
        </div>

      </div>
    </section>
  )
}
