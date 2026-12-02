import Lenis from 'lenis'
import { gsap, ScrollTrigger, reducedMotion } from './motion'

let lenis: Lenis | null = null

/* smooth wheel scrolling on desktop; touch stays native so iPhone scrolling feels like iPhone */
export function initScroll() {
  if (reducedMotion()) return
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true, syncTouch: false })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis?.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
}

export function getScroll() {
  return lenis ? lenis.scroll : window.scrollY
}

export function scrollToY(y: number, opts: { immediate?: boolean; duration?: number } = {}) {
  if (lenis) {
    lenis.scrollTo(y, {
      immediate: opts.immediate,
      duration: opts.duration ?? 1.4,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
      force: true,
    })
  } else {
    window.scrollTo({ top: y, behavior: opts.immediate || reducedMotion() ? 'auto' : 'smooth' })
  }
}

export function sectionTop(id: string) {
  const el = document.getElementById(id)
  if (!el) return 0
  return el.getBoundingClientRect().top + window.scrollY
}

export function scrollToSection(id: string, immediate = false) {
  scrollToY(sectionTop(id), { immediate })
}

export function lockScroll(lock: boolean) {
  if (lenis) (lock ? lenis.stop() : lenis.start())
  document.documentElement.style.overflow = lock ? 'hidden' : ''
}
