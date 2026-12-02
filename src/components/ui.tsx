import { forwardRef, useEffect, useRef, type CSSProperties } from 'react'
import type { Photo } from '../data/photos'

/* *stars* in content.ts become italic burgundy */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*[^*]+\*)/g)
  return (
    <>
      {parts.map((p, i) =>
        p.length > 2 && p.startsWith('*') && p.endsWith('*') ? (
          <span key={i} className="em">
            {p.slice(1, -1)}
          </span>
        ) : (
          p
        ),
      )}
    </>
  )
}

interface MediaProps {
  photo: Photo
  sizes?: string
  eager?: boolean
  large?: boolean
  play?: boolean
  className?: string
  style?: CSSProperties
}

/* a photo (with a blurred placeholder) or a short silent live-photo loop */
export function Media({ photo, sizes = '(max-width: 768px) 70vw, 28vw', eager, large, play, className, style }: MediaProps) {
  const vid = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = vid.current
    if (!v) return
    if (play) v.play().catch(() => {})
    else v.pause()
  }, [play])

  if (photo.clip) {
    return (
      <video
        ref={vid}
        className={className}
        style={style}
        src={photo.clip}
        poster={photo.src}
        muted
        playsInline
        loop
        preload="none"
        aria-label={photo.alt}
        disablePictureInPicture
      />
    )
  }
  return (
    <img
      className={className}
      src={large ? photo.srcLg : photo.src}
      srcSet={photo.srcSet}
      sizes={sizes}
      width={photo.w}
      height={photo.h}
      alt={photo.alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      style={{ ...(photo.lqip ? { backgroundImage: `url("${photo.lqip}")` } : null), ...style }}
    />
  )
}

interface ClockProps {
  className?: string
  ticks?: number
  face?: boolean
  hourLen?: number
  minuteLen?: number
  hourWidth?: number
  minuteWidth?: number
  labelledBy?: string
}

/* the one shape the whole site keeps coming back to. Hands point at 12; rotate [data-hand] around "50 50". */
export const Clock = forwardRef<SVGSVGElement, ClockProps>(function Clock(
  { className, ticks = 12, face = true, hourLen = 24, minuteLen = 38, hourWidth = 1.6, minuteWidth = 1 },
  ref,
) {
  return (
    <svg ref={ref} viewBox="0 0 100 100" className={className} aria-hidden="true" overflow="visible">
      {face && (
        <circle cx="50" cy="50" r="48.5" fill="none" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      )}
      {Array.from({ length: ticks }, (_, i) => {
        const a = (i / ticks) * Math.PI * 2
        const major = ticks >= 12 ? i % 3 === 0 : true
        const r1 = 44.5
        const r2 = major ? 39.5 : 42
        return (
          <line
            key={i}
            x1={50 + Math.sin(a) * r1}
            y1={50 - Math.cos(a) * r1}
            x2={50 + Math.sin(a) * r2}
            y2={50 - Math.cos(a) * r2}
            stroke="currentColor"
            strokeOpacity={major ? 0.75 : 0.4}
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        )
      })}
      <line data-hand="hour" x1="50" y1="50" x2="50" y2={50 - hourLen} stroke="currentColor" strokeWidth={hourWidth} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <line data-hand="minute" x1="50" y1="50" x2="50" y2={50 - minuteLen} stroke="currentColor" strokeWidth={minuteWidth} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <circle cx="50" cy="50" r="2" fill="currentColor" />
    </svg>
  )
})

export function preloadImages(urls: string[]) {
  return Promise.all(
    urls.map(
      (u) =>
        new Promise<void>((res) => {
          const i = new Image()
          i.onload = i.onerror = () => res()
          i.src = u
        }),
    ),
  )
}

export function Arrow({ className, dir = 'right' }: { className?: string; dir?: 'right' | 'left' | 'up' | 'down' }) {
  const rot = { right: 0, down: 90, left: 180, up: -90 }[dir]
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" style={{ transform: `rotate(${rot}deg)` }}>
      <path d="M3 12h17M14 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}
