import { memo, useEffect, useState } from 'react'
import styles from './Navbar.module.css'

export default memo(function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 100)
    let lastScrollY = window.scrollY
    let ticking = false
    let hideTimeout = null

    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const currentScrollY = window.scrollY
          const heroSection    = document.getElementById('hero')
          const heroBottom     = heroSection
            ? heroSection.offsetTop + heroSection.offsetHeight
            : 0

          // Dentro del Hero — siempre invisible, instantáneo
          if (currentScrollY < heroBottom * 0.88) {
            clearTimeout(hideTimeout)
            setVisible(false)
            setScrolled(false)
            lastScrollY = currentScrollY
            ticking = false
            return
          }

          const scrollingUp   = currentScrollY < lastScrollY
          const delta         = Math.abs(currentScrollY - lastScrollY)

          // Ignora micro-movimientos menores de 8px
          if (delta < 8) {
            ticking = false
            return
          }

          if (scrollingUp) {
            // Aparece inmediatamente al subir
            clearTimeout(hideTimeout)
            setVisible(true)
            setScrolled(true)
          } else {
            // Al bajar espera 200ms antes de ocultarse — evita parpadeos
            clearTimeout(hideTimeout)
            hideTimeout = setTimeout(() => {
              setVisible(false)
            }, 200)
          }

          lastScrollY = currentScrollY
          ticking = false
        })
        ticking = true
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      clearTimeout(hideTimeout)
      clearTimeout(t)
    }
  }, [])

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    setMenuOpen(false)
  }

  const links = [
    { label: 'Qué hago', id: 'about' },
    { label: 'Proyectos', id: 'projects' },
    { label: 'Cómo trabajo', id: 'skills' },
  ]

  return (
    <nav
      role="navigation"
      aria-label="Navegación principal"
      className={`${styles.nav} ${scrolled ? styles.scrolled : ''} ${mounted ? styles.mounted : ''} ${visible ? styles.visible : styles.hidden}`}
    >

      {/* LEFT — Avatar + Nombre */}
      <div className={styles.left}>
        <div className={styles.avatar}>V</div>
        <div className={styles.nameBlock}>
          <span className={styles.firstName}>Víctor</span>
          <span className={styles.lastName}>Flórez</span>
        </div>
      </div>

      {/* CENTER — Links escritorio */}
      <ul className={styles.links}>
        {links.map(l => (
          <li key={l.id}>
            <button className={styles.link} onClick={() => scrollTo(l.id)}>
              {l.label}
            </button>
          </li>
        ))}
      </ul>

      {/* RIGHT — Email CTA */}
      <div className={styles.right}>
        <a
          href="mailto:victorproyectxs@gmail.com"
          className={styles.cta}
        >
          <span className={styles.ctaDot} />
          Hablemos por Email
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
          </svg>
        </a>

        {/* Hamburguesa móvil */}
        <button
          className={`${styles.burger} ${menuOpen ? styles.burgerOpen : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menú"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
        >
          <span /><span /><span />
        </button>
      </div>

      {/* MENÚ MÓVIL fullscreen */}
      <div id="mobile-menu" className={`${styles.mobileMenu} ${menuOpen ? styles.mobileMenuOpen : ''}`}>
        {links.map(l => (
          <button key={l.id} className={styles.mobileLink} onClick={() => scrollTo(l.id)}>
            {l.label}
          </button>
        ))}
        <a href="mailto:victorproyectxs@gmail.com" className={styles.mobileCta}>
          Hablemos por Email
        </a>
      </div>

    </nav>
  )
})
