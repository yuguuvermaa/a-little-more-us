import { useEffect, useRef, useState } from 'react'
import { gsap } from '../lib/motion'
import { useStore } from '../lib/store'
import { goTo, openMenu } from '../lib/nav'
import { sections } from '../data/sections'
import { site } from '../content'
import { Clock } from './ui'

const fmt = (d: Date) => d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }).toLowerCase()

export function Header() {
  const active = useStore((s) => s.active)
  const loaded = useStore((s) => s.loaded)
  const menuOpen = useStore((s) => s.menuOpen)
  const [time, setTime] = useState(() => fmt(new Date()))
  const icon = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const id = window.setInterval(() => setTime(fmt(new Date())), 10000)
    return () => window.clearInterval(id)
  }, [])

  // the little clock in the corner points at where she is
  useEffect(() => {
    const m = icon.current?.querySelector('[data-hand=minute]')
    const h = icon.current?.querySelector('[data-hand=hour]')
    if (!m || !h) return
    gsap.to(m, { rotation: active * 45, svgOrigin: '50 50', duration: 1.2 })
    gsap.to(h, { rotation: active * 45 * (1 / 12) + 300, svgOrigin: '50 50', duration: 1.2 })
  }, [active])

  const s = sections[active]
  return (
    <header
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] text-paper mix-blend-difference transition-opacity duration-1000"
      style={{ opacity: loaded && !menuOpen ? 1 : 0 }}
    >
      <div className="flex items-center justify-between px-4 pt-4 md:px-8 md:pt-6">
        <a
          href="#hello"
          className="eyebrow pointer-events-auto py-2"
          onClick={(e) => {
            e.preventDefault()
            goTo(0)
          }}
        >
          {site.title}
        </a>
        <p className="eyebrow tabular hidden md:block" aria-hidden="true">
          {site.forWhom} &nbsp;·&nbsp; {time}
        </p>
        <button
          type="button"
          data-menu-button
          onClick={openMenu}
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          aria-label={`open the dial. now: ${s.n}, ${s.label}`}
          className="eyebrow pointer-events-auto flex items-center gap-3 py-1"
        >
          <span className="tabular">
            {s.n} <span className="opacity-50">/ 0{sections.length}</span>
          </span>
          <span className="hidden max-w-[14ch] truncate normal-case tracking-normal font-serif text-[1.05rem] italic md:inline">
            {s.label}
          </span>
          <Clock ref={icon} ticks={8} className="h-8 w-8" hourLen={20} minuteLen={34} />
        </button>
      </div>
    </header>
  )
}
