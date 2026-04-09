import Cursor from './components/Cursor'
import Hero from './components/Hero'
import Projects from './components/Projects'
import Contact from './components/Contact'

export default function App() {
  return (
    <>
      <Cursor />
      <main>
        <Hero />
        <Projects />
        <Contact />
      </main>
    </>
  )
}
