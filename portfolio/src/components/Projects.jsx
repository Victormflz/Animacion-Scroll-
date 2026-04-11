import { memo } from 'react'
import { useInView } from '../hooks/useInView'
import styles from './Projects.module.css'

const projects = [
  {
    number: '01',
    title: 'Portfolio Personal',
    description: 'Este mismo portfolio. React 19 + Vite, scroll-scrubbing de vídeo con física de spring, CSS Modules y animaciones a 60fps sin librerías externas.',
    tags: ['React', 'Vite', 'CSS Modules', 'RAF'],
    link: '#',
  },
  {
    number: '02',
    title: 'Dashboard Analytics',
    description: 'Panel de control con visualización de datos en tiempo real, autenticación JWT y API REST con Node.js y Express.',
    tags: ['React', 'Node.js', 'Express', 'MongoDB'],
    link: '#',
  },
  {
    number: '03',
    title: 'E-commerce Full Stack',
    description: 'Tienda online completa con carrito, pasarela de pago, panel de administración y base de datos relacional.',
    tags: ['Vue', 'Node.js', 'PostgreSQL', 'REST API'],
    link: '#',
  },
]

function ProjectCard({ project, inView, index }) {
  return (
    <a
      href={project.link}
      className={`${styles.card} ${inView ? styles.visible : ''}`}
      style={{ transitionDelay: `${index * 0.12}s` }}
    >
      <span className={styles.number}>{project.number}</span>

      <div className={styles.content}>
        <h3 className={styles.cardTitle}>{project.title}</h3>
        <p className={styles.cardDesc}>{project.description}</p>
        <div className={styles.tags}>
          {project.tags.map(tag => (
            <span key={tag} className={styles.tag}>{tag}</span>
          ))}
        </div>
      </div>

      <span className={styles.arrow}>→</span>
    </a>
  )
}

export default memo(function Projects() {
  const [ref, inView] = useInView()

  return (
    <div className={styles.section}>
      <div className={styles.inner}>

        <div className={styles.header}>
          <div className={styles.eyebrow}>
            <span className={styles.eyebrowLine} />
            PROYECTOS
          </div>
          <h2 className={styles.title}>Lo que he construido</h2>
          <p className={styles.subtitle}>Proyectos conceptuales que demuestran mi stack completo</p>
        </div>

        <div className={styles.list} ref={ref}>
          {projects.map((project, i) => (
            <ProjectCard key={project.number} project={project} inView={inView} index={i} />
          ))}
        </div>

      </div>
    </div>
  )
})
