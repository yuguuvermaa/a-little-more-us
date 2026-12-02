import { useRef, useState } from 'react'
import { gsap, useGSAP, reducedMotion } from '../lib/motion'
import { P } from '../data/photos'
import { dream } from '../content'
import { Clock, Media, Rich } from '../components/ui'

/*
  The dream, as one ordinary day. The page itself goes from morning light to night
  while a small clock at the top runs through the hours. Nothing is asked of her here; it's just the dream.
*/

const PHASES: Record<string, { bg: string; ink: string; glow: number; sun: number }> = {
  dawn: { bg: '#f8f6f1', ink: '#191715', glow: 0, sun: 0 },
  morning: { bg: '#f8ead8', ink: '#191715', glow: 0, sun: 1 },
  day: { bg: '#f5efe4', ink: '#191715', glow: 0, sun: 0.6 },
  evening: { bg: '#e7c2b4', ink: '#2a1d1b', glow: 0.15, sun: 0.2 },
  night: { bg: '#17141a', ink: '#f1e9df', glow: 1, sun: 0 },
}

// rough hour (in clock degrees, 30 per hour) for each line of the day
const HOURS = [180, 215, 225, 270, 390, 555, 640, 665, 690]

export function Dream() {
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const clock = useRef<SVGSVGElement>(null)
  const label = useRef<HTMLSpanElement>(null)
  const [reduce] = useState(reducedMotion)

  useGSAP(
    () => {
      if (reduce) return
      const q = gsap.utils.selector(root)
      const lines = q('[data-line]')
      const hour = clock.current!.querySelector('[data-hand=hour]')
      const minute = clock.current!.querySelector('[data-hand=minute]')

      const intro = q('[data-intro]')[0]
      const photo = q('[data-photo]')[0]
      const sun = q('[data-sun]')[0]
      const glow = q('[data-glow]')[0]
      const L = dream.lines.length
      const c01 = (v: number) => Math.min(1, Math.max(0, v))
      const inOut = gsap.parseEase('power2.inOut')
      const outE = gsap.parseEase('power3.out')
      const mix = (a: string, b: string, t: number) => gsap.utils.interpolate(a, b, t) as string

      /*
        p runs 0 → L + 0.6 with the scroll. Line i lives around p = 1 + i:
        it comes in over 0.3, stays, and leaves before the next one arrives (so two lines never overlap).
      */
      const st = { p: 0 }
      let lastWhen = '-'
      const render = () => {
        const p = st.p
        const io = 1 - c01((p - 0.6) / 0.3)
        intro.style.opacity = String(io)
        intro.style.transform = `translateY(${-(1 - io) * 30}%)`

        let bg = PHASES.dawn.bg
        let ink = PHASES.dawn.ink
        let g = 0
        let s = 0
        let hr = HOURS[0]
        dream.lines.forEach((line, i) => {
          const t = 1 + i
          const ph = PHASES[line.phase]
          const k = inOut(c01((p - (t - 0.3)) / 0.8))
          bg = mix(bg, ph.bg, k)
          ink = mix(ink, ph.ink, k)
          g += (ph.glow - g) * k
          s += (ph.sun - s) * k
          hr += (HOURS[i] - hr) * inOut(c01((p - (t - 0.4)) / 0.9))

          const local = p - t
          const fin = outE(c01(local / 0.3))
          const fout = i < L - 1 ? c01((local - 0.7) / 0.25) : 0
          const o = fin * (1 - fout)
          const y = fout > 0 ? -fout * 40 : (1 - fin) * 40
          const el = lines[i]
          el.style.opacity = String(o)
          el.style.visibility = o < 0.01 ? 'hidden' : 'visible'
          if ('shout' in line && line.shout) {
            el.style.transform = `translateY(calc(-50% + ${y}%)) rotate(${-2 - (1 - fin) * 6}deg) scale(${1 + (1 - fin) * 0.25})`
          } else if ('photo' in line && line.photo) {
            el.style.transform = `translateY(${y}%)`
            photo.style.opacity = String(o)
            photo.style.transform = `translateX(-50%) scale(${1.12 - 0.12 * fin})`
          } else {
            el.style.transform = `translateY(calc(-50% + ${y}%))`
          }
        })
        root.current!.style.setProperty('--dream-bg', bg)
        root.current!.style.setProperty('--dream-ink', ink)
        glow.style.opacity = String(g)
        sun.style.opacity = String(s)
        hour?.setAttribute('transform', `rotate(${hr} 50 50)`)
        minute?.setAttribute('transform', `rotate(${hr * 12} 50 50)`)

        const idx = Math.floor(p - 1 + 0.15)
        const when = idx >= 0 ? dream.lines[Math.min(L - 1, idx)].when : ''
        if (label.current && when !== lastWhen) {
          lastWhen = when
          label.current.textContent = when
        }
      }
      render()

      gsap.to(st, {
        p: L + 0.6,
        ease: 'none',
        onUpdate: render,
        scrollTrigger: {
          trigger: stage.current,
          start: 'top top',
          end: () => `+=${window.innerHeight * (L + 1) * 0.62}`,
          pin: true,
          scrub: 0.7,
          invalidateOnRefresh: true,
        },
      })
    },
    { scope: root },
  )

  if (reduce) {
    return (
      <section aria-labelledby="dream-title" className="px-5 py-[16svh] md:px-8">
        <div className="mx-auto max-w-[900px]">
          <p className="eyebrow text-muted">07 — ek chhotu sa dream</p>
          <h2 id="dream-title" className="mt-6 font-serif text-[clamp(2.8rem,7vw,6rem)] italic leading-[0.95]">{dream.heading}</h2>
          <p className="mt-4 font-hand text-xl text-ink-2">{dream.sub}</p>
          <ol className="mt-14 space-y-10">
            {dream.lines.map((l, i) => (
              <li key={i}>
                {l.when && <p className="eyebrow text-muted">{l.when}</p>}
                <p className={`mt-2 ${'shout' in l && l.shout ? 'font-hand text-3xl text-burgundy' : 'font-serif text-[clamp(1.6rem,3vw,2.4rem)] leading-snug'}`}>
                  <Rich text={l.text} />
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    )
  }

  return (
    <section
      ref={root}
      aria-labelledby="dream-title"
      className="relative transition-none"
      style={{ background: 'var(--dream-bg, #f8f6f1)', color: 'var(--dream-ink, #191715)' } as React.CSSProperties}
    >
      <div ref={stage} className="relative h-[100svh] overflow-hidden">
        {/* morning light and the night lamp */}
        <div data-sun aria-hidden="true" className="pointer-events-none absolute -left-[20vw] -top-[30vh] h-[90vh] w-[90vw] rounded-full opacity-0" style={{ background: 'radial-gradient(closest-side, rgba(255,214,160,0.55), rgba(255,214,160,0))' }} />
        <div data-glow aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-[-30vh] mx-auto h-[90vh] w-[110vw] rounded-full opacity-0" style={{ background: 'radial-gradient(closest-side, rgba(214,140,92,0.32), rgba(116,52,73,0.12) 55%, rgba(23,20,26,0))' }} />

        {/* the hours */}
        <div className="absolute inset-x-0 top-[4.75rem] flex flex-col items-center gap-3 md:top-24" aria-hidden="true">
          <Clock ref={clock} className="h-14 w-14 md:h-16 md:w-16" />
          <span ref={label} className="eyebrow h-4" />
        </div>

        {/* a frame from the day: us, in the car */}
        <div data-photo aria-hidden="true" className="absolute left-1/2 top-[19svh] w-[min(78vw,760px)] overflow-hidden opacity-0 md:top-[20svh]" style={{ transform: 'translateX(-50%)' }}>
          <div className="aspect-[16/9] md:aspect-[21/9]">
            <Media photo={P.carHands} sizes="(max-width: 768px) 80vw, 760px" className="h-full w-full bg-cover object-cover object-[50%_62%]" />
          </div>
        </div>

        <div data-intro className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <p className="eyebrow opacity-60">07 — ek chhotu sa dream</p>
          <h2 id="dream-title" className="mt-6 font-serif text-[clamp(3.2rem,10vw,8.5rem)] italic leading-[0.9] tracking-[-0.02em]">
            {dream.heading}
          </h2>
          <p className="mt-6 font-hand text-[clamp(1.2rem,2.2vw,1.6rem)] opacity-75">{dream.sub}</p>
        </div>

        {dream.lines.map((l, i) => {
          const shout = 'shout' in l && l.shout
          const withPhoto = 'photo' in l && l.photo
          return (
            <p
              key={i}
              data-line
              style={{ opacity: 0 }}
              className={`on-dark absolute inset-x-0 mx-auto px-6 text-center text-balance ${
                withPhoto ? 'top-[calc(19svh+min(78vw,760px)*0.5625+5svh)] md:top-[calc(20svh+min(78vw,760px)*0.4286+6svh)]' : 'top-1/2'
              } ${shout ? 'max-w-[16ch] font-hand text-[clamp(2rem,5.4vw,4.2rem)] leading-[1.1] text-[#9b4a62]' : 'max-w-[22ch] font-serif text-[clamp(1.9rem,4.6vw,3.9rem)] leading-[1.08]'}`}
            >
              <Rich text={l.text} />
            </p>
          )
        })}
      </div>
    </section>
  )
}
