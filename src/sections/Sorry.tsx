import { useRef } from 'react'
import { gsap, useGSAP, reducedMotion } from '../lib/motion'
import { sorry } from '../content'
import { Rich } from '../components/ui'

/* the letter. Set like a page, read at her pace: each paragraph brightens as she reaches it. */
export function Sorry() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      if (reducedMotion()) return
      const q = gsap.utils.selector(root)
      q('[data-para]').forEach((p) => {
        gsap.fromTo(
          p,
          { opacity: 0.12, y: 22 },
          { opacity: 1, y: 0, ease: 'none', scrollTrigger: { trigger: p, start: 'top 90%', end: 'top 62%', scrub: true } },
        )
      })
      gsap.fromTo(
        q('[data-heading] > *'),
        { yPercent: 40, opacity: 0, rotation: -5, transformOrigin: '0% 100%' },
        { yPercent: 0, opacity: 1, rotation: 0, duration: 1.6, stagger: 0.12, scrollTrigger: { trigger: root.current, start: 'top 70%' } },
      )
      gsap.fromTo(
        q('[data-sign]'),
        { clipPath: 'inset(-30% 100% -30% 0%)' },
        { clipPath: 'inset(-30% -10% -30% 0%)', duration: 2.2, ease: 'power2.inOut', scrollTrigger: { trigger: q('[data-sign]')[0], start: 'top 85%' } },
      )
    },
    { scope: root },
  )

  return (
    <section ref={root} aria-labelledby="sorry-title" className="relative px-5 py-[16svh] md:px-8 md:py-[22svh]">
      <div className="mx-auto grid max-w-[1320px] gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-[24svh]">
            <p className="eyebrow text-muted">02 — a little sorry</p>
            <h2 id="sorry-title" data-heading className="mt-6 font-serif text-[clamp(3rem,7.4vw,6rem)] leading-[0.92] tracking-[-0.015em]">
              <span className="block">{sorry.heading.slice(0, sorry.heading.lastIndexOf(',') + 1)}</span>
              <span className="block italic text-burgundy">{sorry.heading.slice(sorry.heading.lastIndexOf(',') + 1).trim()}</span>
            </h2>
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7 lg:pt-[18svh]">
          <div className="space-y-[1.05em] font-serif text-[clamp(1.4rem,2.3vw,1.85rem)] leading-[1.42] text-ink text-pretty">
            {sorry.paragraphs.map((p, i) => (
              <p key={i} data-para>
                <Rich text={p} />
              </p>
            ))}
          </div>
          <p data-sign className="mt-12 font-sign text-[clamp(3.2rem,7vw,4.75rem)] leading-none text-burgundy">
            {sorry.signature}
          </p>
        </div>
      </div>
    </section>
  )
}
