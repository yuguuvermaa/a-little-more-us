import { useRef, useState } from 'react'
import { gsap, useGSAP, reducedMotion } from '../lib/motion'
import { openLightbox } from '../lib/store'
import { randomPictures } from '../data/photos'
import { things } from '../content'
import { Clock, Media, Rich } from '../components/ui'

/*
  The little things, one at a time. A clock on the side ticks forward with each one,
  ten things around the face.
*/
export function LittleThings() {
  const root = useRef<HTMLElement>(null)
  const clock = useRef<SVGSVGElement>(null)
  const [current, setCurrent] = useState(0)
  const [reduce] = useState(reducedMotion)
  const count = things.items.length

  useGSAP(
    () => {
      if (reduce) return
      const q = gsap.utils.selector(root)
      const minute = clock.current?.querySelector('[data-hand=minute]')
      const hour = clock.current?.querySelector('[data-hand=hour]')

      gsap.fromTo(
        q('[data-heading] > *'),
        { yPercent: 50, opacity: 0, rotation: -5, transformOrigin: '0% 100%' },
        { yPercent: 0, opacity: 1, rotation: 0, duration: 1.6, stagger: 0.1, scrollTrigger: { trigger: root.current, start: 'top 72%' } },
      )
      q('[data-lead]').forEach((el) =>
        gsap.fromTo(el, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 1.4, scrollTrigger: { trigger: el, start: 'top 82%' } }),
      )

      const items = q('[data-item]')
      gsap.set(items, { opacity: 0.14 })
      items.forEach((el, i) => {
        gsap.fromTo(el, { y: 40 }, { y: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 60%', scrub: true } })
        gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: 'top 62%',
            end: 'bottom 40%',
            onToggle: (self) => {
              gsap.to(el, { opacity: self.isActive ? 1 : self.progress === 1 ? 0.3 : 0.14, duration: 0.8, ease: 'power2.out', overwrite: 'auto' })
              if (self.isActive) {
                setCurrent(i)
                gsap.to(minute ?? [], { rotation: (i + 1) * (360 / count), svgOrigin: '50 50', duration: 1.2, ease: 'expo.out' })
                gsap.to(hour ?? [], { rotation: (i + 1) * (30 / count) + 300, svgOrigin: '50 50', duration: 1.2, ease: 'expo.out' })
              }
            },
          },
        })
        const pile = el.querySelectorAll('[data-pile] > *')
        if (pile.length) {
          gsap.fromTo(
            pile,
            { rotation: 0, xPercent: (k) => -k * 100, opacity: 0 },
            { rotation: (k) => [-8, 3, 10][k] ?? 0, xPercent: 0, opacity: 1, duration: 1.4, stagger: 0.1, scrollTrigger: { trigger: el, start: 'top 65%' } },
          )
        }
      })

      gsap.fromTo(
        q('[data-closing]'),
        { opacity: 0, y: 40, letterSpacing: '-0.04em' },
        { opacity: 1, y: 0, letterSpacing: '-0.01em', duration: 1.8, scrollTrigger: { trigger: q('[data-closing]')[0], start: 'top 80%' } },
      )
    },
    { scope: root },
  )

  const [h1, h2] = things.heading.split(' i ')
  return (
    <section ref={root} aria-labelledby="things-title" className="relative px-5 py-[16svh] md:px-8 md:py-[20svh]">
      <div className="mx-auto max-w-[1320px]">
        <p className="eyebrow text-muted">04 — the little things</p>
        <h2 id="things-title" data-heading className="mt-6 font-serif text-[clamp(2.9rem,8vw,7.5rem)] leading-[0.9] tracking-[-0.02em]">
          <span className="block">{h1} i</span>
          <span className="block italic text-burgundy">{h2}</span>
        </h2>

        <div className="mt-[10svh] max-w-[34ch] space-y-5 font-serif text-[clamp(1.45rem,2.7vw,2.25rem)] italic leading-[1.25] text-ink-2 md:ml-[33%]">
          {things.lead.map((l, i) => (
            <p key={i} data-lead>
              {l}
            </p>
          ))}
        </div>

        <div className="mt-[14svh] grid gap-10 lg:grid-cols-12">
          <aside className="hidden lg:col-span-4 lg:block" aria-hidden="true">
            <div className="sticky top-[34svh] flex flex-col items-start">
              <Clock ref={clock} ticks={count} className="h-44 w-44 text-ink" hourLen={22} minuteLen={40} />
              <p className="eyebrow tabular mt-6 text-muted">
                <span className="text-burgundy">{String(current + 1).padStart(2, '0')}</span> / {count}
              </p>
            </div>
          </aside>

          <ol className="space-y-[12svh] lg:col-span-8 lg:space-y-[20svh]">
            {things.items.map((it, i) => (
              <li key={i} data-item className="relative">
                <span className="eyebrow tabular text-burgundy">{String(i + 1).padStart(2, '0')}</span>
                <div className={it.photos ? 'grid items-end gap-8 md:grid-cols-[1fr_auto]' : ''}>
                  <div>
                    <h3 className="mt-3 font-serif text-[clamp(2.25rem,5.6vw,4.9rem)] leading-[0.95] tracking-[-0.015em] text-balance">{it.title}</h3>
                    <p className="mt-4 font-hand text-[clamp(1.2rem,2vw,1.55rem)] text-ink-2">{it.note}</p>
                  </div>
                  {it.photos && (
                    <div data-pile className="relative mt-2 flex h-[min(52vw,260px)] items-end pl-4 md:mt-0 md:h-[280px] md:pr-6">
                      {randomPictures.map((p, k) => (
                        <button
                          key={p.id}
                          type="button"
                          data-cursor="dekho"
                          onClick={(e) => openLightbox(randomPictures, k, e.currentTarget)}
                          aria-label={`photo: ${p.alt}`}
                          className="print -ml-6 block aspect-[3/4] w-[min(32vw,170px)] first:ml-0 md:w-[170px]"
                          style={{ zIndex: 3 - k }}
                        >
                          <Media photo={p} sizes="170px" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>

        <p data-closing className="mx-auto mt-[22svh] max-w-[18ch] text-center font-serif text-[clamp(2.4rem,6.4vw,6rem)] leading-[0.98] text-balance">
          <Rich text={things.closing} />
        </p>
      </div>
    </section>
  )
}
