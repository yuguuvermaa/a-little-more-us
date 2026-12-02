import { useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP, reducedMotion } from '../lib/motion'
import { store } from '../lib/store'
import { lockScroll } from '../lib/scroll'
import { Clock, preloadImages } from './ui'
import { introFan } from '../data/photos'
import { loader } from '../content'

/*
  The opening: a quiet clock. The hands wind forward to 01:20 while the first photos load,
  then the clock opens up into the page.
*/
export function Loader() {
  const root = useRef<HTMLDivElement>(null)
  const tl = useRef<gsap.core.Timeline | null>(null)
  const [gone, setGone] = useState(false)

  useGSAP(
    () => {
      lockScroll(true)
      const reduce = reducedMotion()
      const el = root.current!
      const clock = el.querySelector('svg')!
      const hour = clock.querySelector('[data-hand=hour]')
      const minute = clock.querySelector('[data-hand=minute]')
      const digits = el.querySelector<HTMLElement>('[data-digits]')!
      const t = { m: 0 }
      const paint = () => {
        gsap.set(minute, { rotation: t.m * 6, svgOrigin: '50 50' })
        gsap.set(hour, { rotation: t.m * 0.5, svgOrigin: '50 50' })
        const hh = Math.floor(t.m / 60)
        const mm = Math.floor(t.m % 60)
        digits.textContent = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`
      }
      paint()

      const intro = gsap.timeline()
      intro
        .from(clock, { scale: 0.7, opacity: 0, rotation: -40, duration: 1.3 })
        .from('[data-fade]', { opacity: 0, y: 10, stagger: 0.12, duration: 0.9 }, '<0.25')
        .to(t, { m: 80, duration: reduce ? 0.2 : 2.5, ease: 'power3.inOut', onUpdate: paint }, '<0.1')
      tl.current = intro

      const ready = Promise.all([
        document.fonts?.ready ?? Promise.resolve(),
        preloadImages(introFan.map((p) => p.src)),
        intro.then(),
      ])
      const cap = new Promise((r) => setTimeout(r, 7000))

      Promise.race([ready, cap]).then(() => {
        const out = gsap.timeline({
          onComplete: () => {
            lockScroll(false)
            ScrollTrigger.refresh()
            setGone(true)
          },
        })
        out
          .to('[data-fade]', { opacity: 0, y: -10, duration: 0.5, ease: 'power2.in', stagger: 0.05 })
          .to(clock, { scale: reduce ? 1 : 2.6, opacity: 0, duration: 1.1, ease: 'expo.in' }, '<0.15')
          .add(() => store.set({ loaded: true }), '-=0.45')
          .to(el, { opacity: 0, duration: 0.9, ease: 'power2.out' }, '-=0.35')
      })
    },
    { scope: root },
  )

  if (gone) return null
  return (
    <div
      ref={root}
      className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-paper text-ink"
      role="status"
      aria-label="loading"
      onClick={() => tl.current?.timeScale(4)}
    >
      <Clock className="h-28 w-28 md:h-36 md:w-36" />
      <p data-fade data-digits className="tabular mt-8 font-sans text-[0.8rem] tracking-[0.3em] text-ink-2">
        00:00
      </p>
      <p data-fade className="mt-3 font-hand text-lg text-muted">
        {loader.note}
      </p>
    </div>
  )
}
