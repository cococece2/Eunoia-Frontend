// Gentle page-wide effects, built on Motion. Everything here switches itself off when the device is set to "reduce motion".
import { useEffect, type CSSProperties, type ReactNode } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'

/** Wrap hero decorations in this and they drift at their own speed as you scroll (a depth effect). Positive speed = lags behind the page. */
export function Drift({ speed, children, style }: { speed: number; children: ReactNode; style?: CSSProperties }) {
  const reduce = useReducedMotion()
  const { scrollY } = useScroll()
  const y = useTransform(scrollY, [0, 900], [0, 900 * speed])
  if (reduce) return <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', ...style }}>{children}</div>
  return <motion.div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', y, ...style }}>{children}</motion.div>
}

/** The hero text slowly fades and lifts away as you scroll down. */
export function HeroFade({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  const reduce = useReducedMotion()
  const { scrollY } = useScroll()
  const y = useTransform(scrollY, [0, 600], [0, 90])
  const opacity = useTransform(scrollY, [0, 520], [1, 0.15])
  if (reduce) return <div style={style}>{children}</div>
  return <motion.div style={{ ...style, y, opacity }}>{children}</motion.div>
}

/** A little boat that sails along the bottom edge of the top bar while you scroll down the page. */
export function ScrollBoat() {
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const p = useSpring(scrollYProgress, { stiffness: 70, damping: 24, mass: 0.6 })
  const left = useTransform(p, v => `calc(${(v * 100).toFixed(2)}% - ${(v * 28).toFixed(1)}px)`)
  const line = useTransform(p, v => `${(v * 100).toFixed(2)}%`)
  if (reduce) return null
  return (
    <div aria-hidden="true" className="scroll-boat" style={{ position: 'fixed', top: 57, left: 0, right: 0, height: 0, zIndex: 51, pointerEvents: 'none' }}>
      {/* the wake: a thin line that fills up behind the boat */}
      <motion.div style={{ position: 'absolute', top: 0, left: 0, height: 2, width: line, background: 'linear-gradient(90deg,rgba(154,179,202,0),rgba(122,154,176,.55))', borderRadius: 2 }} />
      <motion.div style={{ position: 'absolute', top: -20, left }}>
        <svg className="boat-bob" width="28" height="21" viewBox="0 0 34 26">
          <path d="M16 2 L16 16 L5 16 Z" fill="#ffffff" stroke="#7a9ab0" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M18 5 L18 16 L28 16 Z" fill="#f0e0a0" stroke="#c49a42" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M3 18 H31 L27 24 H8 Z" fill="#7a9ab0" />
        </svg>
      </motion.div>
    </div>
  )
}

/**
 * Page-wide effects:
 *  - headings (h2) slide up from behind a mask when they scroll into view
 *  - cards tilt a little toward the mouse and get a soft glow under it
 *  - a faint light follows the mouse
 */
export function useSiteFx() {
  const reduce = useReducedMotion()
  useEffect(() => {
    if (reduce) return
    // 1) headings
    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('hl-in'); io.unobserve(e.target) }
    }, { threshold: 0.2 })
    const seen = new WeakSet<Element>()
    const scan = () => document.querySelectorAll('h2.font-display').forEach(h => { if (!seen.has(h)) { seen.add(h); h.classList.add('hl'); io.observe(h) } })
    scan()
    const mo = new MutationObserver(scan)
    mo.observe(document.body, { childList: true, subtree: true })

    // 2) card tilt + glow, and 3) the mouse light (only for real mice, not touch screens)
    const fine = window.matchMedia('(pointer: fine)').matches
    let glow: HTMLDivElement | null = null
    let move: ((e: PointerEvent) => void) | null = null
    if (fine) {
      glow = document.createElement('div')
      glow.className = 'mouse-glow'
      document.body.appendChild(glow)
      let raf = 0, tx = 0, ty = 0
      move = (e: PointerEvent) => {
        tx = e.clientX; ty = e.clientY
        if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (glow) { glow.style.transform = `translate(${tx - 210}px,${ty - 210}px)`; glow.style.opacity = '1' } })
        const card = (e.target as Element | null)?.closest?.('.res-card, .dest-card') as HTMLElement | null
        if (card) {
          const r = card.getBoundingClientRect()
          const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height
          card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`)
          card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`)
          card.style.setProperty('--rx', `${((0.5 - y) * 4).toFixed(2)}deg`)
          card.style.setProperty('--ry', `${((x - 0.5) * 5).toFixed(2)}deg`)
        }
      }
      window.addEventListener('pointermove', move, { passive: true })
    }
    return () => { io.disconnect(); mo.disconnect(); if (move) window.removeEventListener('pointermove', move); glow?.remove() }
  }, [reduce])
}
