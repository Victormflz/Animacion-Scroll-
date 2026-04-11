import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import styles from './Hero.module.css'

gsap.registerPlugin(ScrollTrigger)

export default function Hero() {
  const sectionRef  = useRef(null)
  const videoRef    = useRef(null)
  const textRef     = useRef(null)
  const targetRef   = useRef(0)
  const touchStartY = useRef(0)
  const [progress, setProgress] = useState(0)
  const [mounted, setMounted]   = useState(false)

  // Reveal de texto al montar
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 100)
    return () => clearTimeout(t)
  }, [])

  // Altura dinámica de la sección según duración del vídeo
  useEffect(() => {
    const video   = videoRef.current
    const section = sectionRef.current
    if (!video || !section) return

    const setHeight = () => {
      if (!isFinite(video.duration) || video.duration === 0) return
      section.style.height = `${window.innerHeight + video.duration * 100}px`
    }

    if (video.readyState >= 1 && isFinite(video.duration)) setHeight()
    else video.addEventListener('loadedmetadata', setHeight, { once: true })

    return () => video.removeEventListener('loadedmetadata', setHeight)
  }, [])

  // GSAP ScrollTrigger — scrubbing del vídeo
  useEffect(() => {
    const video   = videoRef.current
    const section = sectionRef.current
    if (!video || !section) return

    let ctx

    const init = () => {
      if (!isFinite(video.duration) || video.duration === 0) return
      video.currentTime = video.duration * 0.05

      ctx = gsap.context(() => {
        ScrollTrigger.create({
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.3,
          onUpdate: (self) => {
            const START  = 0.05
            const mapped = START + self.progress * (1 - START)
            targetRef.current = self.progress

            if (video.readyState >= 2 && isFinite(video.duration)) {
              video.currentTime = mapped * video.duration
            }

            if (textRef.current) {
              const t    = Math.min(self.progress / 0.25, 1)
              const ease = t * t * (3 - 2 * t)
              textRef.current.style.opacity   = 1 - ease
              textRef.current.style.transform = `translateY(${ease * -120}vh)`
            }

            setProgress(mapped)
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

  // Scroll controlado por velocidad — wheel + touch
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    let velocity = 0
    let rafId

    const isInHero = () => {
      const rect = section.getBoundingClientRect()
      return rect.top <= 0 && rect.bottom >= window.innerHeight
    }

    const applyVelocity = () => {
      if (Math.abs(velocity) < 0.5) { velocity = 0; return }
      window.scrollBy({ top: velocity, behavior: 'instant' })
      velocity *= 0.85
      rafId = requestAnimationFrame(applyVelocity)
    }

    const onWheel = (e) => {
      if (!isInHero()) return
      const p = targetRef.current
      if (e.deltaY > 0 && p >= 0.99) return
      if (e.deltaY < 0 && p <= 0.01) return
      e.preventDefault()
      cancelAnimationFrame(rafId)
      velocity += e.deltaY * 0.6
      velocity = Math.max(Math.min(velocity, 80), -80)
      rafId = requestAnimationFrame(applyVelocity)
    }

    const onTouchStart = (e) => {
      touchStartY.current = e.touches[0].clientY
      cancelAnimationFrame(rafId)
      velocity = 0
    }

    const onTouchMove = (e) => {
      if (!isInHero()) return
      const p     = targetRef.current
      const delta = touchStartY.current - e.touches[0].clientY
      if (delta > 0 && p >= 0.99) return
      if (delta < 0 && p <= 0.01) return
      e.preventDefault()
      velocity = Math.max(Math.min(delta * 0.4, 60), -60)
      window.scrollBy({ top: velocity, behavior: 'instant' })
      touchStartY.current = e.touches[0].clientY
    }

    const onTouchEnd = () => { rafId = requestAnimationFrame(applyVelocity) }

    window.addEventListener('wheel',      onWheel,      { passive: false })
    window.addEventListener('touchstart', onTouchStart, { passive: true  })
    window.addEventListener('touchmove',  onTouchMove,  { passive: false })
    window.addEventListener('touchend',   onTouchEnd,   { passive: true  })

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('wheel',      onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove',  onTouchMove)
      window.removeEventListener('touchend',   onTouchEnd)
    }
  }, [])

  // Fix altura real en iOS Safari
  useEffect(() => {
    const setVH = () => {
      document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`)
    }
    setVH()
    window.addEventListener('resize',            setVH, { passive: true })
    window.addEventListener('orientationchange', () => setTimeout(setVH, 150), { passive: true })
    return () => window.removeEventListener('resize', setVH)
  }, [])

  return (
    <section ref={sectionRef} className={styles.section}>
      <div className={styles.sticky}>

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

        {/* Vignette */}
        <div className={styles.vignette} />
        <div className={styles.vignetteBottom} />

        {/* Texto */}
        <div ref={textRef} className={styles.heroText}>
          <h1 className={styles.name}>
            <span className={`${styles.nameLine} ${mounted ? styles.nameLineVisible : ''}`}
              style={{ animationDelay: '0.1s' }}>Víctor</span>
            <span className={`${styles.nameLine} ${mounted ? styles.nameLineVisible : ''}`}
              style={{ animationDelay: '0.25s' }}>Flórez</span>
          </h1>
          <p className={`${styles.eyebrow} ${mounted ? styles.eyebrowVisible : ''}`}>
            Diseñador Web · Creativo
          </p>
        </div>

        {/* Scroll hint */}
        <div className={`${styles.scrollHint} ${progress > 0.04 ? styles.scrollHintHidden : ''}`}>
          <div className={styles.scrollLine} />
          <span className={styles.scrollLabel}>SCROLL</span>
        </div>

        {/* Barra de progreso */}
        <div className={styles.progressBar}>
          <div className={styles.progressFill} style={{ width: `${progress * 100}%` }} />
        </div>

      </div>
    </section>
  )
}
