import { memo, useState } from 'react'
import { useInView } from '../hooks/useInView'
import styles from './Contact.module.css'

export default memo(function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [ref, inView] = useInView()

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const submit = (e) => {
    e.preventDefault()
    if (sending) return
    setSending(true)
    setSent(true)
  }

  return (
    <div className={styles.section}>
      <div className={`${styles.inner} ${inView ? styles.visible : ''}`} ref={ref}>

        <div className={styles.eyebrow}>
          <span className={styles.eyebrowLine} />
          CONTACTO
        </div>

        <h2 className={styles.title}>¿Hablamos?</h2>
        <p className={styles.subtitle}>
          Estoy buscando nuevas oportunidades. Si tienes un proyecto o una oferta, escríbeme.
        </p>

        {sent ? (
          <div className={styles.successBox}>
            <div className={styles.successIcon}>✓</div>
            <p className={styles.successText}>Mensaje enviado.<br />Te escribo pronto.</p>
          </div>
        ) : (
          <form className={styles.form} onSubmit={submit}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="contact-name">Nombre</label>
              <input
                id="contact-name"
                type="text" name="name" required
                autoComplete="name"
                className={styles.input}
                value={form.name} onChange={handle}
                placeholder="Tu nombre"
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="contact-email">Email</label>
              <input
                id="contact-email"
                type="email" name="email" required
                autoComplete="email"
                className={styles.input}
                value={form.email} onChange={handle}
                placeholder="tu@email.com"
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="contact-message">Mensaje</label>
              <textarea
                id="contact-message"
                name="message" required rows={5}
                autoComplete="off"
                className={styles.textarea}
                value={form.message} onChange={handle}
                placeholder="Cuéntame tu proyecto..."
              />
            </div>
            <button type="submit" className={styles.btn} disabled={sending}>
              {sending ? 'Enviando...' : 'Enviar mensaje'}
            </button>
          </form>
        )}

        <div className={styles.socials}>
          <a href="#" className={styles.socialLink} aria-label="GitHub">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.477 2 2 6.484 2 12.021c0 4.428 2.865 8.184 6.839 9.504.5.092.682-.217.682-.482 0-.237-.009-.868-.014-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.021C22 6.484 17.522 2 12 2z"/>
            </svg>
          </a>
          <a href="#" className={styles.socialLink} aria-label="LinkedIn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 3a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h14m-.5 15.5v-5.3a3.26 3.26 0 00-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 011.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 001.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 00-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
            </svg>
          </a>
        </div>

        <footer className={styles.footer}>
          <span>© 2025 Víctor Flórez</span>
        </footer>

      </div>
    </div>
  )
})
