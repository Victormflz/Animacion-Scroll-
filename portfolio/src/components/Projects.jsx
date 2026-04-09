import { memo, useRef, useState } from 'react'
import styles from './Projects.module.css'

const PROJECTS = [
  { id: 1, cat: 'Editorial', title: 'Neon Portraits', year: '2025', span: 7 },
  { id: 2, cat: 'Comercial', title: 'Product Void', year: '2025', span: 5 },
  { id: 3, cat: 'Audiovisual', title: 'Cortometraje — Signal', year: '2024', span: 5 },
  { id: 4, cat: 'Retrato', title: 'Identidad Binaria', year: '2024', span: 7 },
]

const ProjectCard = memo(function ProjectCard({ project }) {
  const [img, setImg] = useState(null)
  const inputRef = useRef(null)

  const handleImg = (e) => {
    const file = e.target.files[0]
    if (file) setImg(URL.createObjectURL(file))
  }

  return (
    <div
      className={styles.card}
      style={{ gridColumn: `span ${project.span}` }}
      onClick={() => !img && inputRef.current?.click()}
    >
      <input ref={inputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImg} />

      {img ? (
        <img src={img} alt={project.title} className={styles.cardImg}
          loading="lazy" decoding="async" fetchPriority="low" />
      ) : (
        <div className={styles.placeholder}>
          <div className={styles.placeholderNum}>{String(project.id).padStart(2, '0')}</div>
          <div className={styles.placeholderAdd}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M10 4v12M4 10h12" stroke="var(--purple)" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            <span>Añadir imagen</span>
          </div>
        </div>
      )}

      <div className={styles.overlay}>
        <span className={styles.cat}>{project.cat}</span>
        <h3 className={styles.cardTitle}>{project.title}</h3>
        <span className={styles.year}>{project.year}</span>
      </div>

      <div className={styles.corner} />
    </div>
  )
})

export default memo(function Projects() {
  return (
    <section id="proyectos" className={styles.section}>
      <div className={styles.inner}>

        <div className={styles.header}>
          <div className={styles.label}>
            <span className={styles.labelNum}>02</span>
            <span className={styles.labelText}>Proyectos seleccionados</span>
          </div>
          <h2 className={styles.title}>
            Trabajo <em className={styles.em}>selecto</em>
          </h2>
          <div className={styles.titleLine} />
        </div>

        <div className={styles.grid}>
          {PROJECTS.map(p => <ProjectCard key={p.id} project={p} />)}
        </div>

      </div>
    </section>
  )
})
