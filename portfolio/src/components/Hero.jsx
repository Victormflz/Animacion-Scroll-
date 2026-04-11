import { useEffect, useRef, useState } from 'react'
import styles from './Hero.module.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function Hero() {
  const sectionRef    = useRef(null)
  const videoRef      = useRef(null)
  const textRef       = useRef(null)
  const scrollHintRef = useRef(null)
  const [, setProgress] = useState(0)

  useEffect(() => {
    const setVH = () => {
      const vh = window.innerHeight * 0.01
      document.documentElement.style.setProperty('--vh', `${vh}px`)
      // Fuerza también el alto del sticky directamente en el DOM
      const sticky = document.querySelector('[data-hero-sticky]')
      if (sticky) sticky.style.height = `${window.innerHeight}px`
    }
    setVH()
    window.addEventListener('resize', setVH, { passive: true })
    window.addEventListener('orientationchange', () => setTimeout(setVH, 100), { passive: true })
    return () => {
      window.removeEventListener('resize', setVH)
      window.removeEventListener('orientationchange', setVH)
    }
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const START = 0.05
    let scrollTriggerInstance = null

    const initGSAP = () => {
      // Protección doble — nunca inicializa si duration no es válido
      if (!video.duration || !isFinite(video.duration) || video.duration === 0) return
      if (scrollTriggerInstance) return // evita doble inicialización

      video.currentTime = video.duration * START

      scrollTriggerInstance = ScrollTrigger.create({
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

          setProgress(mapped)
        }
      })
    }

    // Espera a que el vídeo tenga metadatos válidos
    if (video.readyState >= 1 && isFinite(video.duration)) {
      initGSAP()
    } else {
      video.addEventListener('loadedmetadata', initGSAP, { once: true })
      // Fallback — si loadedmetadata ya disparó pero readyState no lo refleja
      video.addEventListener('canplay', initGSAP, { once: true })
    }

    return () => {
      if (scrollTriggerInstance) scrollTriggerInstance.kill()
      video.removeEventListener('loadedmetadata', initGSAP)
      video.removeEventListener('canplay', initGSAP)
    }
  }, [])

  return (
    <section ref={sectionRef} style={{ height: '500vh', position: 'relative' }}>
      <div data-hero-sticky style={{
        position: 'sticky',
        top: 0,
        height: '100vh',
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
          onLoadedMetadata={() => {
            if (videoRef.current) {
              videoRef.current.currentTime = videoRef.current.duration * 0.05
            }
          }}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center center',
            transform: 'translateZ(0)',
            willChange: 'contents',
            WebkitBackfaceVisibility: 'hidden',
            backfaceVisibility: 'hidden',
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
