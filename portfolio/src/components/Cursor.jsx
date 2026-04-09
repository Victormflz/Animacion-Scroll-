import { useEffect, useRef } from 'react'

export default function Cursor() {
  const dotRef = useRef(null)
  const ringRef = useRef(null)
  const pos = useRef({ x: 0, y: 0 })
  const ring = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const move = (e) => { pos.current = { x: e.clientX, y: e.clientY } }
    window.addEventListener('mousemove', move)

    let raf
    const animate = () => {
      ring.current.x += (pos.current.x - ring.current.x) * 0.1
      ring.current.y += (pos.current.y - ring.current.y) * 0.1
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${pos.current.x}px, ${pos.current.y}px)`
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate(${ring.current.x}px, ${ring.current.y}px)`
      }
      raf = requestAnimationFrame(animate)
    }
    animate()
    return () => { window.removeEventListener('mousemove', move); cancelAnimationFrame(raf) }
  }, [])

  return (
    <>
      <div ref={dotRef} style={{
        position: 'fixed', top: -4, left: -4,
        width: 8, height: 8, borderRadius: '50%',
        background: 'var(--cyan)', pointerEvents: 'none', zIndex: 9999,
        boxShadow: '0 0 12px var(--cyan)',
      }} />
      <div ref={ringRef} style={{
        position: 'fixed', top: -20, left: -20,
        width: 40, height: 40, borderRadius: '50%',
        border: '1px solid rgba(168,85,247,0.5)',
        pointerEvents: 'none', zIndex: 9998,
        transition: 'width 0.3s, height 0.3s',
      }} />
    </>
  )
}
