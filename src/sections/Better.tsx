import { useRef, useState } from 'react'
import { gsap, useGSAP, reducedMotion } from '../lib/motion'
import { better } from '../content'

/*
  Four intentions, four quarters of the clock: 3, 6, 9 and 12.
  On a laptop the face is pinned and the hand turns with the scroll, drawing the circle as it goes;
  by the last one it's a full circle. On a phone each one gets its own small clock.
*/

const R = 46

function Face({ big = false, quarter = 0 }: { big?: boolean; quarter?: number }) {
  return (
    <svg viewBox="0 0 100 100" className={big ? 'h-full w-full overflow-visible' : 'h-14 w-14 overflow-visible'} aria-hidden="true">
      <circle cx="50" cy="50" r={R} fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <circle
        data-trail
        cx="50"
        cy="50"
        r={R}
        fill="none"
        stroke="#743449"
        strokeWidth={big ? 0.55 : 2.6}
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={big ? 1 : 1 - quarter / 4}
        transform="rotate(-90 50 50)"
        strokeLinecap="round"
      />
      {[0, 1, 2, 3].map((k) => {
        const a = (k * Math.PI) / 2
        return (
          <line
            key={k}
            x1={50 + Math.sin(a) * 41}
            y1={50 - Math.cos(a) * 41}
            x2={50 + Math.sin(a) * 37}
            y2={50 - Math.cos(a) * 37}
            stroke="currentColor"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        )
      })}
      <line
        data-hand
        x1="50"
        y1="50"
        x2="50"
        y2="12"
        stroke="currentColor"
        strokeWidth={big ? 1.5 : 1.25}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        transform={big ? undefined : `rotate(${quarter * 90} 50 50)`}
      />
      <circle cx="50" cy="50" r={big ? 1.4 : 2.4} fill="currentColor" />
    </svg>
  )
}

export function Better() {
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [reduce] = useState(reducedMotion)
  const lg = (c: string) => (reduce ? '' : c) // laptop pinned layout only when motion is welcome

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()

      mm.add('(min-width: 1024px)', () => {
        if (reduce) return
        const panels = q('[data-panel]')
        const hand = q('[data-big] [data-hand]')[0]
        const trail = q('[data-big] [data-trail]')[0] as unknown as SVGCircleElement
        const nums = q('[data-num]')
        const last = panels.length - 1
        const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
        const ease = gsap.parseEase('power2.inOut')

        // one number drives everything: p goes 0 → 4 as she scrolls, a quarter turn per intention
        const st = { p: 0 }
        const render = () => {
          const p = st.p
          // the hand moves in steps: it turns during the first 60% of each quarter, then rests
          const whole = Math.floor(Math.min(p, 4))
          const turned = Math.min(4, whole + ease(clamp01((p - whole) / 0.6)))
          hand.setAttribute('transform', `rotate(${turned * 90} 50 50)`)
          trail.style.strokeDashoffset = String(1 - turned / 4)
          panels.forEach((el, i) => {
            const local = p - i - 0.45
            let o = clamp01(local / 0.3)
            if (i < last) o *= 1 - clamp01((local - 0.75) / 0.2)
            const y = local < 0.5 ? (1 - o) * 14 : -(1 - o) * 14
            el.style.opacity = String(o)
            el.style.transform = `translateY(${y}%)`
            el.style.visibility = o < 0.01 ? 'hidden' : 'visible'
          })
          nums.forEach((n, i) => {
            const on = p >= i + 0.55 && (i === last || p < i + 1.55)
            n.style.color = on ? '#743449' : ''
            n.style.transform = `translate(-50%, -50%) scale(${on ? 1.15 : 1})`
          })
        }
        render()
        gsap.to(st, {
          p: 4.4,
          ease: 'none',
          onUpdate: render,
          scrollTrigger: {
            trigger: stage.current,
            start: 'top top',
            end: () => `+=${window.innerHeight * 3.4}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        })
        return () => {
          panels.forEach((el) => el.removeAttribute('style'))
          nums.forEach((el) => {
            el.style.color = ''
            el.style.transform = 'translate(-50%, -50%)'
          })
        }
      })

      mm.add('(max-width: 1023px)', () => {
        if (reduce) return
        q('[data-panel]').forEach((p) => {
          gsap.fromTo(p, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.3, scrollTrigger: { trigger: p, start: 'top 82%' } })
          const hand = p.querySelector('[data-hand]')
          const trail = p.querySelector('[data-trail]')
          const quarter = Number((p as HTMLElement).dataset.quarter)
          const st = { t: 0 }
          const draw = () => {
            hand?.setAttribute('transform', `rotate(${st.t * quarter * 90} 50 50)`)
            ;(trail as SVGElement | null)?.style.setProperty('stroke-dashoffset', String(1 - (st.t * quarter) / 4))
          }
          draw()
          gsap.to(st, { t: 1, duration: 1.6, ease: 'expo.out', onUpdate: draw, scrollTrigger: { trigger: p, start: 'top 80%' } })
        })
      })

      if (!reduce) {
        gsap.fromTo(
          q('[data-heading] > *'),
          { yPercent: 50, opacity: 0, rotation: -5, transformOrigin: '0% 100%' },
          { yPercent: 0, opacity: 1, rotation: 0, duration: 1.6, stagger: 0.1, scrollTrigger: { trigger: root.current, start: 'top 70%' } },
        )
      }
      return () => mm.revert()
    },
    { scope: root },
  )

  const comma = better.heading.lastIndexOf(',')
  return (
    <section ref={root} aria-labelledby="better-title" className="relative">
      <div ref={stage} className={`relative px-5 pt-[16svh] md:px-8 ${lg('lg:h-[100svh] lg:overflow-hidden lg:pt-0')}`}>
        <div className={`mx-auto h-full max-w-[1320px] ${lg('lg:grid lg:grid-cols-12 lg:items-center lg:gap-10')}`}>
          <div className={lg('lg:col-span-5')}>
            <p className="eyebrow text-muted">06 — thoda aur better</p>
            <h2 id="better-title" data-heading className="mt-6 font-serif text-[clamp(2.8rem,6.4vw,5.6rem)] leading-[0.92] tracking-[-0.02em]">
              <span className="block">{better.heading.slice(0, comma + 1)}</span>
              <span className="block italic text-burgundy">{better.heading.slice(comma + 1).trim()}</span>
            </h2>

            {/* the big face, laptops only */}
            <div data-big className={`relative mt-12 hidden aspect-square w-[min(30vw,46svh)] text-ink ${lg('lg:block')}`}>
              <Face big />
              {better.panels.map((p, i) => {
                const a = ((i + 1) * Math.PI) / 2
                return (
                  <span
                    key={p.at}
                    data-num
                    className="tabular absolute font-serif text-xl text-muted transition-[color,transform] duration-500"
                    style={{ left: `${50 + Math.sin(a) * 58}%`, top: `${50 - Math.cos(a) * 58}%`, transform: 'translate(-50%, -50%)' }}
                  >
                    {p.at}
                  </span>
                )
              })}
            </div>
          </div>

          <div className={`relative mt-[10svh] space-y-[12svh] pb-[6svh] ${lg('lg:col-span-6 lg:col-start-7 lg:mt-0 lg:h-[56svh] lg:space-y-0 lg:pb-0')}`}>
            {better.panels.map((p, i) => (
              <article key={p.at} data-panel data-quarter={i + 1} className={lg('lg:absolute lg:inset-0 lg:flex lg:flex-col lg:justify-center')}>
                <div className={`flex items-center gap-4 text-ink ${lg('lg:hidden')}`}>
                  <Face quarter={i + 1} />
                  <span className="eyebrow tabular text-burgundy">{p.at}:00</span>
                </div>
                <p className={`eyebrow tabular hidden text-burgundy ${lg('lg:block')}`}>
                  {String(i + 1).padStart(2, '0')} / 04
                </p>
                <h3 className="mt-5 font-serif text-[clamp(2.6rem,5.4vw,5rem)] leading-[0.95] tracking-[-0.015em]">{p.title}</h3>
                <p className="mt-6 max-w-[30ch] font-serif text-[clamp(1.3rem,2vw,1.7rem)] leading-[1.4] text-ink-2">{p.body}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
      <p className="px-5 pb-[14svh] pt-[6svh] text-center font-hand text-[clamp(1.25rem,2.2vw,1.6rem)] text-ink-2 md:px-8 lg:pt-[10svh]">{better.footnote}</p>
    </section>
  )
}
