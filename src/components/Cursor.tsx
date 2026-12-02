import { useEffect, useRef, useState } from 'react'
import { gsap, reducedMotion } from '../lib/motion'
import { store } from '../lib/store'

/* desktop only: a small burgundy disc that appears over photos and draggable things, with a word in it */
export function Cursor() {
  const [enabled] = useState(
    () => window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reducedMotion(),
  )
  const el = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState('')

  useEffect(() => {
    if (!enabled || !el.current) return
    const node = el.current
    gsap.set(node, { scale: 0, xPercent: -50, yPercent: -50 })
    const xTo = gsap.quickTo(node, 'x', { duration: 0.45, ease: 'power3' })
    const yTo = gsap.quickTo(node, 'y', { duration: 0.45, ease: 'power3' })
    let current = ''
    const move = (e: PointerEvent) => {
      xTo(e.clientX)
      yTo(e.clientY)
    }
    const over = (e: PointerEvent) => {
      const t = (e.target as Element | null)?.closest?.('[data-cursor]')
      const l = t?.getAttribute('data-cursor') ?? ''
      if (l === current) return
      current = l
      if (l) setLabel(l)
      gsap.to(node, { scale: l ? 1 : 0, duration: l ? 0.55 : 0.35, ease: l ? 'expo.out' : 'power2.in' })
    }
    // hide it whenever an overlay opens over whatever it was hovering
    const unsub = store.subscribe(() => {
      const s = store.get()
      if ((s.lightbox || s.menuOpen) && current) {
        current = ''
        gsap.to(node, { scale: 0, duration: 0.3, ease: 'power2.in' })
      }
    })
    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerover', over, { passive: true })
    return () => {
      unsub()
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerover', over)
    }
  }, [enabled])

  if (!enabled) return null
  return (
    <div
      ref={el}
      aria-hidden="true"
      className="eyebrow pointer-events-none fixed left-0 top-0 z-[85] grid h-[76px] w-[76px] place-items-center rounded-full bg-burgundy !tracking-[0.12em] text-paper"
    >
      {label}
    </div>
  )
}
