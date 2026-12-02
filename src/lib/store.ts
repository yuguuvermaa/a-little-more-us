import { useSyncExternalStore } from 'react'
import type { Photo } from '../data/photos'

export interface LightboxState {
  items: Photo[]
  index: number
  from?: { rect: DOMRect; rotation: number }
}

interface State {
  loaded: boolean
  active: number
  menuOpen: boolean
  lightbox: LightboxState | null
}

let state: State = { loaded: false, active: 0, menuOpen: false, lightbox: null }
const listeners = new Set<() => void>()

export const store = {
  get: () => state,
  set(patch: Partial<State>) {
    state = { ...state, ...patch }
    listeners.forEach((l) => l())
  },
  subscribe(l: () => void) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
}

export function useStore<T>(select: (s: State) => T): T {
  return useSyncExternalStore(store.subscribe, () => select(state), () => select(state))
}

export function openLightbox(items: Photo[], index: number, fromEl?: HTMLElement | null, rotation = 0) {
  store.set({
    lightbox: { items, index, from: fromEl ? { rect: fromEl.getBoundingClientRect(), rotation } : undefined },
  })
}
