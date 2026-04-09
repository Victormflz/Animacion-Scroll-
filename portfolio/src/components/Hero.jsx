import { useEffect, useRef } from 'react'
import styles from './Hero.module.css'

export default function Hero() {
  const sectionRef    = useRef(null)
  const videoRef      = useRef(null)
  const textRef       = useRef(null)
  const scrollHintRef = useRef(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    let target        = 0
    let current       = 0
    let velocity      = 0
    let rafId
    let lastTimestamp = null
    let isReady       = false

    const START = 0.05 // 5% — cambia este valor para ajustar el punto de inicio

    const onLoaded = () => {
      video.play().then(() => {
        video.pause()
        video.currentTime = video.duration * START
      }).catch(() => {
        video.currentTime = video.duration * START
      })
      isReady = true
    }

    if (video.readyState >= 2) isReady = true
    else video.addEventListener('loadedmetadata', onLoaded, { once: true })

    const onScroll = () => {
      if (!sectionRef.current) return
      const rect = sectionRef.current.getBoundingClientRect()
      const START = 0.05
      const raw = Math.min(Math.max(-rect.top / (rect.height - window.innerHeight), 0), 1)
      target = START + raw * (1 - START)
    }

    const tick = (timestamp) => {
      if (!lastTimestamp) lastTimestamp = timestamp
      const rawDelta = (timestamp - lastTimestamp) / 1000
      const delta    = Math.min(rawDelta, 0.05)
      lastTimestamp  = timestamp

      const diff    = target - current
      const spring  = diff * 18
      const damping = velocity * 7

      velocity += (spring - damping) * delta
      current  += velocity * delta
      current   = Math.min(Math.max(current, 0), 1)

      if (isReady && video.readyState >= 2) {
        const newTime = current * video.duration
        if (Math.abs(newTime - video.currentTime) > 0.001) {
          video.currentTime = newTime
        }
      }

      if (textRef.current) {
        const t    = Math.min(current / 0.25, 1)
        const ease = t * t * (3 - 2 * t)
        textRef.current.style.opacity   = 1 - ease
        textRef.current.style.transform = `translateY(${ease * -120}vh)`
      }

      if (scrollHintRef.current) {
        scrollHintRef.current.style.opacity = Math.max(0, 1 - current / 0.08)
      }

      rafId = requestAnimationFrame(tick)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    rafId = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <section ref={sectionRef} style={{ height: '500vh', position: 'relative' }}>
      <div style={{
        position: 'sticky',
        top: 0,
        height: '100svh',
        width: '100%',
        overflow: 'hidden',
        background: '#07080f',
        touchAction: 'pan-y',
        transform: 'translateZ(0)',
      }}>
        <video
          ref={videoRef}
          src="/hero.mp4"
          className="hero-video"
          muted
          playsInline
          preload="metadata"
          fetchPriority="high"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center center',
            transform: 'translateZ(0)',
            willChange: 'contents',
          }}
        />

        <style>{`
          @media (min-width: 769px) {
            .hero-video {
              object-position: 30% center !important;
            }
          }
          @media (max-width: 768px) {
            .hero-video {
              object-position: 60% center !important;
            }
          }
        `}</style>

        <div
          ref={textRef}
          style={{
            position: 'absolute',
            bottom: 'clamp(32px, 7vh, 90px)',
            left: 'clamp(24px, 5vw, 90px)',
            zIndex: 10,
            willChange: 'opacity, transform',
            pointerEvents: 'none',
          }}
        >
          <h1 className={styles.name}>
            <span className={styles.nameLine} style={{ transitionDelay: '0.1s' }}>Víctor</span>
            <span className={styles.nameLine} style={{ transitionDelay: '0.25s' }}>Flórez</span>
          </h1>
          <p className={styles.eyebrow}>Diseñador Web · Creativo</p>
        </div>
      </div>
    </section>
  )
}
