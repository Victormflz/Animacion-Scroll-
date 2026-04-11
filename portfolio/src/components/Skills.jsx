import { memo } from 'react'
import { useInView } from '../hooks/useInView'
import styles from './Skills.module.css'

const skills = [
  { category: 'Frontend', items: ['HTML', 'CSS', 'JavaScript', 'React', 'Vue', 'Angular'] },
  { category: 'Backend', items: ['Node.js', 'Express', 'REST APIs'] },
  { category: 'Base de datos', items: ['MySQL', 'MongoDB', 'PostgreSQL'] },
  { category: 'Herramientas', items: ['Git', 'GitHub', 'Vite', 'Figma'] },
]

export default memo(function Skills() {
  const [ref, inView] = useInView()

  return (
    <div className={styles.section}>
      <div className={styles.inner}>

        <div className={styles.header}>
          <div className={styles.eyebrow}>
            <span className={styles.eyebrowLine} />
            TECNOLOGÍAS
          </div>
          <h2 className={styles.title}>Mi stack técnico</h2>
        </div>

        <div className={styles.grid} ref={ref}>
          {skills.map((skill, i) => (
            <div
              key={skill.category}
              className={`${styles.card} ${inView ? styles.visible : ''}`}
              style={{ transitionDelay: `${i * 0.1}s` }}
            >
              <span className={styles.category}>{skill.category}</span>
              <div className={styles.pills}>
                {skill.items.map(item => (
                  <span key={item} className={styles.pill}>{item}</span>
                ))}
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
})
