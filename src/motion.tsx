// Small animation helpers built on Motion (the library formerly called Framer Motion).
// They all switch themselves off for people whose device is set to "reduce motion",
// which matters for anyone who finds movement uncomfortable.
import { motion, useReducedMotion } from 'motion/react'
import { introOffset } from './fx'
import type { CSSProperties, HTMLAttributes, ReactNode } from 'react'

const ease = [0.22, 1, 0.36, 1] as const

type RevealProps = { children: ReactNode; style?: CSSProperties; className?: string; delay?: number; y?: number }

/** Fades and floats its content up gently the first time it scrolls into view. */
export function Reveal({ children, style, className, delay = 0, y = 64 }: RevealProps) {
  const reduce = useReducedMotion()
  if (reduce) return <div style={style} className={className}>{children}</div>
  return (
    <motion.div
      className={className}
      style={style}
      initial={{ opacity: 0, y, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 1.2, ease, delay }}
    >
      {children}
    </motion.div>
  )
}

/** A card that rises into place (use `index` to stagger a row), lifts on hover and dips when pressed. `calm` turns off the hover and press movement (for big cards full of buttons). */
export function Card({ children, style, className, index = 0, calm = false, ...rest }: {
  children: ReactNode; style?: CSSProperties; className?: string; index?: number; calm?: boolean
} & Omit<HTMLAttributes<HTMLDivElement>, 'style' | 'className' | 'onDrag' | 'onDragStart' | 'onDragEnd' | 'onAnimationStart'>) {
  const reduce = useReducedMotion()
  if (reduce) return <div style={style} className={className} {...rest}>{children}</div>
  return (
    <motion.div
      className={className}
      style={style}
      initial={{ opacity: 0, y: 70, scale: 0.92 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.9, ease, delay: Math.min(index, 8) * 0.12 }}
      whileHover={calm ? undefined : { y: -6, transition: { duration: 0.25 } }}
      whileTap={calm ? undefined : { scale: 0.97 }}
      {...rest}
    >
      {children}
    </motion.div>
  )
}

/** Entrance on page load, one after another. Give each piece a higher `order`. */
export function Enter({ children, style, className, order = 0, as = 'div' }: { children: ReactNode; style?: CSSProperties; className?: string; order?: number; as?: 'div' | 'h1' | 'p' }) {
  const reduce = useReducedMotion()
  const M = motion[as]
  if (reduce) { const Tag = as; return <Tag style={style} className={className}>{children}</Tag> }
  return (
    <M style={style} className={className} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1, ease, delay: 0.2 + order * 0.3 + introOffset }}>
      {children}
    </M>
  )
}
