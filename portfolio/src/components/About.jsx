import { memo } from 'react'
import { useInView } from '../hooks/useInView'
import styles from './About.module.css'

export default memo(function About() {
  const [ref, inView] = useInView()

  return (
    <div className={styles.section}>
      <div className={styles.inner} ref={ref}>

        <div className={`${styles.left} ${inView ? styles.visible : ''}`}>
          <div className={styles.eyebrow}>
            <span className={styles.eyebrowLine} />
            SOBRE MÍ
          </div>

          <h2 className={styles.title}>
            Construyo experiencias<br />
            digitales que <em className={styles.em}>importan</em>
          </h2>

          <p className={styles.desc}>
            Soy Víctor Flórez, desarrollador web apasionado por crear interfaces
            rápidas, accesibles y visualmente impactantes. Me mueve la intersección
            entre el código limpio y el diseño que emociona.
          </p>

          <div className={styles.stats}>
            <div className={styles.stat}>
              <span className={styles.statLabel}>Full Stack</span>
              <span className={styles.statBadge}>Frontend + Backend</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statLabel}>Disponible</span>
              <span className={styles.statBadgeGreen}>Para trabajar</span>
            </div>
          </div>
        </div>

        <div className={`${styles.right} ${inView ? styles.visible : ''}`}>
          <div className={styles.photo}>
            <span className={styles.photoPlaceholder}>FOTO</span>
          </div>
        </div>

      </div>
    </div>
  )
})
