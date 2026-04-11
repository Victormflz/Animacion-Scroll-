import { useEffect, useRef } from 'react'
import styles from './Hero.module.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function Hero() {
  const sectionRef    = useRef(null)
  const videoRef      = useRef(null)
  const textRef       = useRef(null)
  const scrollHintRef = useRef(null)
  const progressRef = useRef(0)

  useEffect(() => {
    const video = videoRef.current
    const section = sectionRef.current
    if (!video || !section) return

    const adjustSectionHeight = () => {
      if (!video.duration || !isFinite(video.duration)) return
      // Cada segundo de vídeo = 80px de scroll — ajusta este valor a tu gusto
      const PX_PER_SECOND = 80
      const totalHeight = window.innerHeight + (video.duration * PX_PER_SECOND)
      section.style.height = `${totalHeight}px`
    }

    if (video.readyState >= 1 && isFinite(video.duration)) {
      adjustSectionHeight()
    } else {
      video.addEventListener('loadedmetadata', adjustSectionHeight, { once: true })
    }

    return () => video.removeEventListener('loadedmetadata', adjustSectionHeight)
  }, [])

  useEffect(() => {
    const setVH = () => {
      const vh = window.innerHeight * 0.01
      document.documentElement.style.setProperty('--vh', `${vh}px`)
    }
    const onOrientationChange = () => setTimeout(setVH, 200)

    setVH()
    window.addEventListener('resize', setVH, { passive: true })
    window.addEventListener('scroll', setVH, { passive: true })
    window.addEventListener('orientationchange', onOrientationChange, { passive: true })

    return () => {
      window.removeEventListener('resize', setVH)
      window.removeEventListener('scroll', setVH)
      window.removeEventListener('orientationchange', onOrientationChange)
    }
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const START = 0.05
    let ctx = null

    const initGSAP = () => {
      if (!video.duration || !isFinite(video.duration) || video.duration === 0) return
      if (ctx) return // evita doble inicialización

      video.currentTime = video.duration * START

      ctx = gsap.context(() => {
        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.3,
          onUpdate: (self) => {
            const mapped = START + self.progress * (1 - START)

            if (video.readyState >= 2 && isFinite(video.duration)) {
              video.currentTime = mapped * video.duration
            }

            if (textRef.current) {
              const t = Math.min(self.progress / 0.25, 1)
              const ease = t * t * (3 - 2 * t)
              textRef.current.style.opacity = 1 - ease
              textRef.current.style.transform = `translateY(${ease * -120}vh)`
            }

            if (scrollHintRef.current) {
              scrollHintRef.current.style.opacity = Math.max(0, 1 - self.progress / 0.08)
            }

            progressRef.current = mapped
          }
        })
      })

      // Refresca ScrollTrigger tras el primer paint completo
      setTimeout(() => ScrollTrigger.refresh(), 300)
    }

    if (video.readyState >= 1 && isFinite(video.duration)) {
      initGSAP()
    } else {
      video.addEventListener('loadedmetadata', initGSAP, { once: true })
      video.addEventListener('canplay', initGSAP, { once: true })
    }

    return () => {
      if (ctx) ctx.revert()
      video.removeEventListener('loadedmetadata', initGSAP)
      video.removeEventListener('canplay', initGSAP)
    }
  }, [])

  return (
    <section ref={sectionRef} className={styles.section}>
      <div
        className={styles.sticky}
        style={{ touchAction: 'pan-y' }}
      >
        <video
          ref={videoRef}
          src="/hero.mp4"
          muted
          playsInline
          webkit-playsinline="true"
          aria-hidden="true"
          preload="metadata"
          className={styles.video}
          onLoadedMetadata={() => {
            if (videoRef.current) {
              videoRef.current.currentTime = videoRef.current.duration * 0.05
            }
          }}
        />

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
