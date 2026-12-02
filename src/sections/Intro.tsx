import { useRef } from 'react'
import { gsap, useGSAP, reducedMotion, isTouch } from '../lib/motion'
import { openLightbox, useStore } from '../lib/store'
import { scrollToSection } from '../lib/scroll'
import { introFan } from '../data/photos'
import { intro } from '../content'
import { Arrow, Media } from '../components/ui'

/*
  First screen. The type swings in like clock hands settling, and the photos
  fan out from one pivot below the fold, the same pivot every hand on this site turns on.
*/

const MID = (introFan.length - 1) / 2
const fanAngle = (i: number, spread: number) => (i - MID) * spread

export function Intro() {
  const root = useRef<HTMLElement>(null)
  const loaded = useStore((s) => s.loaded)

  useGSAP(
    () => {
      const reduce = reducedMotion()
      const q = gsap.utils.selector(root)
      const cards = q('[data-card]')
      const fans = q('[data-fan]')

      if (!loaded) {
        // resting state behind the loader
        gsap.set(q('[data-line]'), { rotation: -24, yPercent: 30, opacity: 0, transformOrigin: '0% 100%' })
        gsap.set(q('[data-fade]'), { opacity: 0, y: 18 })
        gsap.set(q('[data-hand-note]'), { clipPath: 'inset(-20% 100% -20% 0%)' })
        gsap.set(cards, { rotation: 0, yPercent: 130, transformOrigin: '50% 290%' })
        return
      }

      const spreadOf = (fan: HTMLElement) => (fan.dataset.fan === 'mob' ? 9 : 7.5)
      const ownCards = (fan: HTMLElement) => gsap.utils.toArray<HTMLElement>(fan.querySelectorAll('[data-card]'))

      if (reduce) {
        // no motion: everything simply in its final place
        gsap.set(q('[data-line]'), { rotation: (i) => (i === 0 ? -6 : 0), yPercent: 0, opacity: 1 })
        gsap.set(q('[data-hand-note]'), { clipPath: 'inset(-20% -5% -20% 0%)' })
        gsap.set(q('[data-fade]'), { opacity: 1, y: 0 })
        fans.forEach((fan) => gsap.set(ownCards(fan), { yPercent: 0, rotation: (i) => fanAngle(i, spreadOf(fan)) }))
        return
      }

      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
      tl.to(q('[data-line]'), { rotation: (i) => (i === 0 ? -6 : 0), yPercent: 0, opacity: 1, duration: 1.9, stagger: 0.14 })
        .to(q('[data-hand-note]'), { clipPath: 'inset(-20% -5% -20% 0%)', duration: 1.4, ease: 'power2.inOut' }, '-=1.1')
        .to(q('[data-fade]'), { opacity: 1, y: 0, duration: 1.2, stagger: 0.08 }, 1.1)
      // each fan (one for phones, one for laptops) rises as a pile, then opens
      fans.forEach((fan) => {
        const own = ownCards(fan)
        tl.to(own, { yPercent: 0, rotation: (i) => (i - MID) * 1.2, duration: 1.2, stagger: { each: 0.07, from: 'center' } }, 0.15)
        tl.to(own, { rotation: (i) => fanAngle(i, spreadOf(fan)), duration: 1.8, ease: 'expo.inOut' }, 1.05)
      })

      // leaving the first screen: the fan keeps turning and drifts away
      gsap.to(q('[data-fan-scroll]'), {
        rotation: 14,
        yPercent: 18,
        opacity: 0.35,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      })
      gsap.to(q('[data-text-scroll]'), {
        yPercent: -14,
        opacity: 0.2,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      })

      // desktop: the fan leans gently toward the cursor
      if (!isTouch()) {
        const rTo = gsap.quickTo(q('[data-fan-pointer]'), 'rotation', { duration: 1.4, ease: 'power3' })
        const onMove = (e: PointerEvent) => rTo(((e.clientX / window.innerWidth) - 0.5) * 7)
        window.addEventListener('pointermove', onMove, { passive: true })
        return () => window.removeEventListener('pointermove', onMove)
      }
    },
    { scope: root, dependencies: [loaded] },
  )

  return (
    <section ref={root} aria-labelledby="intro-title" className="relative min-h-[100svh] overflow-hidden">
      {/* text */}
      <div
        data-text-scroll
        className="relative z-10 flex min-h-[100svh] flex-col px-5 pb-8 pt-[13svh] md:px-8 lg:w-[58%] lg:justify-center lg:pb-[10svh] lg:pt-[12svh] lg:pl-[6vw]"
      >
        <p data-fade className="eyebrow text-muted">
          01 — {intro.eyebrow}
        </p>
        <h1 id="intro-title" className="mt-5 font-serif leading-[0.86] tracking-[-0.02em] lg:mt-8">
          <span data-line className="block text-[clamp(4.25rem,19vw,11.25rem)]">
            {intro.line1}
          </span>
          <span data-line className="block pl-[0.4em] text-[clamp(4.25rem,19vw,11.25rem)] italic text-burgundy">
            {intro.line2}
          </span>
        </h1>
        <p data-hand-note className="mt-5 max-w-[22ch] -rotate-2 font-hand text-[clamp(1.35rem,4.8vw,2rem)] leading-snug text-ink-2 lg:mt-8">
          {intro.hand}
        </p>

        {/* the fan sits here on phones */}
        <div className="pointer-events-none relative -mx-5 mb-4 h-[min(50svh,440px)] lg:hidden">
          <Fan mobile />
        </div>

        <p data-fade className="relative max-w-[36ch] text-[0.95rem] leading-relaxed text-ink-2 lg:mt-10 lg:text-base">
          {intro.support}
        </p>
        <div data-fade className="mt-7">
          <button
            type="button"
            onClick={() => scrollToSection('sorry')}
            className="group inline-flex items-center gap-4 font-serif text-[1.75rem] italic leading-none md:text-[2.1rem]"
          >
            <span className="link-rule pb-1">{intro.cta}</span>
            <span className="grid h-11 w-11 place-items-center rounded-full border border-ink/25 transition-[transform,border-color] duration-700 ease-[var(--ease-out-expo)] group-hover:rotate-90 group-hover:border-ink">
              <Arrow className="h-4 w-4" />
            </span>
          </button>
        </div>
      </div>

      {/* the fan, desktop */}
      <div className="absolute inset-y-0 right-0 hidden w-[47%] lg:block">
        <Fan />
      </div>
    </section>
  )
}

function Fan({ mobile = false }: { mobile?: boolean }) {
  return (
    <div data-fan={mobile ? 'mob' : 'desk'} data-fan-scroll className="absolute inset-0 origin-[50%_150%]">
      <div data-fan-pointer className="absolute inset-0 origin-[50%_150%]">
        {introFan.map((p, i) => {
          const z = 10 - Math.abs(i - MID)
          return (
            <button
              key={p.id}
              type="button"
              data-card
              data-cursor="dekho"
              aria-label={`photo: ${p.alt}`}
              onClick={(e) => openLightbox(introFan, i, e.currentTarget, (i - MID) * 10)}
              className={`pointer-events-auto absolute left-1/2 ${mobile ? 'bottom-[17%] w-[40vw] max-w-[200px] -ml-[min(20vw,100px)]' : 'bottom-[21%] w-[clamp(160px,14vw,236px)] -ml-[clamp(80px,7vw,118px)]'} group`}
              style={{ zIndex: z }}
            >
              <span className="print block aspect-[3/4] transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:-translate-y-[7%] group-hover:scale-[1.03]">
                <Media photo={p} eager sizes={mobile ? '42vw' : '250px'} />
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
