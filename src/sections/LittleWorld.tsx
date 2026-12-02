import { useMemo, useRef, useState } from 'react'
import { gsap, useGSAP, reducedMotion } from '../lib/motion'
import { openLightbox } from '../lib/store'
import { getScroll, scrollToY } from '../lib/scroll'
import { gallery } from '../data/photos'
import { world } from '../content'
import { Arrow, Media } from '../components/ui'

/*
  Our little world: the photos sit around one huge clock face whose centre is far below the screen.
  Scrolling (or dragging, or swiping sideways) turns the face, oldest photo first.
  The one at twelve o'clock is the one we're looking at.
*/

const N = gallery.length
const pad = (n: number) => String(n).padStart(2, '0')
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const TICK_POOL = 72

export function LittleWorld() {
  const [reduce] = useState(reducedMotion)
  return reduce ? <WorldGrid /> : <WorldWheel />
}

function Heading() {
  return (
    <>
      <p className="eyebrow text-muted">03 — our little world</p>
      <h2 id="world-title" className="mt-3 max-w-[15ch] font-serif text-[clamp(2rem,4.6vw,3.9rem)] leading-[0.98] tracking-[-0.01em] text-balance">
        itni saari chhotii chhotii <span className="italic text-burgundy">memories</span> hain naaa.
      </h2>
    </>
  )
}

function WorldWheel() {
  const pinRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const ticksRef = useRef<SVGGElement>(null)
  const trackRef = useRef<SVGCircleElement>(null)
  const cards = useRef<(HTMLButtonElement | null)[]>([])
  const [active, setActive] = useState(0)
  const [inView, setInView] = useState(false)
  const activeRef = useRef(0)
  const dragMoved = useRef(false)
  const angles = useRef<number[]>([])
  const api = useRef<{ goToItem: (k: number, duration?: number) => void }>({ goToItem: () => {} })

  // each print gets its own size and a slight hand-placed tilt
  const looks = useMemo(
    () =>
      gallery.map((p, i) => {
        const ratio = clamp(p.w / p.h, 0.62, 1.38)
        const size = [1, 0.9, 1.05, 0.93, 1.02, 0.88, 0.97][i % 7] * (ratio > 1 ? 1.22 : 1)
        return { ratio, size, tilt: [-2.4, 1.7, -0.9, 2.5, -1.6, 0.8, -2][i % 7], pile: ((i * 37) % 13) - 6 }
      }),
    [],
  )

  useGSAP(
    () => {
      const pin = pinRef.current!
      const ring = ringRef.current!
      const st = { rot: 0, spread: 0 }
      let R = 1000
      let stepDeg = 18
      let cardW = 260
      let vh = window.innerHeight
      let cy = 0
      let lastActive = -1

      const measure = () => {
        const vw = window.innerWidth
        vh = pin.clientHeight
        const mobile = vw < 768
        cardW = mobile ? Math.min(vw * 0.56, 280) : clamp(Math.min(vw * 0.2, vh * 0.3), 210, 340)
        R = mobile ? Math.max(vw * 1.55, 560) : Math.max(vw * 0.6, 820)
        stepDeg = ((cardW * (mobile ? 1.14 : 1.24)) / R) * (180 / Math.PI)
        cy = vh * (mobile ? 0.5 : 0.52) + R
        pin.style.setProperty('--card-w', `${cardW}px`)
        ring.style.transform = `translate3d(0, ${cy}px, 0)`
        const track = trackRef.current
        if (track) {
          track.setAttribute('cx', String(pin.clientWidth / 2))
          track.setAttribute('cy', String(cy))
          track.setAttribute('r', String(R))
        }
      }

      const paintTicks = () => {
        const g = ticksRef.current
        if (!g) return
        const W = pin.clientWidth
        const rt = R + 6
        const tickStep = stepDeg / 4
        const offset = (st.rot * stepDeg) % tickStep
        const base = Math.floor((st.rot * stepDeg) / tickStep)
        const lines = g.children
        for (let k = 0; k < TICK_POOL; k++) {
          const m = k - TICK_POOL / 2
          const deg = m * tickStep - offset
          const ln = lines[k] as SVGLineElement
          const visible = Math.abs(deg) < 75 && st.spread > 0.02
          if (!visible) {
            ln.setAttribute('opacity', '0')
            continue
          }
          const major = (base + m) % 4 === 0
          const a = ((deg - 90) * Math.PI) / 180
          const len = major ? 12 : 12
          ln.setAttribute('x1', String(W / 2 + rt * Math.cos(a)))
          ln.setAttribute('y1', String(cy + rt * Math.sin(a)))
          ln.setAttribute('x2', String(W / 2 + (rt - len) * Math.cos(a)))
          ln.setAttribute('y2', String(cy + (rt - len) * Math.sin(a)))
          ln.setAttribute('opacity', String((1 - Math.abs(deg) / 75) * st.spread * (major ? 0.5 : 0.22)))
        }
      }

      const paint = () => {
        for (let i = 0; i < N; i++) {
          const el = cards.current[i]
          if (!el) continue
          const rel = i - st.rot
          const ringA = rel * stepDeg * st.spread
          const a = ringA + looks[i].pile * (1 - st.spread) + looks[i].tilt * st.spread
          const d = Math.abs(rel)
          const sc = 1 - Math.min(d, 1.6) * 0.09
          angles.current[i] = a
          el.style.transform = `rotate(${a}deg) translate3d(0, ${-R}px, 0) scale(${sc}) translate(-50%, -50%)`
          el.style.zIndex = String(st.spread < 0.35 ? N - i : 100 - Math.round(d * 10))
          el.style.visibility = Math.abs(ringA) < 78 ? 'visible' : 'hidden'
        }
        paintTicks()
        if (trackRef.current) trackRef.current.style.opacity = String(st.spread)
        const k = clamp(Math.round(st.rot), 0, N - 1)
        if (k !== lastActive) {
          lastActive = k
          activeRef.current = k
          setActive(k)
        }
      }

      measure()
      paint()

      // the pile deals itself out as the section arrives
      gsap.to(st, {
        spread: 1,
        ease: 'power2.out',
        onUpdate: paint,
        scrollTrigger: { trigger: pin, start: 'top 65%', end: 'top top', scrub: 0.8 },
      })

      let dragging = false
      let snapTimer = 0
      const perItem = () => vh * 0.42

      const rotTween = gsap.to(st, {
        rot: N - 1,
        ease: 'none',
        onUpdate: paint,
        scrollTrigger: {
          trigger: pin,
          start: 'top top',
          end: () => `+=${(N - 1) * perItem()}`,
          pin: true,
          scrub: 0.55,
          invalidateOnRefresh: true,
          onRefreshInit: measure,
          onRefresh: paint,
          onUpdate: () => scheduleSnap(),
          onToggle: (self) => setInView(self.isActive),
        },
      })
      const trig = rotTween.scrollTrigger!
      const yFor = (k: number) => trig.start + (trig.end - trig.start) * (k / (N - 1))

      function scheduleSnap() {
        window.clearTimeout(snapTimer)
        if (dragging) return
        snapTimer = window.setTimeout(() => {
          if (!trig.isActive || dragging) return
          const k = Math.round(trig.progress * (N - 1))
          const y = yFor(k)
          if (Math.abs(y - getScroll()) > 3) scrollToY(y, { duration: 0.7 })
        }, 200)
      }

      api.current.goToItem = (k, duration = 1) => {
        scrollToY(yFor(clamp(k, 0, N - 1)), { duration })
      }

      // drag / sideways swipe turns the face
      let down: { x: number; y: number; s: number; id: number } | null = null
      const onDown = (e: PointerEvent) => {
        dragMoved.current = false
        if (e.button !== 0) return
        down = { x: e.clientX, y: e.clientY, s: getScroll(), id: e.pointerId }
      }
      const onMove = (e: PointerEvent) => {
        if (!down || e.pointerId !== down.id) return
        const dx = e.clientX - down.x
        const dy = e.clientY - down.y
        if (!dragging) {
          if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return
          if (!trig.isActive && trig.progress === 0 && getScroll() < trig.start - 2) return
          dragging = true
          dragMoved.current = true
          pin.classList.add('is-dragging')
        }
        const spacing = R * stepDeg * (Math.PI / 180)
        const per = (trig.end - trig.start) / (N - 1)
        const y = clamp(down.s - (dx / spacing) * per * 1.1, trig.start, trig.end)
        scrollToY(y, { immediate: true })
      }
      const onUp = () => {
        if (dragging) {
          dragging = false
          pin.classList.remove('is-dragging')
          scheduleSnap()
        }
        down = null
      }
      const onWheel = (e: WheelEvent) => {
        if (!trig.isActive || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
        e.preventDefault()
        scrollToY(clamp(getScroll() + e.deltaX * 1.4, trig.start, trig.end), { immediate: true })
        scheduleSnap()
      }
      pin.addEventListener('pointerdown', onDown)
      window.addEventListener('pointermove', onMove, { passive: true })
      window.addEventListener('pointerup', onUp)
      window.addEventListener('pointercancel', onUp)
      pin.addEventListener('wheel', onWheel, { passive: false })
      return () => {
        window.clearTimeout(snapTimer)
        pin.removeEventListener('pointerdown', onDown)
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerup', onUp)
        window.removeEventListener('pointercancel', onUp)
        pin.removeEventListener('wheel', onWheel)
      }
    },
    { scope: pinRef },
  )

  const current = gallery[active]

  return (
    <section aria-labelledby="world-title" className="relative">
      <div
        ref={pinRef}
        className="relative h-[100svh] touch-pan-y select-none overflow-hidden [&.is-dragging]:cursor-grabbing"
        data-cursor="ghumao"
      >
        <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
          <circle ref={trackRef} fill="none" stroke="currentColor" strokeOpacity="0.12" className="text-ink" />
          <g ref={ticksRef} stroke="currentColor" strokeWidth="1" className="text-ink">
            {Array.from({ length: TICK_POOL }, (_, k) => (
              <line key={k} opacity="0" />
            ))}
          </g>
        </svg>

        <div ref={ringRef} className="absolute left-1/2 top-0 h-0 w-0">
          {gallery.map((p, i) => {
            const look = looks[i]
            return (
              <button
                key={p.id}
                ref={(el) => {
                  cards.current[i] = el
                }}
                type="button"
                data-cursor={i === active ? 'dekho' : 'ghumao'}
                aria-label={`${p.date ?? 'photo'}${p.caption ? `, ${p.caption}` : ''}. ${p.alt}`}
                className="absolute left-0 top-0 origin-[0_0] will-change-transform"
                style={{ width: `calc(var(--card-w) * ${look.size})` }}
                onFocus={() => {
                  if (i !== activeRef.current) api.current.goToItem(i, 0.8)
                }}
                onClick={(e) => {
                  if (dragMoved.current) return
                  if (i === activeRef.current) openLightbox(gallery, i, e.currentTarget, angles.current[i] ?? 0)
                  else api.current.goToItem(i, 0.9)
                }}
              >
                <span className="print block" style={{ aspectRatio: String(look.ratio) }}>
                  <Media photo={p} sizes="(max-width: 768px) 60vw, 26vw" play={inView && i === active} />
                </span>
              </button>
            )
          })}
        </div>

        {/* heading */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-[200] flex items-start justify-between px-5 pt-[4.75rem] md:px-8 md:pt-28">
          <div>
            <Heading />
          </div>
          <p className="eyebrow hidden max-w-[24ch] pt-1 text-right leading-relaxed text-muted md:block">{world.hint}</p>
        </div>

        {/* a soft horizon so the counter and caption stay readable over the prints */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-[150] h-[30svh] bg-gradient-to-t from-paper from-30% via-paper/70 to-transparent" />

        {/* what we're looking at */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[200] px-5 pb-[max(1rem,env(safe-area-inset-bottom))] md:px-8 md:pb-8">
          <p
            key={`c${active}`}
            className="mb-3 min-h-[2.2em] text-center font-hand text-[clamp(1.35rem,2.6vw,2rem)] leading-tight text-burgundy motion-safe:animate-[rise_0.9s_var(--ease-out-expo)] md:mb-1"
            aria-live="polite"
          >
            {current.caption ?? ''}
          </p>
          <div className="flex items-end justify-between gap-4">
            <p className="font-serif text-[clamp(2.4rem,5vw,4rem)] leading-none tabular">
              {pad(active + 1)}
              <span className="ml-1 align-top font-sans text-[0.7rem] tracking-[0.18em] text-muted">/ {pad(N)}</span>
            </p>
            <div className="flex flex-1 flex-col items-center gap-3 pb-1">
              <p key={`d${active}`} className="eyebrow text-muted motion-safe:animate-[rise_0.9s_var(--ease-out-expo)]">
                {current.date}
              </p>
              <div className="hidden items-end gap-[6px] md:flex" aria-hidden="true">
                {gallery.map((_, i) => (
                  <span
                    key={i}
                    className={`block w-px transition-all duration-500 ${i === active ? 'h-4 bg-burgundy' : i < active ? 'h-2 bg-ink/50' : 'h-2 bg-ink/20'}`}
                  />
                ))}
              </div>
            </div>
            <div className="pointer-events-auto flex gap-2">
              <button
                type="button"
                onClick={() => api.current.goToItem(active - 1, 0.9)}
                disabled={active === 0}
                aria-label="pichhli photo"
                className="grid h-11 w-11 place-items-center rounded-full border border-ink/20 transition-colors hover:border-ink disabled:opacity-30"
              >
                <Arrow dir="left" className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => api.current.goToItem(active + 1, 0.9)}
                disabled={active === N - 1}
                aria-label="agli photo"
                className="grid h-11 w-11 place-items-center rounded-full border border-ink/20 transition-colors hover:border-ink disabled:opacity-30"
              >
                <Arrow className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* with reduced motion: the same photos, still, on the page */
function WorldGrid() {
  return (
    <section aria-labelledby="world-title" className="px-5 py-[14svh] md:px-8">
      <div className="mx-auto max-w-[1320px]">
        <Heading />
        <p className="eyebrow mt-4 text-muted">tap karo, badi dikhegi.</p>
        <ul className="mt-12 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
          {gallery.map((p, i) => (
            <li key={p.id} className={i % 2 ? 'rotate-[1.2deg]' : '-rotate-[1.2deg]'}>
              <button type="button" className="block w-full text-left" onClick={(e) => openLightbox(gallery, i, e.currentTarget)} aria-label={`${p.date ?? 'photo'}. ${p.alt}`}>
                <span className="print block aspect-[3/4]">
                  <Media photo={p} sizes="(max-width: 768px) 45vw, 22vw" />
                </span>
              </button>
              <p className="eyebrow mt-3 text-muted">{p.date}</p>
              {p.caption && <p className="mt-1 font-hand text-lg text-burgundy">{p.caption}</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
