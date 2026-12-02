import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, reducedMotion } from '../lib/motion'
import { store, useStore, type LightboxState } from '../lib/store'
import { lockScroll } from '../lib/scroll'
import { Arrow, Media } from './ui'

export function Lightbox() {
  const lb = useStore((s) => s.lightbox)
  if (!lb) return null
  return <LightboxView state={lb} />
}

const wrap = (v: number, n: number) => ((v % n) + n) % n

function LightboxView({ state }: { state: LightboxState }) {
  const { items } = state
  const [index, setIndex] = useState(state.index)
  const root = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const dir = useRef(0)
  const closing = useRef(false)
  const first = useRef(true)
  const prevFocus = useRef<HTMLElement | null>(document.activeElement as HTMLElement | null)
  const p = items[index]
  const ratio = p.w / p.h

  useLayoutEffect(() => {
    lockScroll(true)
    const reduce = reducedMotion()
    const tl = gsap.timeline()
    tl.fromTo(root.current, { backgroundColor: 'rgba(23,20,26,0)' }, { backgroundColor: 'rgba(23,20,26,0.985)', duration: reduce ? 0 : 0.6, ease: 'power2.out' })
    const fig = frame.current!
    if (state.from && !reduce) {
      const to = fig.getBoundingClientRect()
      const f = state.from.rect
      tl.from(
        fig,
        {
          x: f.left + f.width / 2 - (to.left + to.width / 2),
          y: f.top + f.height / 2 - (to.top + to.height / 2),
          scale: Math.min(f.width / to.width, f.height / to.height),
          rotation: state.from.rotation,
          duration: 1.05,
          ease: 'expo.out',
        },
        0,
      )
    } else {
      tl.from(fig, { opacity: 0, scale: 0.96, duration: reduce ? 0 : 0.8 }, 0)
    }
    tl.from('[data-lb-ui]', { opacity: 0, duration: reduce ? 0 : 0.6, stagger: 0.05 }, 0.3)
    closeBtn.current?.focus({ preventScroll: true })
    return () => {
      tl.kill()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useLayoutEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    gsap.fromTo(frame.current, { opacity: 0, x: dir.current * 60 }, { opacity: 1, x: 0, duration: reducedMotion() ? 0 : 0.8 })
  }, [index])

  const close = useCallback(() => {
    if (closing.current) return
    closing.current = true
    gsap.to(root.current, {
      opacity: 0,
      duration: reducedMotion() ? 0 : 0.45,
      ease: 'power2.out',
      onComplete: () => {
        if (!store.get().menuOpen) lockScroll(false)
        store.set({ lightbox: null })
        prevFocus.current?.focus({ preventScroll: true })
      },
    })
  }, [])

  const nav = useCallback(
    (d: number) => {
      if (items.length < 2) return
      dir.current = d
      setIndex((i) => wrap(i + d, items.length))
    },
    [items.length],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      else if (e.key === 'ArrowRight') nav(1)
      else if (e.key === 'ArrowLeft') nav(-1)
      else if (e.key === 'Tab') {
        const f = Array.from(root.current!.querySelectorAll<HTMLElement>('button'))
        const a = f[0]
        const b = f[f.length - 1]
        if (e.shiftKey && document.activeElement === a) {
          e.preventDefault()
          b.focus()
        } else if (!e.shiftKey && document.activeElement === b) {
          e.preventDefault()
          a.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [close, nav])

  const swipe = useRef<{ x: number; y: number } | null>(null)

  return (
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={`photo ${index + 1} of ${items.length}`}
      className="on-dark fixed inset-0 z-[75] flex select-none flex-col text-paper"
      onPointerDown={(e) => (swipe.current = { x: e.clientX, y: e.clientY })}
      onPointerUp={(e) => {
        const s = swipe.current
        swipe.current = null
        if (!s) return
        const dx = e.clientX - s.x
        const dy = e.clientY - s.y
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) nav(dx < 0 ? 1 : -1)
        else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) close()
      }}
    >
      <div className="flex items-center justify-between px-4 pt-4 md:px-8 md:pt-6" data-lb-ui>
        <p className="eyebrow tabular" aria-hidden="true">
          {String(index + 1).padStart(2, '0')} <span className="opacity-50">/ {String(items.length).padStart(2, '0')}</span>
        </p>
        <button ref={closeBtn} type="button" onClick={close} className="eyebrow flex items-center gap-2 py-2">
          band karo <span aria-hidden="true" className="text-base leading-none">×</span>
        </button>
      </div>

      <div className="relative grid min-h-0 flex-1 place-items-center px-4" onClick={(e) => e.target === e.currentTarget && close()}>
        <figure
          ref={frame}
          className="relative overflow-hidden bg-white/5"
          style={{ aspectRatio: `${p.w} / ${p.h}`, width: `min(88vw, calc(74svh * ${ratio}))` }}
        >
          <Media key={p.id} photo={p} large play sizes="(max-width: 768px) 92vw, 70vw" eager className="h-full w-full bg-cover bg-center object-cover" />
        </figure>

        {items.length > 1 && (
          <>
            <button type="button" onClick={() => nav(-1)} aria-label="pichhli photo" data-lb-ui className="absolute left-6 top-1/2 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-paper/25 transition-colors hover:border-paper md:grid">
              <Arrow dir="left" className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => nav(1)} aria-label="agli photo" data-lb-ui className="absolute right-6 top-1/2 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-paper/25 transition-colors hover:border-paper md:grid">
              <Arrow className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      <div className="flex min-h-[7.5rem] items-end justify-between gap-4 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 md:px-8 md:pb-8" data-lb-ui>
        <div aria-live="polite">
          {p.date && <p className="eyebrow text-paper/60">{p.date}</p>}
          {p.caption && <p className="mt-2 font-hand text-2xl text-[#e7b9c0] md:text-3xl">{p.caption}</p>}
        </div>
        {items.length > 1 && (
          <div className="flex gap-3 md:hidden">
            <button type="button" onClick={() => nav(-1)} aria-label="pichhli photo" className="grid h-11 w-11 place-items-center rounded-full border border-paper/25">
              <Arrow dir="left" className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => nav(1)} aria-label="agli photo" className="grid h-11 w-11 place-items-center rounded-full border border-paper/25">
              <Arrow className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
