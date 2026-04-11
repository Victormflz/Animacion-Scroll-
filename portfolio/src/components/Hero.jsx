import { useEffect, useRef, useState } from 'react'
import styles from './Hero.module.css'

const TOTAL_FRAMES = 101
const START_FRAME  = 10  // cambia este número para ajustar el frame inicial
const FRAME_COUNT  = TOTAL_FRAMES - START_FRAME
const FRAME_PATH   = (n) => `/frames/frame${String(n + START_FRAME).padStart(4, '0')}.jpg`

export default function Hero() {
  const sectionRef   = useRef(null)
  const canvasRef    = useRef(null)
  const framesRef    = useRef([])
  const currentFrame = useRef(0)
  const targetFrame  = useRef(0)
  const rafId        = useRef(null)
  const textRef      = useRef(null)
  const touchStartY  = useRef(0)
  const progressRef  = useRef(null)
  const zoomRef      = useRef(null)
  const whiteRef     = useRef(null)

  const [mounted,  setMounted]  = useState(false)
  const [loaded,   setLoaded]   = useState(false)
  const [loadPct,  setLoadPct]  = useState(0)
  const [progress, setProgress] = useState(0)

  // Fix altura iOS Safari
  useEffect(() => {
    const setVH = () =>
      document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`)
    setVH()
    window.addEventListener('resize', setVH, { passive: true })
    window.addEventListener('orientationchange', () => setTimeout(setVH, 150), { passive: true })
    return () => window.removeEventListener('resize', setVH)
  }, [])

  // Carga de frames + altura dinámica de sección
  useEffect(() => {
    const section = sectionRef.current
    const canvas  = canvasRef.current
    if (!section || !canvas) return

    section.style.height = `${window.innerHeight + FRAME_COUNT * 5}px`

    const images = []
    let loadedCount = 0

    const onLoad = () => {
      loadedCount++
      setLoadPct(Math.round((loadedCount / FRAME_COUNT) * 100))
      if (loadedCount === FRAME_COUNT) {
        framesRef.current = images
        const ctx = canvas.getContext('2d')
        canvas.width  = images[0].naturalWidth
        canvas.height = images[0].naturalHeight
        ctx.drawImage(images[0], 0, 0)
        setLoaded(true)
        setTimeout(() => setMounted(true), 100)
      }
    }

    for (let i = 1; i <= FRAME_COUNT; i++) {
      const img = new Image()
      img.src = FRAME_PATH(i)
      img.onload = onLoad
      images.push(img)
    }
  }, [])

  // RAF loop — interpola frame actual hacia target
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    const tick = () => {
      const target  = targetFrame.current
      const current = currentFrame.current
      const diff    = target - current

      if (Math.abs(diff) > 0.1) {
        currentFrame.current += diff * 0.18
        const idx = Math.min(Math.max(Math.round(currentFrame.current), 0), FRAME_COUNT - 1)
        const frames = framesRef.current
        if (frames[idx]) ctx.drawImage(frames[idx], 0, 0)
      }

      const progress = currentFrame.current / FRAME_COUNT
      setProgress(progress)

      // Anima cada slide según su rango de scroll
      slides.forEach((slide, i) => {
        const el = document.querySelector(`[data-slide="${i}"]`)
        if (!el) return

        const { start, end } = slide
        const fadeZone = 0.08  // era 0.04 — el fade empieza más tarde

        let opacity    = 0
        let translateY = 0
        let blur       = 0
        let scale      = 1

        if (i === 0) {
          if (progress < end - fadeZone) {
            const t    = progress / (end - fadeZone)
            const ease = t * t * (3 - 2 * t)
            opacity    = progress < 0.05 ? 1 : Math.max(0, 1 - ease * 0.3)
            translateY = ease * -100
            blur       = ease * 2
          } else if (progress < end) {
            const t    = (progress - (end - fadeZone)) / fadeZone
            const ease = t * t * (3 - 2 * t)
            opacity    = 1 - ease
            translateY = -100
            blur       = ease * 12
            scale      = 1 - ease * 0.05
          } else {
            opacity = 0; translateY = -100; blur = 12
          }
        } else {
          if (progress < start) {
            opacity = 0; translateY = 40; blur = 8
          } else if (progress < start + fadeZone) {
            const t    = (progress - start) / fadeZone
            const ease = t * t * (3 - 2 * t)
            opacity    = ease
            translateY = (1 - ease) * 40
            blur       = (1 - ease) * 8
            scale      = 0.97 + ease * 0.03
          } else if (progress < end - fadeZone) {
            const t    = (progress - (start + fadeZone)) / (end - fadeZone - start - fadeZone)
            const ease = t * t * (3 - 2 * t)
            opacity    = Math.max(0, 1 - ease * 0.25)
            translateY = ease * -100
            blur       = ease * 2
          } else if (progress < end) {
            const t    = (progress - (end - fadeZone)) / fadeZone
            const ease = t * t * (3 - 2 * t)
            opacity    = 1 - ease
            translateY = -100
            blur       = ease * 12
            scale      = 1 - ease * 0.05
          } else {
            opacity = 0; translateY = -100; blur = 12
          }
        }

        el.style.opacity   = opacity
        el.style.transform = `translateY(${translateY}vh) scale(${scale})`
        el.style.filter    = `blur(${blur}px)`
      })

      if (progressRef.current) {
        progressRef.current.style.width = `${progress * 100}%`
      }

      // Zoom cinematográfico hacia la camisa al final
      if (zoomRef.current) {
        const t    = Math.max(0, Math.min((progress - 0.85) / 0.15, 1))
        const ease = t * t * (3 - 2 * t)
        const scale = 1 + ease * 6
        // Blur empieza más tarde (90%) y es más sutil (8px máx)
        const tBlur = Math.max(0, Math.min((progress - 0.90) / 0.10, 1))
        const easeBlur = tBlur * tBlur * (3 - 2 * tBlur)
        const blur  = easeBlur * 8
        zoomRef.current.style.transform       = `scale(${scale})`
        zoomRef.current.style.filter          = `blur(${blur}px)`
        zoomRef.current.style.transformOrigin = '50% 80%'
      }

      // Capa blanca final
      if (whiteRef.current) {
        const t    = Math.max(0, Math.min((progress - 0.85) / 0.15, 1))
        const ease = t * t * (3 - 2 * t)
        const whiteOpacity = Math.max(0, (ease - 0.5) / 0.5)
        whiteRef.current.style.opacity = whiteOpacity
      }

      rafId.current = requestAnimationFrame(tick)
    }

    rafId.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId.current)
  }, [])

  // Scroll → target frame
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const onScroll = () => {
      const rect     = section.getBoundingClientRect()
      const progress = Math.min(Math.max(-rect.top / (rect.height - window.innerHeight), 0), 1)
      targetFrame.current = progress * (FRAME_COUNT - 1)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Scroll controlado por velocidad — wheel + touch
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    let velocity = 0
    let rafVel

    const isInHero = () => {
      const rect = section.getBoundingClientRect()
      return rect.top <= 0 && rect.bottom >= window.innerHeight
    }

    const applyVelocity = () => {
      if (Math.abs(velocity) < 0.5) { velocity = 0; return }
      window.scrollBy({ top: velocity, behavior: 'instant' })
      velocity *= 0.80
      rafVel = requestAnimationFrame(applyVelocity)
    }

    const onWheel = (e) => {
      if (!isInHero()) return
      const p = currentFrame.current / FRAME_COUNT
      if (e.deltaY > 0 && p >= 0.99) return
      if (e.deltaY < 0 && p <= 0.01) return
      e.preventDefault()
      cancelAnimationFrame(rafVel)
      velocity += e.deltaY * 0.9
      velocity  = Math.max(Math.min(velocity, 120), -120)
      rafVel = requestAnimationFrame(applyVelocity)
    }

    const onTouchStart = (e) => {
      touchStartY.current = e.touches[0].clientY
      cancelAnimationFrame(rafVel)
      velocity = 0
    }

    const onTouchMove = (e) => {
      if (!isInHero()) return
      const p     = currentFrame.current / FRAME_COUNT
      const delta = touchStartY.current - e.touches[0].clientY
      if (delta > 0 && p >= 0.99) return
      if (delta < 0 && p <= 0.01) return
      e.preventDefault()
      velocity = Math.max(Math.min(delta * 0.4, 60), -60)
      window.scrollBy({ top: velocity, behavior: 'instant' })
      touchStartY.current = e.touches[0].clientY
    }

    const onTouchEnd = () => { rafVel = requestAnimationFrame(applyVelocity) }

    window.addEventListener('wheel',      onWheel,      { passive: false })
    window.addEventListener('touchstart', onTouchStart, { passive: true  })
    window.addEventListener('touchmove',  onTouchMove,  { passive: false })
    window.addEventListener('touchend',   onTouchEnd,   { passive: true  })

    return () => {
      cancelAnimationFrame(rafVel)
      window.removeEventListener('wheel',      onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove',  onTouchMove)
      window.removeEventListener('touchend',   onTouchEnd)
    }
  }, [])

  const slides = [
    {
      lines:    ['Víctor', 'Flórez'],
      subtitle: 'Desarrollador Web',
      start:    0,
      end:      0.28,
    },
    {
      lines:    ['Construyo', 'interfaces'],
      subtitle: 'Que los usuarios no olvidan',
      start:    0.32,
      end:      0.60,
    },
    {
      lines:    ['Listo para', 'tu equipo'],
      subtitle: 'Disponible para trabajar',
      start:    0.64,
      end:      0.92,
    },
  ]

  return (
    <section ref={sectionRef} className={styles.section}>
      <div className={styles.sticky}>

        {!loaded && (
          <div className={styles.loader}>
            <div className={styles.loaderBar}>
              <div className={styles.loaderFill} style={{ width: `${loadPct}%` }} />
            </div>
            <span className={styles.loaderText}>{loadPct}%</span>
          </div>
        )}

        {/* Contenedor del zoom — canvas dentro para que el zoom lo afecte */}
        <div
          className={styles.zoomContainer}
          ref={zoomRef}
        >
          <canvas
            ref={canvasRef}
            className={`${styles.canvas} ${loaded ? styles.canvasVisible : ''}`}
          />
        </div>

        <div className={styles.vignette} />
        <div className={styles.vignetteBottom} />

        {slides.map((slide, i) => (
          <div
            key={i}
            className={styles.heroText}
            data-slide={i}
            style={{ willChange: 'opacity, transform, filter' }}
          >
            <h1 className={styles.name}>
              {slide.lines.map((line, j) => (
                <span
                  key={j}
                  className={`${styles.nameLine} ${mounted ? styles.nameLineVisible : ''}`}
                  style={{ transitionDelay: `${0.1 + j * 0.15}s` }}
                >
                  {line}
                </span>
              ))}
            </h1>
            <p
              className={`${styles.eyebrow} ${mounted ? styles.eyebrowVisible : ''}`}
              style={{ transitionDelay: `${0.1 + slide.lines.length * 0.15}s` }}
            >
              {slide.subtitle}
            </p>
          </div>
        ))}

        {/* Scroll indicator */}
        <div className={`${styles.scrollIndicator} ${progress > 0.05 ? styles.scrollIndicatorHidden : ''}`}>
          <svg width="24" height="14" viewBox="0 0 24 14" fill="none">
            <path d="M2 2L12 12L22 2" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>

        {/* Barra de progreso */}
        <div className={styles.progressBar}>
          <div ref={progressRef} className={styles.progressFill} />
        </div>

        {/* Capa blanca final */}
        <div ref={whiteRef} className={styles.whiteLayer} />

      </div>
    </section>
  )
}
