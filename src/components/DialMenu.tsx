import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, reducedMotion } from '../lib/motion'
import { store, useStore } from '../lib/store'
import { goTo } from '../lib/nav'
import { lockScroll } from '../lib/scroll'
import { sections } from '../data/sections'
import { Arrow, Media } from './ui'

/*
  The dial. Every part of the site sits on a tilted clock face.
  The short hand points at where she is, the long hand at where she's looking.
  Turn it (wheel, swipe, arrow keys) and tap a stop to go there.
*/

const N = sections.length
const STEP = 360 / N
const TICKS_PER_STOP = 5
const wrap = (v: number, n: number) => ((v % n) + n) % n
const slotOf = (i: number, rot: number) => {
  let s = wrap(i - rot, N)
  if (s > N / 2) s -= N
  return s
}
const shortest = (to: number, from: number) => ((((to - from) % 360) + 540) % 360) - 180

function fade(d: number, mobile: boolean) {
  const stops: [number, number][] = mobile
    ? [[0, 1], [1, 0.55], [1.55, 0]]
    : [[0, 1], [1, 0.5], [2, 0.24], [2.45, 0]]
  for (let k = 0; k < stops.length - 1; k++) {
    const [a, va] = stops[k]
    const [b, vb] = stops[k + 1]
    if (d >= a && d <= b) return va + ((d - a) / (b - a)) * (vb - va)
  }
  return 0
}

export function DialMenu() {
  const open = useStore((s) => s.menuOpen)
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    if (open) setMounted(true)
  }, [open])
  if (!mounted) return null
  return <DialOverlay open={open} onClosed={() => setMounted(false)} />
}

function DialOverlay({ open, onClosed }: { open: boolean; onClosed: () => void }) {
  const startActive = useRef(store.get().active)
  const root = useRef<HTMLDivElement>(null)
  const dial = useRef<HTMLDivElement>(null)
  const items = useRef<(HTMLButtonElement | null)[]>([])
  const ticks = useRef<SVGGElement>(null)
  const hourEl = useRef<HTMLDivElement>(null)
  const minuteEl = useRef<HTMLDivElement>(null)
  const pinEl = useRef<HTMLDivElement>(null)

  const rot = useRef({ v: startActive.current - 1.6 })
  const rotTarget = useRef(startActive.current)
  const geo = useRef({ cx: 0, cy: 0, rx: 0, ry: 0, mobile: false })
  const hands = useRef({ h: -180, m: -200 })
  const closing = useRef(false)
  const swiped = useRef(false)

  const [focus, setFocus] = useState(startActive.current)
  const [hover, setHover] = useState<number | null>(null)
  const focusRef = useRef(focus)
  const lookRef = useRef<number>(focus)
  focusRef.current = focus
  lookRef.current = hover ?? focus
  const look = hover ?? focus

  const paint = useCallback(() => {
    const { cx, cy, rx, ry, mobile } = geo.current
    const r = rot.current.v
    items.current.forEach((el, i) => {
      if (!el) return
      const s = slotOf(i, r)
      const a = ((-90 + s * STEP) * Math.PI) / 180
      const x = cx + rx * Math.cos(a)
      const y = cy + ry * Math.sin(a)
      const d = Math.abs(s)
      const o = fade(d, mobile)
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${1 - Math.min(d, 1.5) * 0.07})`
      el.style.opacity = String(o)
      el.style.pointerEvents = o < 0.15 ? 'none' : 'auto'
      el.style.zIndex = String(10 - Math.round(d))
    })
    const g = ticks.current
    if (g) {
      const lines = g.children
      const total = lines.length
      for (let k = 0; k < total; k++) {
        let s = k / TICKS_PER_STOP - r
        s = wrap(s, N)
        if (s > N / 2) s -= N
        const a = ((-90 + s * STEP) * Math.PI) / 180
        const major = k % TICKS_PER_STOP === 0
        const inner = major ? 0.9 : 0.945
        const ln = lines[k] as SVGLineElement
        ln.setAttribute('x1', String(cx + rx * inner * Math.cos(a)))
        ln.setAttribute('y1', String(cy + ry * inner * Math.sin(a)))
        ln.setAttribute('x2', String(cx + rx * 0.985 * Math.cos(a)))
        ln.setAttribute('y2', String(cy + ry * 0.985 * Math.sin(a)))
        ln.setAttribute('opacity', String(Math.max(0, 1 - Math.abs(s) / 2.6) * (major ? 0.8 : 0.45)))
      }
    }
  }, [])

  // where each stop currently sits on the face, in degrees (screen space, 0 = right, -90 = up)
  const angleOf = (i: number) => {
    const { rx, ry } = geo.current
    const s = slotOf(i, rot.current.v)
    const a = ((-90 + s * STEP) * Math.PI) / 180
    return (Math.atan2(ry * Math.sin(a), rx * Math.cos(a)) * 180) / Math.PI
  }

  /* measure the face */
  useLayoutEffect(() => {
    const el = dial.current!
    const measure = () => {
      const W = el.clientWidth
      const H = el.clientHeight
      const mobile = window.innerWidth < 768
      geo.current = { cx: W / 2, cy: H * 0.9, rx: W * (mobile ? 0.37 : 0.41), ry: H * (mobile ? 0.66 : 0.74), mobile }
      const svg = ticks.current?.ownerSVGElement
      svg?.setAttribute('viewBox', `0 0 ${W} ${H}`)
      if (pinEl.current) pinEl.current.style.transform = `translate3d(${W / 2}px, ${H * 0.9}px, 0) translate(-50%, -50%)`
      paint()
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [paint])

  /* the hands follow with a little lag, like real ones settling */
  useEffect(() => {
    const tick = () => {
      const { cx, cy, ry } = geo.current
      const ht = angleOf(startActive.current)
      const mt = angleOf(lookRef.current)
      hands.current.h += shortest(ht, hands.current.h) * 0.1
      hands.current.m += shortest(mt, hands.current.m) * 0.14
      if (hourEl.current) {
        hourEl.current.style.width = `${ry * 0.42}px`
        hourEl.current.style.transform = `translate3d(${cx}px, ${cy}px, 0) rotate(${hands.current.h}deg)`
      }
      if (minuteEl.current) {
        minuteEl.current.style.width = `${ry * 0.72}px`
        minuteEl.current.style.transform = `translate3d(${cx}px, ${cy}px, 0) rotate(${hands.current.m}deg)`
      }
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const turnTo = useCallback(
    (to: number, duration = 0.9) => {
      rotTarget.current = to
      gsap.to(rot.current, { v: to, duration: reducedMotion() ? 0 : duration, ease: 'expo.out', onUpdate: paint, overwrite: true })
    },
    [paint],
  )

  const step = useCallback(
    (d: number, moveFocus = false) => {
      const next = wrap(focusRef.current + d, N)
      setFocus(next)
      setHover(null)
      turnTo(rotTarget.current + d)
      if (moveFocus) items.current[next]?.focus({ preventScroll: true })
    },
    [turnTo],
  )

  const bringToTop = useCallback(
    (i: number) => {
      const s = slotOf(i, rotTarget.current)
      if (Math.abs(s) < 0.01) return
      setFocus(i)
      turnTo(rotTarget.current + s)
    },
    [turnTo],
  )

  /* open */
  useLayoutEffect(() => {
    lockScroll(true)
    const el = root.current!
    const btn = document.querySelector('[data-menu-button]')?.getBoundingClientRect()
    const x = btn ? btn.left + btn.width / 2 : window.innerWidth - 40
    const y = btn ? btn.top + btn.height / 2 : 40
    const R = Math.hypot(window.innerWidth, window.innerHeight) * 1.05
    const reduce = reducedMotion()
    const tl = gsap.timeline()
    tl.fromTo(el, { clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${R}px at ${x}px ${y}px)`, duration: reduce ? 0 : 1.05, ease: 'expo.inOut' })
      .from('[data-bigtype] > *', { rotation: -48, opacity: 0, duration: reduce ? 0 : 1.6, stagger: 0.08 }, '-=0.55')
      .add(() => turnTo(startActive.current, 1.5), '<')
      .from('[data-reveal]', { opacity: 0, y: 14, duration: reduce ? 0 : 1, stagger: 0.06 }, '<0.2')
    items.current[startActive.current]?.focus({ preventScroll: true })
    return () => {
      tl.kill()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* close (Esc, the close button, or after choosing a stop) */
  const closeTo = useCallback(
    (point?: { x: number; y: number }) => {
      if (closing.current) return
      closing.current = true
      const el = root.current!
      let p = point
      if (!p) {
        const btn = document.querySelector('[data-menu-button]')?.getBoundingClientRect()
        p = btn ? { x: btn.left + btn.width / 2, y: btn.top + btn.height / 2 } : { x: window.innerWidth - 40, y: 40 }
      }
      lockScroll(false)
      gsap.to(el, {
        clipPath: `circle(0px at ${p.x}px ${p.y}px)`,
        duration: reducedMotion() ? 0 : 0.95,
        ease: 'expo.inOut',
        onComplete: () => {
          onClosed()
          ;(document.querySelector('[data-menu-button]') as HTMLElement | null)?.focus({ preventScroll: true })
        },
      })
    },
    [onClosed],
  )

  useEffect(() => {
    if (!open) closeTo()
  }, [open, closeTo])

  const go = (i: number) => {
    if (closing.current) return
    bringToTop(i)
    const d = dial.current!.getBoundingClientRect()
    const point = { x: d.left + geo.current.cx, y: d.top + geo.current.cy }
    gsap.delayedCall(reducedMotion() ? 0 : 0.45, () => {
      lockScroll(false)
      goTo(i, true)
      closeTo(point)
      store.set({ menuOpen: false })
    })
  }

  /* keyboard: arrows turn, enter goes, esc closes, numbers jump, tab stays inside */
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      store.set({ menuOpen: false })
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault()
      step(1, true)
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault()
      step(-1, true)
    } else if (/^[1-9]$/.test(e.key) && Number(e.key) <= N) {
      e.preventDefault()
      go(Number(e.key) - 1)
    } else if (e.key === 'Tab') {
      const f = Array.from(root.current!.querySelectorAll<HTMLElement>('button:not([disabled])')).filter(
        (b) => b.style.pointerEvents !== 'none',
      )
      if (!f.length) return
      const first = f[0]
      const last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
  }

  /* wheel and swipe turn the dial */
  const wheel = useRef({ acc: 0, last: 0 })
  const onWheel = (e: React.WheelEvent) => {
    const w = wheel.current
    w.acc += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
    const now = performance.now()
    if (Math.abs(w.acc) > 40 && now - w.last > 320) {
      step(w.acc > 0 ? 1 : -1)
      w.acc = 0
      w.last = now
    }
  }
  const swipe = useRef<{ x: number; y: number } | null>(null)

  return (
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label="the dial. turn it and pick where to go"
      className="fixed inset-0 z-[70] flex flex-col overflow-hidden bg-paper text-ink"
      style={{ clipPath: 'circle(0px at 100% 0%)' }}
      onKeyDown={onKeyDown}
      onWheel={onWheel}
      onPointerDown={(e) => {
        swipe.current = { x: e.clientX, y: e.clientY }
        swiped.current = false
      }}
      onPointerUp={(e) => {
        const s = swipe.current
        swipe.current = null
        if (!s) return
        const dx = e.clientX - s.x
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - s.y)) {
          swiped.current = true
          step(dx < 0 ? 1 : -1)
        }
      }}
    >
      {/* big directional type, swung into place like two hands */}
      <div data-bigtype aria-hidden="true" className="pointer-events-none absolute left-[-2vw] top-[16svh] select-none font-serif italic leading-[0.8] text-[#e8e0d4]">
        <div className="origin-[0%_100%] -rotate-[20deg] text-[clamp(5.5rem,19vw,17rem)]">a little</div>
        <div className="origin-[0%_100%] -rotate-[7deg] pl-[8vw] text-[clamp(5.5rem,19vw,17rem)]">more us.</div>
      </div>

      <div className="relative z-10 flex items-center justify-between px-4 pt-4 md:px-8 md:pt-6" data-reveal>
        <p className="eyebrow">a little more us</p>
        <button type="button" onClick={() => store.set({ menuOpen: false })} className="eyebrow flex items-center gap-2 py-2">
          band karo <span aria-hidden="true" className="text-base leading-none">×</span>
        </button>
      </div>

      {/* the photo for whichever stop the long hand points at */}
      <div className="relative z-10 flex flex-1 items-end justify-center pb-[2svh]" data-reveal>
        <div className="print aspect-[3/4] h-[min(28svh,320px)] rotate-[-2deg]">
          <div className="relative h-full w-full overflow-hidden">
            {sections.map((s, i) => (
              <Media
                key={s.id}
                photo={s.cover}
                sizes="240px"
                className="absolute inset-0 transition-[opacity,transform] duration-700 ease-[var(--ease-out-expo)]"
                style={{ opacity: i === look ? 1 : 0, transform: `scale(${i === look ? 1 : 1.06})` }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* the face */}
      <nav aria-label="sections" className="relative z-10 mx-auto w-[min(94vw,1040px)]">
        <div
          ref={dial}
          className="relative mx-auto h-[min(86vw,36svh,360px)] w-full md:h-[min(42vw,46svh,430px)]"
          onPointerLeave={() => setHover(null)}
        >
          <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
            <g ref={ticks} stroke="currentColor" strokeWidth="1">
              {Array.from({ length: N * TICKS_PER_STOP }, (_, k) => (
                <line key={k} />
              ))}
            </g>
          </svg>
          <div ref={hourEl} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 h-[2px] origin-[0%_50%] -translate-y-1/2 rounded-full bg-ink" />
          <div ref={minuteEl} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 h-px origin-[0%_50%] -translate-y-1/2 rounded-full bg-burgundy" />
          <div ref={pinEl} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 h-2 w-2 rounded-full bg-ink" />
          <ol>
            {sections.map((s, i) => (
              <li key={s.id}>
                <button
                  ref={(el) => {
                    items.current[i] = el
                  }}
                  type="button"
                  aria-current={i === startActive.current ? 'location' : undefined}
                  aria-label={`${s.n}, ${s.label}${i === startActive.current ? ' (aap yahan ho)' : ''}`}
                  className="absolute left-0 top-0 flex flex-col items-center whitespace-nowrap px-2 py-1 text-center will-change-transform"
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(i)}
                  onFocus={() => {
                    setHover(null)
                    if (i !== focusRef.current) bringToTop(i)
                  }}
                  onClick={() => {
                    if (swiped.current) return
                    go(i)
                  }}
                >
                  <span className={`eyebrow tabular mb-1 transition-colors ${i === look ? 'text-burgundy' : 'text-muted'}`}>{s.n}</span>
                  <span className="font-serif text-[1.35rem] italic leading-none md:text-[2.1rem]">{s.label}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </nav>

      <div className="relative z-10 flex items-center justify-center gap-6 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 md:pb-8" data-reveal>
        <button type="button" onClick={() => step(-1)} aria-label="dial ko peeche ghumao" className="grid h-10 w-10 place-items-center rounded-full border border-ink/20 transition-colors hover:border-ink">
          <Arrow dir="left" className="h-4 w-4" />
        </button>
        <p className="eyebrow text-center text-muted">
          <span className="hidden md:inline">scroll se ghumao · click karke jao</span>
          <span className="md:hidden">ghumao, phir tap karo</span>
        </p>
        <button type="button" onClick={() => step(1)} aria-label="dial ko aage ghumao" className="grid h-10 w-10 place-items-center rounded-full border border-ink/20 transition-colors hover:border-ink">
          <Arrow className="h-4 w-4" />
        </button>
      </div>

      <div className="eyebrow pointer-events-none absolute bottom-8 left-8 z-10 hidden flex-col gap-2 text-muted lg:flex" aria-hidden="true" data-reveal>
        <span className="flex items-center gap-3">
          <i className="block h-[2px] w-6 bg-ink" /> aap yahan ho
        </span>
        <span className="flex items-center gap-3">
          <i className="block h-px w-10 bg-burgundy" /> yahan chalein?
        </span>
      </div>
    </div>
  )
}
