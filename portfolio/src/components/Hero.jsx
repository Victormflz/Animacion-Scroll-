import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import styles from './Hero.module.css'

gsap.registerPlugin(ScrollTrigger)

export default function Hero() {
  const sectionRef = useRef(null)
  const videoRef   = useRef(null)
  const textRef    = useRef(null)
  const [mounted, setMounted] = useState(false)

  // Revela el texto al montar
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 100)
    return () => clearTimeout(t)
  }, [])

  // Fix altura real en iOS Safari
  useEffect(() => {
    const setVH = () => {
      document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`)
    }
    setVH()
    window.addEventListener('resize', setVH, { passive: true })
    window.addEventListener('orientationchange', () => setTimeout(setVH, 150), { passive: true })
    return () => window.removeEventListener('resize', setVH)
  }, [])

  // GSAP ScrollTrigger con pin — estilo Apple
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
          end: '+=2000',
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          scrub: 0.5,
          onUpdate: (self) => {
            const START  = 0.05
            const mapped = START + self.progress * (1 - START)

            if (video.readyState >= 2 && isFinite(video.duration)) {
              video.currentTime = mapped * video.duration
            }

            if (textRef.current) {
              const t    = Math.min(self.progress / 0.25, 1)
              const ease = t * t * (3 - 2 * t)
              textRef.current.style.opacity   = 1 - ease
              textRef.current.style.transform = `translateY(${ease * -120}vh)`
            }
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

        <div className={styles.scrollHint}>
          <div className={styles.scrollLine} />
          <span className={styles.scrollLabel}>SCROLL</span>
        </div>

      </div>
    </section>
  )
}
