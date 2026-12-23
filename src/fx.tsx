// Gentle page-wide effects, built on Motion. Everything here switches itself off when the device is set to "reduce motion".
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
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
  const opacity = useTransform(scrollY, [0, 600], [1, 0.45])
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
      for (const e of entries) e.target.classList.toggle('hl-in', e.isIntersecting)   // plays again every time it scrolls into view
    }, { threshold: 0.2 })
    const seen = new WeakSet<Element>()
    const scan = () => document.querySelectorAll('h2.font-display').forEach(h => { if (!seen.has(h)) { seen.add(h); h.classList.add('hl'); io.observe(h) } })
    scan()
    const mo = new MutationObserver(scan)
    mo.observe(document.body, { childList: true, subtree: true })

    // 1c) "stacked cards": every section is pinned while the next one slides up over it.
    //     The one underneath sinks back a little. The last one (the call to action) shrinks the most, and the footer
    //     slides over it as frosted glass.
    // Only these sections get slid over by the next one. The sections between them just get the big heading reveal.
    const SLIDE_OVER = new Set(['hero', 'storm', 'chat', 'shore'])
    const ORDER = ['hero', 'destination', 'quests', 'storm', 'letters', 'chat', 'sailor', 'notebook', 'feedback', 'lighthouse', 'shore', 'footer']
    let ticking = false
    const stack = () => {
      ticking = false
      const vh = window.innerHeight
      const els = ORDER.map(id => document.getElementById(id)).filter((e): e is HTMLElement => !!e)
      for (let i = 0; i < els.length - 1; i++) {
        const a = els[i], b = els[i + 1]
        const last = b.id === 'footer'
        // only sections that sit directly above the next one can be slid over (when something else is between them, such as the
        // welcome box for logged-in people, the section underneath would show through the gaps)
        if (!SLIDE_OVER.has(a.id) || a.nextElementSibling !== b) {   // plain section: make sure no pinning or shrinking is left over
          // 'relative' (not static): pinned sections are positioned, and a positioned section paints above a non-positioned one,
          // so every section must be positioned for the later one to cover the earlier one
          a.style.position = 'relative'; a.style.top = ''; a.style.transform = ''; a.style.filter = ''; a.style.borderRadius = ''; a.style.visibility = ''
          b.style.boxShadow = ''; b.style.borderRadius = ''
          continue
        }
        // pin the first section when its bottom reaches the bottom of the screen (or its top, if it is shorter than the screen)
        a.style.position = 'sticky'
        a.style.top = `${Math.min(0, vh - a.offsetHeight)}px`
        if (last) b.style.position = 'relative'   // (the others are set to sticky on their own turn; changing it back and forth would shift them)
        // where the next section starts on the page. offsetTop ignores scaling, so a section shrinking does not disturb its own measurement
        const baseY = b.offsetParent ? b.offsetParent.getBoundingClientRect().top + window.scrollY : 0
        const bTop = baseY + b.offsetTop - window.scrollY      // its distance from the top of the screen
        const q = Math.min(1, Math.max(0, (vh - bTop) / (last ? Math.min(vh, b.offsetHeight + 200) : vh)))   // 0 = next not in view, 1 = covering
        const shrink = last ? 0.12 : 0.05
        a.style.transformOrigin = '50% 100%'
        a.style.transform = q > 0 ? `scale(${(1 - shrink * q).toFixed(4)})` : ''
        a.style.filter = q > 0 ? `brightness(${(1 - (last ? 0.08 : 0.18) * q).toFixed(3)})` : ''
        a.style.borderRadius = q > 0 && last ? `${(36 * q).toFixed(1)}px` : ''
        a.style.visibility = q >= 1 && !last ? 'hidden' : ''   // once the next section fully covers it, stop painting it (so it can never show through)
        b.style.boxShadow = q > 0 && q < 1 && !last ? '0 -24px 60px rgba(44,74,92,.18)' : ''
        b.style.borderRadius = q > 0 && q < 1 && !last ? '28px 28px 0 0' : ''
      }
    }
    const onStack = () => { if (!ticking) { ticking = true; requestAnimationFrame(stack) } }
    stack()
    window.addEventListener('scroll', onStack, { passive: true })
    window.addEventListener('resize', onStack)

    // Links to a section (#destination and so on): sections that are pinned by the stacking effect are not where they normally sit,
    // so work out where the section really starts and scroll there ourselves.
    const onLink = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || a.hasAttribute('data-wipe')) return
      const id = a.getAttribute('href')!.slice(1)
      const el = id ? document.getElementById(id) : null
      if (!el) return
      e.preventDefault()
      window.scrollTo({ top: Math.max(0, naturalTop(el)), behavior: 'smooth' })
      try { history.replaceState(null, '', '#' + id) } catch { /* ignore */ }
    }
    document.addEventListener('click', onLink, true)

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
    return () => { document.removeEventListener('click', onLink, true); window.removeEventListener('scroll', onStack); window.removeEventListener('resize', onStack); io.disconnect(); mo.disconnect(); if (move) window.removeEventListener('pointermove', move); glow?.remove() }
  }, [reduce])
}


// ── Opening animation: logo, then a small frame that grows into the hero ─────────────
// Plays once per browser session (so reloading or navigating does not replay it), and never for "reduce motion".
const LOGO_MS = 1700   // how long the logo shows
const GROW_MS = 1700   // how long the frame takes to grow
const PLAY = typeof window !== 'undefined'
  && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  && (() => { try { return !sessionStorage.getItem('eunora-intro') || /[?&]intro\b/.test(location.search) } catch { return true } })()   // add ?intro to the web address to replay it
if (PLAY) document.documentElement.classList.add('intro')   // hides the hero before the first paint

/** Seconds the hero text should wait before it appears (so it shows while the frame is growing). */
export const introOffset = PLAY ? LOGO_MS / 1000 + 0.5 : 0

export function Intro() {
  const [phase, setPhase] = useState<'logo' | 'grow' | 'done'>(PLAY ? 'logo' : 'done')
  useEffect(() => {
    if (!PLAY) return
    try { sessionStorage.setItem('eunora-intro', '1') } catch { /* ignore */ }
    const html = document.documentElement
    html.classList.add('intro')   // (re-added in case React runs this effect twice in development)
    const end = () => { html.classList.remove('intro', 'intro-grow'); setPhase('done') }
    const grow = () => { html.classList.remove('intro'); html.classList.add('intro-grow'); setPhase('grow') }
    const t1 = setTimeout(grow, LOGO_MS)
    const t2 = setTimeout(end, LOGO_MS + GROW_MS + 100)
    const skip = () => { clearTimeout(t1); clearTimeout(t2); end() }
    window.addEventListener('keydown', skip)
    window.addEventListener('pointerdown', skip)
    return () => { clearTimeout(t1); clearTimeout(t2); window.removeEventListener('keydown', skip); window.removeEventListener('pointerdown', skip); html.classList.remove('intro', 'intro-grow') }
  }, [])
  if (phase === 'done') return null
  const letters = 'Eunora'.split('')
  return (
    <div aria-hidden="true" style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
      <motion.div
        initial={{ opacity: 1, scale: 1 }}
        animate={phase === 'grow' ? { opacity: 0, scale: 0.85, y: -10 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, color: '#2c4a5c' }}>
        <motion.svg width="64" height="72" viewBox="0 0 32 36" fill="none" stroke="#2c4a5c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          initial={{ y: -22, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
          <motion.circle cx="16" cy="6" r="3.2" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.1 }} />
          <motion.path d="M16 9.2 V32" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.3 }} />
          <motion.path d="M10 15 H22" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, delay: 0.7 }} />
          <motion.path d="M4 24 C4 30 9 33 16 33 C23 33 28 30 28 24 M4 24 L7 26.500 M28 24 L25 26.500" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, delay: 0.5 }} />
        </motion.svg>
        <div className="font-display" style={{ fontSize: 'clamp(40px,8vw,64px)', fontWeight: 400, letterSpacing: '.04em', display: 'flex' }}>
          {letters.map((c, i) => (
            <motion.span key={i} initial={{ y: 26, opacity: 0, filter: 'blur(6px)' }} animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
              transition={{ duration: 0.8, delay: 0.7 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}>{c}</motion.span>
          ))}
        </div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.7 }} transition={{ duration: 0.8, delay: 1.2 }}
          style={{ fontSize: 12, letterSpacing: '.3em', textTransform: 'uppercase', fontWeight: 700, color: '#5a7a92' }}>Still Sailing</motion.div>
      </motion.div>
    </div>
  )
}


/**
 * A menu link: jump straight to the section (no visible scrolling, the menu is still covering the page),
 * then the section wipes in diagonally and its title un-blurs.
 */
export function revealSection(href: string) {
  if (typeof window === 'undefined') return
  const el = document.querySelector<HTMLElement>(href)
  if (!el) return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!reduce) { el.classList.remove('page-in'); void el.offsetWidth; el.classList.add('page-in') }   // starts hidden, wipes in after a short delay
  if (!reduce) document.documentElement.classList.add('wiping')   // hides the other sections so only a plain background shows behind the wipe
  window.scrollTo({ top: Math.max(0, naturalTop(el)), behavior: 'instant' as ScrollBehavior })
  try { history.replaceState(null, '', href) } catch { /* ignore */ }
  setTimeout(() => { el.classList.remove('page-in'); document.documentElement.classList.remove('wiping') }, 1900)
}

/** Where a section starts on the page when it is not pinned or shrunk by the stacking effect. */
export function naturalTop(el: HTMLElement) {
  const { position, transform, top } = el.style
  el.style.position = 'relative'; el.style.transform = 'none'; el.style.top = 'auto'
  const y = el.getBoundingClientRect().top + window.scrollY
  el.style.position = position; el.style.transform = transform; el.style.top = top
  return y
}


/* ── Odometer: numbers whose digits roll like a counter. Counts up the first time it scrolls into view, then rolls on every change. ── */
const withCommas = (digits: string) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',')

export function Odometer({ value, style }: { value: number; style?: CSSProperties }) {
  const reduce = useReducedMotion()
  const target = Math.max(0, Math.round(Number.isFinite(value) ? value : 0))
  const [shown, setShown] = useState(reduce ? target : 0)
  const shownRef = useRef(shown); shownRef.current = shown
  const ref = useRef<HTMLSpanElement>(null)

  // Plain text that counts up (or down) to the new value, so it always looks exactly like the text around it
  useEffect(() => {
    if (reduce) { setShown(target); return }
    let raf = 0, io: IntersectionObserver | undefined
    const run = () => {
      const from = shownRef.current, t0 = performance.now(), dur = Math.min(1600, 700 + Math.abs(target - from) * 4)
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / dur)
        setShown(Math.round(from + (target - from) * (1 - Math.pow(1 - p, 3))))
        if (p < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) run()
    else { io = new IntersectionObserver(es => { if (es[0].isIntersecting) run(); else { cancelAnimationFrame(raf); setShown(0) } }, { threshold: 0.2 }); io.observe(el) }
    return () => { io?.disconnect(); cancelAnimationFrame(raf) }
  }, [target, reduce])

  return <span ref={ref} aria-label={withCommas(String(target))} style={style}>{withCommas(String(shown))}</span>
}

/** Turns a translated sentence into text with rolling numbers. Call t() with the marker as the value, e.g. t('{n} to go', { n: '§n§' }), then pass the result here. */
export const mark = (name: string) => `§${name}§`
export function NumText({ text, nums }: { text: string; nums: Record<string, number> }) {
  const parts = text.split(/§(\w+)§/)
  return <>{parts.map((p, i) => (i % 2 ? (p in nums ? <Odometer key={i} value={nums[p]} /> : p) : p))}</>
}

/* ── Confetti: a little burst from a point on the screen (x, y in viewport pixels). ── */
const CONFETTI_COLORS = ['#9AB3CA', '#c49a42', '#f0d080', '#6a9a82', '#e0894a', '#ffffff', '#7a9ab0']
export function burstConfetti(x?: number, y?: number, count = 34) {
  if (typeof document === 'undefined') return
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  const cx = x ?? innerWidth / 2, cy = y ?? innerHeight / 2
  const layer = document.createElement('div')
  layer.setAttribute('aria-hidden', 'true')
  layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9999;overflow:hidden'
  document.body.appendChild(layer)
  let left = count
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div')
    const size = 6 + Math.random() * 6
    const round = Math.random() < 0.3
    p.style.cssText = `position:absolute;left:${cx}px;top:${cy}px;width:${size}px;height:${round ? size : size * 0.55}px;border-radius:${round ? '50%' : '2px'};background:${CONFETTI_COLORS[i % CONFETTI_COLORS.length]}`
    layer.appendChild(p)
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.25   // mostly upwards, fanning out
    const speed = 160 + Math.random() * 260
    const dx = Math.cos(angle) * speed, up = Math.sin(angle) * speed
    const fall = 220 + Math.random() * 260
    const spin = (Math.random() - 0.5) * 900
    const anim = p.animate([
      { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
      { transform: `translate(${dx * 0.7}px,${up}px) rotate(${spin * 0.5}deg)`, opacity: 1, offset: 0.4, easing: 'ease-in' },
      { transform: `translate(${dx}px,${up + fall}px) rotate(${spin}deg)`, opacity: 0 },
    ], { duration: 1100 + Math.random() * 700, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' })
    anim.onfinish = () => { if (--left === 0) layer.remove() }
  }
  setTimeout(() => layer.remove(), 2600)
}


/* ── Floating gallery: as you scroll, the items fly in along a circle and settle around the content in the middle. ──
   Only the first few items are shown (6 on a computer, 4 on a phone), so it never gets crowded however many there are. */
const WIDE_SLOTS = [[-.95, -.75], [.95, -.75], [-1.05, .55], [1.05, .55], [-.42, 1.05], [.42, 1.05]]   // [x, y] as a share of the ring size
const FEW_SLOTS = [[-.95, -.3], [.95, -.3], [-.5, 1], [.5, 1]]
const PHONE_SLOTS = [[-.6, -1], [.6, -1], [-.6, 1], [.6, 1]]
const clamp01 = (v: number) => Math.max(0, Math.min(1, v))

export function useGalleryCount() {
  const [n, setN] = useState(() => (typeof innerWidth !== 'undefined' && innerWidth < 640 ? 4 : 6))
  useEffect(() => { const f = () => setN(innerWidth < 640 ? 4 : 6); f(); addEventListener('resize', f); return () => removeEventListener('resize', f) }, [])
  return n
}

export function FloatingGallery<T extends { id: number | string }>({ items, render, children }: { items: T[]; render: (item: T) => ReactNode; children: ReactNode }) {
  const reduce = useReducedMotion()
  const zone = useRef<HTMLDivElement>(null)
  const els = useRef<(HTMLDivElement | null)[]>([])
  const [box, setBox] = useState({ w: typeof innerWidth !== 'undefined' ? innerWidth : 1200, h: typeof innerHeight !== 'undefined' ? innerHeight : 800 })
  useEffect(() => { const f = () => setBox({ w: innerWidth, h: innerHeight }); addEventListener('resize', f); return () => removeEventListener('resize', f) }, [])
  const phone = box.w < 640
  const shown = items.slice(0, phone ? 4 : 6)
  const slots = phone ? PHONE_SLOTS : shown.length <= 4 ? FEW_SLOTS : WIDE_SLOTS
  const { scrollYProgress } = useScroll({ target: zone, offset: ['start start', 'end end'] })

  const rx = phone ? box.w * 0.27 : Math.min(box.w * 0.4, 520)
  const ry = phone ? Math.min(box.h * 0.3, 230) : Math.min(box.h * 0.3, 250)
  const size = phone ? 0.55 : box.w < 1000 ? 0.75 : 0.9

  useEffect(() => {
    if (reduce) return
    const apply = (p: number) => {
      shown.forEach((_, i) => {
        const el = els.current[i]; const slot = slots[i]
        if (!el || !slot) return
        const q0 = clamp01((p - i * 0.05) / 0.5), q = 1 - Math.pow(1 - q0, 3)
        const tx = slot[0] * rx, ty = slot[1] * ry
        const ang = Math.atan2(ty, tx) - (1 - q) * 1.9, rad = Math.hypot(tx, ty) * (1 + (1 - q) * 0.5)
        const x = Math.cos(ang) * rad, y = Math.sin(ang) * rad
        el.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(size * (0.45 + 0.55 * q)).toFixed(3)}) rotate(${((1 - q) * -35).toFixed(1)}deg)`
        el.style.opacity = String(q)
        el.style.pointerEvents = q > 0.9 ? 'auto' : 'none'
      })
    }
    apply(scrollYProgress.get())
    return scrollYProgress.on('change', apply)
  }, [reduce, shown.length, rx, ry, size, phone, scrollYProgress]) // eslint-disable-line react-hooks/exhaustive-deps

  if (reduce) {
    return (
      <div style={{ position: 'relative', zIndex: 2, padding: '0 0 20px' }}>
        <div style={{ maxWidth: 520, margin: '0 auto', textAlign: 'center' }}>{children}</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 28, marginTop: 36 }}>
          {shown.map(it => <div key={it.id} style={{ width: 140 }}>{render(it)}</div>)}
        </div>
      </div>
    )
  }
  return (
    <div ref={zone} style={{ position: 'relative', height: '230vh', zIndex: 2 }}>
      <div style={{ position: 'sticky', top: 0, height: '100vh', minHeight: 560, overflow: 'hidden' }}>
        {shown.map((it, i) => (
          <div key={it.id} ref={e => { els.current[i] = e }}
            style={{ position: 'absolute', left: '50%', top: '50%', width: 140, opacity: 0, zIndex: 2, willChange: 'transform, opacity', transformOrigin: '50% 50%' }}>
            {render(it)}
          </div>
        ))}
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 3, pointerEvents: 'none' }}>
          <div style={{ maxWidth: phone ? 300 : 460, textAlign: 'center', pointerEvents: 'auto', padding: '0 8px' }}>{children}</div>
        </div>
      </div>
    </div>
  )
}
