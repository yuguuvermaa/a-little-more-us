import { sections } from '../data/sections'
import { scrollToSection } from './scroll'
import { store } from './store'

export function goTo(index: number, immediate = false) {
  const s = sections[index]
  if (!s) return
  scrollToSection(s.id, immediate)
  if (immediate) store.set({ active: index })
}

export function openMenu() {
  store.set({ menuOpen: true })
}
