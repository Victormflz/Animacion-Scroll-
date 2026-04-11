import { useEffect, useRef, useState } from 'react'
import styles from './Hero.module.css'

const FRAME_COUNT = 101
const FRAME_PATH  = (n) => `/frames/frame${String(n).padStart(4, '0')}.jpg`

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

  const [mounted,  setMounted]  = useState(false)
  const [loaded,   setLoaded]   = useState(false)
  const [loadPct,  setLoadPct]  = useState(0)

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

    section.style.height = `${window.innerHeight + FRAME_COUNT * 8}px`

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
        currentFrame.current += diff * 0.12
        const idx = Math.min(Math.max(Math.round(currentFrame.current), 0), FRAME_COUNT - 1)
        const frames = framesRef.current
        if (frames[idx]) ctx.drawImage(frames[idx], 0, 0)
      }

      const progress = currentFrame.current / FRAME_COUNT

      if (textRef.current) {
        const t    = Math.min(progress / 0.25, 1)
        const ease = t * t * (3 - 2 * t)
        textRef.current.style.opacity   = 1 - ease
        textRef.current.style.transform = `translateY(${ease * -120}vh)`
      }

      if (progressRef.current) {
        progressRef.current.style.width = `${progress * 100}%`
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
      velocity *= 0.85
      rafVel = requestAnimationFrame(applyVelocity)
    }

    const onWheel = (e) => {
      if (!isInHero()) return
      const p = currentFrame.current / FRAME_COUNT
      if (e.deltaY > 0 && p >= 0.99) return
      if (e.deltaY < 0 && p <= 0.01) return
      e.preventDefault()
      cancelAnimationFrame(rafVel)
      velocity += e.deltaY * 0.6
      velocity  = Math.max(Math.min(velocity, 80), -80)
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

        <canvas
          ref={canvasRef}
          className={`${styles.canvas} ${loaded ? styles.canvasVisible : ''}`}
        />

        <div className={styles.vignette} />
        <div className={styles.vignetteBottom} />

        <div ref={textRef} className={styles.heroText}>
          <h1 className={styles.name}>
            <span className={`${styles.nameLine} ${mounted ? styles.nameLineVisible : ''}`}
              style={{ transitionDelay: '0.1s' }}>Víctor</span>
            <span className={`${styles.nameLine} ${mounted ? styles.nameLineVisible : ''}`}
              style={{ transitionDelay: '0.25s' }}>Flórez</span>
          </h1>
          <p className={`${styles.eyebrow} ${mounted ? styles.eyebrowVisible : ''}`}>
            Diseñador Web · Creativo
          </p>
        </div>

        <div className={styles.scrollHint}>
          <div className={styles.scrollLine} />
          <span className={styles.scrollLabel}>SCROLL</span>
        </div>

        <div className={styles.progressBar}>
          <div ref={progressRef} className={styles.progressFill} />
        </div>

      </div>
    </section>
  )
}
