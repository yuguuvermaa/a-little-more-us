import { useEffect, useRef, useState } from 'react'
import { gsap, useGSAP, reducedMotion } from '../lib/motion'
import { P } from '../data/photos'
import { maanJaa } from '../content'
import { Media } from '../components/ui'

/*
  Our inside joke. "Nahi maanungi" is always a real answer: it never runs away, never gets disabled,
  and nothing is locked behind "theek hai". The bhaav-o-meter just keeps score.
*/
export function MaanJaa() {
  const root = useRef<HTMLElement>(null)
  const photo = useRef<HTMLDivElement>(null)
  const needle = useRef<SVGGElement>(null)
  const [nos, setNos] = useState(0)
  const [yes, setYes] = useState(false)
  const level = yes ? 0 : Math.min(nos, 3)
  const response = yes ? '' : nos > 0 ? maanJaa.responses[(nos - 1) % maanJaa.responses.length] : ''

  useGSAP(
    () => {
      if (reducedMotion()) return
      const q = gsap.utils.selector(root)
      gsap.fromTo(
        q('[data-rise]'),
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1.4, stagger: 0.1, scrollTrigger: { trigger: root.current, start: 'top 65%' } },
      )
      gsap.fromTo(
        photo.current,
        { rotation: -14, yPercent: 12, opacity: 0 },
        { rotation: -4, yPercent: 0, opacity: 1, duration: 1.8, scrollTrigger: { trigger: root.current, start: 'top 65%' } },
      )
    },
    { scope: root },
  )

  // needle: chill on the left, full ananas mode on the right
  useEffect(() => {
    gsap.to(needle.current, {
      rotation: -90 + level * 60,
      svgOrigin: '110 112',
      duration: reducedMotion() ? 0 : 1.3,
      ease: 'elastic.out(1, 0.45)',
    })
  }, [level])

  const onNo = () => {
    setNos((n) => n + 1)
    if (!reducedMotion()) {
      gsap.fromTo(photo.current, { rotation: -4 }, { keyframes: { rotation: [-9, 2, -6, -4] }, duration: 0.6, ease: 'power1.inOut' })
    }
  }
  const onYes = () => setYes(true)
  const again = () => {
    setYes(false)
    setNos(0)
  }

  return (
    <section ref={root} aria-labelledby="maan-title" className="relative overflow-hidden bg-beige px-5 py-[16svh] md:px-8 md:py-[18svh]">
      <div className="mx-auto grid max-w-[1320px] items-center gap-14 lg:grid-cols-12 lg:gap-10">
        {/* the photo: her face before, and after */}
        <div className="order-2 flex justify-center lg:order-1 lg:col-span-5">
          <div ref={photo} className="relative w-[min(68vw,360px)] -rotate-[4deg]">
            <span aria-hidden="true" className="absolute -top-4 left-1/2 z-10 h-8 w-28 -translate-x-1/2 rotate-[3deg] bg-[#f4efe6]/80 shadow-sm" />
            <div className="print relative aspect-[3/4]">
              <div className="relative h-full w-full overflow-hidden">
                <Media photo={P.feb22Laugh} sizes="360px" className="absolute inset-0 transition-opacity duration-1000" style={{ opacity: yes ? 0 : 1 }} />
                <Media photo={P.nov8Saree} sizes="360px" className="absolute inset-0 transition-opacity duration-1000" style={{ opacity: yes ? 1 : 0 }} />
              </div>
            </div>
          </div>
        </div>

        <div className="order-1 lg:order-2 lg:col-span-7">
          <p data-rise className="eyebrow text-muted">
            05 — maan jaa laadle
          </p>
          <p data-rise className="mt-6 font-serif text-[clamp(1.6rem,3vw,2.4rem)] italic text-ink-2">
            {maanJaa.ask}
          </p>
          <h2 id="maan-title" data-rise className="mt-2 font-serif text-[clamp(3rem,8.6vw,7.4rem)] leading-[0.92] tracking-[-0.02em]">
            {maanJaa.big.slice(0, maanJaa.big.lastIndexOf(' ') + 1)}
            <span className="whitespace-nowrap">
            {maanJaa.big.slice(maanJaa.big.lastIndexOf(' ') + 1)}
            <span className="inline-block text-burgundy">
              {maanJaa.stretch.split('').map((c, i) => (
                <span
                  key={i}
                  className="inline-block italic motion-safe:animate-[wobble_1.6s_ease-in-out_infinite]"
                  style={{ animationDelay: `${i * 0.12}s`, animationPlayState: yes ? 'paused' : 'running' }}
                >
                  {c}
                </span>
              ))}
            </span>
            </span>{' '}
            <span className="whitespace-nowrap text-[0.55em] align-middle">{maanJaa.emoji}</span>
          </h2>

          <div data-rise className="mt-10 flex flex-col gap-8 sm:flex-row sm:items-center sm:gap-10">
            <Meter needle={needle} level={level} yes={yes} />
            <div className="min-h-[6.5rem] flex-1" aria-live="polite" aria-atomic="true">
              {yes ? (
                <div key="yes" className="flex items-center gap-4 motion-safe:animate-[rise_1s_var(--ease-out-expo)]">
                  <Pineapple />
                  <p className="font-serif text-[clamp(1.9rem,3.6vw,3rem)] italic leading-[1.05] text-burgundy">{maanJaa.reveal}</p>
                </div>
              ) : (
                <>
                  {response && (
                    <p key={nos} className="font-hand text-[clamp(1.5rem,2.8vw,2.1rem)] leading-tight text-burgundy motion-safe:animate-[rise_0.7s_var(--ease-out-expo)]">
                      {response}
                    </p>
                  )}
                  {nos >= 3 && <p className="mt-2 text-sm text-ink-2">({maanJaa.patience})</p>}
                </>
              )}
            </div>
          </div>

          <div data-rise className="mt-10 flex flex-wrap items-center gap-4">
            {yes ? (
              <button type="button" onClick={again} className="link-rule eyebrow pb-1 text-ink-2">
                {maanJaa.again}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onNo}
                  className="rounded-full border border-ink/70 px-7 py-4 font-serif text-[1.35rem] italic leading-none transition-[transform,background-color,color] duration-300 hover:bg-ink hover:text-paper active:scale-[0.96]"
                >
                  {maanJaa.no}
                </button>
                <button
                  type="button"
                  onClick={onYes}
                  className="rounded-full bg-burgundy px-7 py-4 font-serif text-[1.35rem] italic leading-none text-paper transition-transform duration-300 hover:-translate-y-0.5 active:scale-[0.96]"
                >
                  {maanJaa.yes}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

function Meter({ needle, level, yes }: { needle: React.RefObject<SVGGElement | null>; level: number; yes: boolean }) {
  const ticks = Array.from({ length: 13 }, (_, i) => -180 + i * 15)
  return (
    <figure className="w-[220px] shrink-0">
      <svg viewBox="0 0 220 128" className="w-full text-ink" role="img" aria-label={`${maanJaa.meterName}: ${yes ? maanJaa.meterYes : maanJaa.levels[level]}`}>
        <path d="M 20 112 A 90 90 0 0 1 200 112" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
        <path d="M 155 34.06 A 90 90 0 0 1 200 112" fill="none" stroke="#743449" strokeOpacity="0.5" strokeWidth="3" />
        {ticks.map((a, i) => {
          const r = (a * Math.PI) / 180
          const major = i % 3 === 0
          return (
            <line
              key={a}
              x1={110 + Math.cos(r) * 84}
              y1={112 + Math.sin(r) * 84}
              x2={110 + Math.cos(r) * (major ? 72 : 77)}
              y2={112 + Math.sin(r) * (major ? 72 : 77)}
              stroke="currentColor"
              strokeOpacity={major ? 0.7 : 0.35}
            />
          )
        })}
        <g ref={needle}>
          <line x1="110" y1="112" x2="110" y2="40" stroke="#743449" strokeWidth="1.5" strokeLinecap="round" />
        </g>
        <circle cx="110" cy="112" r="4" fill="currentColor" />
      </svg>
      <figcaption className="mt-2 text-center">
        <span className="eyebrow block text-muted">{maanJaa.meterName}</span>
        <span key={`${level}${yes}`} className="mt-1 block font-hand text-lg text-ink motion-safe:animate-[rise_0.6s_var(--ease-out-expo)]">
          {yes ? maanJaa.meterYes : maanJaa.levels[level]}
        </span>
      </figcaption>
    </figure>
  )
}

/* a little hand-drawn ananas that draws itself */
function Pineapple() {
  const ref = useRef<SVGSVGElement>(null)
  useEffect(() => {
    if (reducedMotion()) return
    gsap.fromTo(
      ref.current!.querySelectorAll('path, line, ellipse'),
      { strokeDashoffset: 1 },
      { strokeDashoffset: 0, duration: 1.6, stagger: 0.05, ease: 'power2.inOut' },
    )
  }, [])
  const hatch = [-3, -2, -1, 0, 1, 2, 3]
  return (
    <svg ref={ref} viewBox="0 0 120 170" className="h-24 w-16 shrink-0 text-burgundy" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <clipPath id="ananas-body">
          <ellipse cx="60" cy="112" rx="31" ry="43" />
        </clipPath>
      </defs>
      {[
        'M60 66 C58 48 59 32 60 12',
        'M57 68 C48 56 40 48 26 40',
        'M63 68 C72 56 80 48 94 40',
        'M58 66 C52 50 46 38 40 24',
        'M62 66 C68 50 74 38 80 24',
      ].map((d) => (
        <path key={d} d={d} pathLength={1} strokeDasharray="1 1" />
      ))}
      <ellipse cx="60" cy="112" rx="32" ry="44" pathLength={1} strokeDasharray="1 1" />
      <g clipPath="url(#ananas-body)" strokeWidth="1.3" strokeOpacity="0.75">
        {hatch.map((k) => (
          <line key={`a${k}`} x1="20" y1={86 + k * 18} x2="100" y2={126 + k * 18} pathLength={1} strokeDasharray="1 1" />
        ))}
        {hatch.map((k) => (
          <line key={`b${k}`} x1="20" y1={126 + k * 18} x2="100" y2={86 + k * 18} pathLength={1} strokeDasharray="1 1" />
        ))}
      </g>
    </svg>
  )
}
