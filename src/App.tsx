import { useEffect } from 'react'
import { ScrollTrigger, useGSAP } from './lib/motion'
import { initScroll } from './lib/scroll'
import { store } from './lib/store'
import { sections } from './data/sections'
import { Loader } from './components/Loader'
import { Header } from './components/Header'
import { DialMenu } from './components/DialMenu'
import { Lightbox } from './components/Lightbox'
import { Cursor } from './components/Cursor'
import { Intro } from './sections/Intro'
import { Sorry } from './sections/Sorry'
import { LittleWorld } from './sections/LittleWorld'
import { LittleThings } from './sections/LittleThings'
import { MaanJaa } from './sections/MaanJaa'
import { Better } from './sections/Better'
import { Dream } from './sections/Dream'
import { Final } from './sections/Final'

export default function App() {
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    initScroll()
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    document.fonts?.ready.then(refresh)
    return () => window.removeEventListener('load', refresh)
  }, [])

  // which stop of the dial she's at
  useGSAP(() => {
    sections.forEach((s, i) => {
      ScrollTrigger.create({
        trigger: `#${s.id}`,
        start: 'top 55%',
        end: 'bottom 55%',
        onToggle: (self) => self.isActive && store.set({ active: i }),
      })
    })
  })

  return (
    <>
      <a href="#sorry" className="sr-only-focusable eyebrow fixed left-4 top-4 z-[95] bg-paper px-3 py-2">
        seedha letter pe chalo
      </a>
      <Loader />
      <Header />
      <main>
        <div id="hello">
          <Intro />
        </div>
        <div id="sorry">
          <Sorry />
        </div>
        <div id="world">
          <LittleWorld />
        </div>
        <div id="things">
          <LittleThings />
        </div>
        <div id="maan-jaa">
          <MaanJaa />
        </div>
        <div id="better">
          <Better />
        </div>
        <div id="dream">
          <Dream />
        </div>
        <div id="one-day">
          <Final />
        </div>
      </main>
      <DialMenu />
      <Lightbox />
      <Cursor />
      <div className="grain" aria-hidden="true" />
    </>
  )
}
