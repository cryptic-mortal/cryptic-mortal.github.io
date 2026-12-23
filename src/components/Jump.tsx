import { useEffect, useRef, useState } from 'react'
import { sections, type SectionId } from '../data/site'
import { useReducedMotion } from '../hooks/useReducedMotion'

type Wipe = 'halftone' | 'arch' | 'tear' | 'wash'
const wipes: Wipe[] = ['halftone', 'arch', 'tear', 'wash']

/** 7 frames held at 12fps. */
const FRAMES = 7
const DURATION = 583
const MIN_GAP_MS = 900

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

function stepped(el: Element, frame: (i: number) => Keyframe) {
  const keyframes = Array.from({ length: FRAMES + 1 }, (_, i) => ({
    ...frame(Math.min(i, FRAMES - 1)),
    offset: i / FRAMES,
    easing: 'step-end',
  }))
  el.animate(keyframes, { duration: DURATION })
}

/** Frames 2 to 5 carry the wipe (167ms to 500ms). */
const progress = (i: number) => ease(Math.min(Math.max((i - 1) / 5, 0), 1))
const wiping = (i: number) => (i >= 2 && i <= 5 ? 1 : 0)

function play(root: HTMLElement, wipe: Wipe) {
  root.querySelectorAll('.jump-slice').forEach((slice, n) => {
    const dir = n % 2 ? 1 : -1
    stepped(slice, (i) => ({ opacity: i < 2 ? 0.7 : 0, transform: `translateX(${dir * (i ? -3 : 5)}vw)` }))
  })
  const el = root.querySelector(`.jump-${wipe}`)
  if (!el) return
  stepped(el, (i) => {
    const p = progress(i)
    if (wipe === 'arch') return { opacity: wiping(i), transform: `scale(${0.25 + p * 1.6})` }
    return { opacity: wiping(i), transform: `translateX(${110 - p * 165}vw)` }
  })
}

const torn = Array.from({ length: 21 }, (_, i) => `${i % 2 ? 22 : 8},${i * 5}`).join(' ')
const tornBack = Array.from({ length: 21 }, (_, i) => `${i % 2 ? 90 : 76},${100 - i * 5}`).join(' ')

export default function Jump({ active }: { active: SectionId }) {
  const root = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const [universe, setUniverse] = useState<SectionId>(active)
  const state = useRef({ shown: active, last: -Infinity })

  useEffect(() => {
    const s = state.current
    if (s.shown === active) return
    const from = sections.findIndex((x) => x.id === s.shown)
    const to = sections.findIndex((x) => x.id === active)
    s.shown = active
    const now = performance.now()
    // Quick clicking never plays more than about one glitch a second.
    if (now - s.last < MIN_GAP_MS) return
    s.last = now
    setUniverse(active)
    if (reduced) {
      document.getElementById(active)?.animate([{ opacity: 0.6 }, { opacity: 1 }], { duration: 200, easing: 'linear' })
    } else if (root.current) {
      play(root.current, wipes[Math.abs(from - to) === 1 ? Math.max(from, to) - 1 : Math.max(to - 1, 0)])
    }
  }, [active, reduced])

  return (
    <div className="jump" data-universe={universe} ref={root} aria-hidden="true">
      {[11, 27, 44, 58, 73, 88].map((top, n) => (
        <span key={top} className="jump-slice" style={{ top: `${top}%`, height: `${2 + (n % 3)}vh` }} />
      ))}
      <div className="jump-wipe jump-halftone">
        <i />
        <i />
        <i />
      </div>
      <svg className="jump-wipe jump-arch" viewBox="0 0 200 200" preserveAspectRatio="none">
        <path stroke="#C2105F" d="M14 200V100a86 86 0 0 1 172 0v100" />
        <path stroke="#FFB81C" d="M30 200V100a70 70 0 0 1 140 0v100" />
        <path stroke="#2A0E3D" d="M45 200V100a55 55 0 0 1 110 0v100" />
      </svg>
      <svg className="jump-wipe jump-tear" viewBox="0 0 100 100" preserveAspectRatio="none">
        <polygon fill="#E4E1DA" stroke="#0D0D0D" strokeWidth="5" points={`${torn} ${tornBack}`} />
      </svg>
      <svg className="jump-wipe jump-wash" viewBox="0 0 100 100" preserveAspectRatio="none" stroke="#FFF7FB" strokeWidth="1.2">
        <path fill="#B79CF0" d="M38 0h45l-6 14 14 9-9 13-20-4-18 8-12-13 9-12z" />
        <path fill="#FFC9DE" d="M22 30l26-5 27 12-5 18 12 12-17 9-4 16-8-12-22 5-19-14 11-13-8-15z" />
        <path fill="#7FE3E0" d="M45 70l21-10 24 9-8 13 9 12-19 6h-8v-9l-5 9-20-8 10-11z" />
      </svg>
    </div>
  )
}
