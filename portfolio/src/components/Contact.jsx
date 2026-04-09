import { memo, useState } from 'react'
import styles from './Contact.module.css'

export default memo(function Contact() {
  const [sent, setSent] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', message: '' })

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    setSent(true)
  }

  return (
    <section id="contacto" className={styles.section}>

      <div className={styles.bgGlow} />

      <div className={styles.inner}>
        <div className={styles.left}>
          <div className={styles.label}>
            <span className={styles.labelNum}>03</span>
            <span className={styles.labelText}>Contacto</span>
          </div>
          <h2 className={styles.title}>
            Hablemos<br />
            <em className={styles.em}>de tu proyecto</em>
          </h2>
          <p className={styles.desc}>
            Disponible para proyectos editoriales,<br />
            campañas y colaboraciones creativas.
          </p>

          <div className={styles.info}>
            <a href="mailto:hola@tunombre.com" className={styles.email}>
              hola@tunombre.com
            </a>
            <div className={styles.socials}>
              {['Instagram', 'Behance', 'LinkedIn'].map(s => (
                <a key={s} href="#" className={styles.social}>{s}</a>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.right}>
          {sent ? (
            <div className={styles.successBox}>
              <div className={styles.successIcon}>✓</div>
              <p className={styles.successText}>Mensaje enviado.<br />Te escribo pronto.</p>
            </div>
          ) : (
            <form className={styles.form} onSubmit={submit}>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Nombre</label>
                <input
                  type="text" name="name" required
                  className={styles.input}
                  value={form.name} onChange={handle}
                  placeholder="Tu nombre"
                />
              </div>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Email</label>
                <input
                  type="email" name="email" required
                  className={styles.input}
                  value={form.email} onChange={handle}
                  placeholder="tu@email.com"
                />
              </div>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Mensaje</label>
                <textarea
                  name="message" required rows={5}
                  className={styles.textarea}
                  value={form.message} onChange={handle}
                  placeholder="Cuéntame tu proyecto..."
                />
              </div>
              <button type="submit" className={styles.btn}>
                Enviar mensaje
                <span className={styles.btnArrow}>→</span>
              </button>
            </form>
          )}
        </div>
      </div>

      <footer className={styles.footer}>
        <span>© 2026 Tu Nombre — Todos los derechos reservados</span>
        <span>Madrid, España</span>
      </footer>
    </section>
  )
})
