import { useRef, useState } from 'react'
import { gsap, useGSAP, reducedMotion } from '../lib/motion'
import { scrollToY } from '../lib/scroll'
import { P } from '../data/photos'
import { finale } from '../content'
import { Arrow, Clock, Media, Rich } from '../components/ui'

/*
  The quiet ending. The night from the dream carries on, a photo of us glows through it,
  and the two hands of the clock come together at twelve.
*/
export function Final() {
  const root = useRef<HTMLElement>(null)
  const clock = useRef<SVGSVGElement>(null)
  const [hugged, setHugged] = useState(false)
  const [puchi, setPuchi] = useState(false)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const hour = clock.current!.querySelector('[data-hand=hour]')
      const minute = clock.current!.querySelector('[data-hand=minute]')
      if (reducedMotion()) {
        gsap.set([hour, minute], { rotation: 0, svgOrigin: '50 50' })
        gsap.set(q('[data-bg]'), { opacity: 0.4 })
        return
      }
      gsap.fromTo(q('[data-bg]'), { opacity: 0, scale: 1.18 }, { opacity: 0.42, scale: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'top top', scrub: true } })
      gsap.to(q('[data-bg]'), { opacity: 0.16, ease: 'none', scrollTrigger: { trigger: q('[data-body]')[0], start: 'top 40%', end: 'bottom bottom', scrub: true } })

      // the hands meet
      gsap.fromTo(hour, { rotation: -60, svgOrigin: '50 50' }, { rotation: 0, svgOrigin: '50 50', ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 70%', end: 'top 10%', scrub: 0.8 } })
      gsap.fromTo(minute, { rotation: -250, svgOrigin: '50 50' }, { rotation: 0, svgOrigin: '50 50', ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 70%', end: 'top 10%', scrub: 0.8 } })

      gsap.fromTo(
        q('[data-heading] > *'),
        { yPercent: 60, opacity: 0, rotation: -6, transformOrigin: '50% 100%' },
        { yPercent: 0, opacity: 1, rotation: 0, duration: 1.8, stagger: 0.12, scrollTrigger: { trigger: q('[data-heading]')[0], start: 'top 80%' } },
      )
      q('[data-reveal]').forEach((el) =>
        gsap.fromTo(el, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1.5, scrollTrigger: { trigger: el, start: 'top 85%' } }),
      )
    },
    { scope: root },
  )

  const hug = () => {
    if (hugged) return
    setHugged(true)
    const hands = clock.current!.querySelectorAll('[data-hand]')
    if (!reducedMotion()) {
      gsap.fromTo(clock.current, { scale: 1 }, { keyframes: { scale: [1.18, 0.96, 1] }, duration: 1.1, ease: 'power2.inOut' })
      gsap.fromTo(hands, { rotation: 0, svgOrigin: '50 50' }, { keyframes: { rotation: [-14, 10, 0] }, svgOrigin: '50 50', duration: 1.1, stagger: 0.06 })
    }
    window.setTimeout(() => setPuchi(true), reducedMotion() ? 0 : 1300)
  }

  return (
    <section ref={root} aria-labelledby="final-title" className="on-dark relative bg-night text-paper">
      <div aria-hidden="true" className="pointer-events-none sticky top-0 -mb-[100svh] h-[100svh] overflow-hidden">
        <div data-bg className="absolute inset-0 opacity-0">
          <Media photo={P.sep8Kiss} large sizes="100vw" className="h-full w-full bg-cover object-cover object-[45%_50%]" />
        </div>
        <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(23,20,26,0.15) 0%, rgba(23,20,26,0.75) 70%, #17141a 100%)' }} />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-night to-transparent" />
      </div>

      <div className="relative z-10 mx-auto max-w-[920px] px-6 pb-[10svh] pt-[24svh] text-center md:px-8">
        <Clock ref={clock} className="mx-auto h-16 w-16 text-paper md:h-20 md:w-20" />
        <p className="eyebrow mt-8 text-paper/60">08 — one day at a time</p>
        <h2 id="final-title" data-heading className="mt-6 font-serif text-[clamp(3.4rem,11vw,9rem)] leading-[0.88] tracking-[-0.02em]">
          <span className="inline-block">{finale.heading.slice(0, finale.heading.lastIndexOf(' '))}</span>{' '}
          <span className="inline-block italic text-[#e7b9c0]">{finale.heading.slice(finale.heading.lastIndexOf(' ') + 1)}</span>
        </h2>

        <div data-body className="mx-auto mt-[14svh] max-w-[30ch] space-y-8 font-serif text-[clamp(1.45rem,2.6vw,2.1rem)] leading-[1.35] text-paper/90 text-pretty">
          {finale.paragraphs.map((p, i) => (
            <p key={i} data-reveal>
              <Rich text={p} />
            </p>
          ))}
        </div>

        <div className="mt-[14svh] space-y-3 font-serif italic leading-[1.05]">
          {finale.closers.map((c, i) => (
            <p key={i} data-reveal className={i === finale.closers.length - 1 ? 'pt-4 text-[clamp(2.4rem,6.4vw,5rem)] text-[#e7b9c0]' : 'text-[clamp(2rem,4.8vw,3.6rem)]'}>
              {c}
            </p>
          ))}
        </div>

        <div className="mt-[14svh] flex min-h-[11rem] flex-col items-center" data-reveal>
          {!hugged ? (
            <button
              type="button"
              onClick={hug}
              className="group relative rounded-full border border-paper/40 px-9 py-5 font-serif text-[clamp(1.4rem,2.6vw,1.9rem)] italic leading-none transition-colors duration-500 hover:border-paper hover:bg-paper hover:text-night"
            >
              {finale.hug}
            </button>
          ) : (
            <div aria-live="polite" className="relative flex flex-col items-center">
              <span aria-hidden="true" className="absolute left-1/2 top-1/2 -ml-16 -mt-16 h-32 w-32 rounded-full border border-[#e7b9c0]/60 motion-safe:animate-[pulse-ring_1.8s_var(--ease-out-expo)_forwards]" />
              <span aria-hidden="true" className="absolute left-1/2 top-1/2 -ml-16 -mt-16 h-32 w-32 rounded-full border border-[#e7b9c0]/40 opacity-0 motion-safe:animate-[pulse-ring_1.8s_0.25s_var(--ease-out-expo)_forwards]" />
              <p className="font-serif text-[clamp(2rem,4.6vw,3.4rem)] italic leading-tight motion-safe:animate-[rise_1s_var(--ease-out-expo)]">{finale.hugDone}</p>
              {puchi && <p className="mt-4 font-hand text-[clamp(1.5rem,3vw,2.2rem)] text-[#e7b9c0] motion-safe:animate-[rise_1s_var(--ease-out-expo)]">{finale.puchi}</p>}
            </div>
          )}
        </div>

        <div className="mt-[12svh]" data-reveal>
          <p className="font-hand text-[clamp(1.3rem,2.4vw,1.7rem)] text-paper/80">{finale.signLine1}</p>
          <p className="mt-1 font-sign text-[clamp(3.2rem,7vw,5rem)] leading-[1.1] text-paper">{finale.signLine2}</p>
        </div>

        <footer className="mt-[16svh] flex flex-col items-center gap-6 border-t border-paper/10 pt-10 md:flex-row md:justify-between">
          <p className="eyebrow text-paper/40">a little more us · for ananya, from yuri</p>
          <button type="button" onClick={() => scrollToY(0, { duration: 2.4 })} className="eyebrow group flex items-center gap-3 text-paper/70 transition-colors hover:text-paper">
            {finale.backToStart}
            <span className="grid h-9 w-9 place-items-center rounded-full border border-paper/25 transition-transform duration-700 group-hover:-rotate-90">
              <Arrow dir="up" className="h-3.5 w-3.5" />
            </span>
          </button>
        </footer>
      </div>
    </section>
  )
}
