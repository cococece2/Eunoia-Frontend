import { useMemo } from 'react'
import { useI18n } from './i18n'
import { Icon } from './icons'

// Shown when the boat reaches the end of its route: confetti, a congratulations, and two choices.
// onNew  → the sailor picks a new destination.   onEnd → the voyage is finished and the boat rests in the harbor.
// onStay → just closes the message and keeps the boat at the destination.

const COLORS = ['#9AB3CA', '#c49a42', '#8a9a80', '#e8a0a0', '#f2d98a', '#6a8a9a', '#b8a0d0']

export default function Arrival({ place, tagline, accent, nm, days, onNew, onEnd, onStay }: {
  place: string; tagline: string; accent: string; nm: number; days: number
  onNew: () => void; onEnd: () => void; onStay: () => void
}) {
  const { t } = useI18n()
  const pieces = useMemo(() => Array.from({ length: 70 }, (_, i) => ({
    id: i, left: Math.random() * 100, w: 7 + Math.random() * 8, color: COLORS[i % COLORS.length],
    delay: -Math.random() * 6, dur: 4 + Math.random() * 4, rot: Math.random() * 360,
  })), [])
  const btn = { borderRadius: 50, padding: '13px 26px', fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'Quicksand,sans-serif' } as const
  return (
    <div role="dialog" aria-modal="true" aria-label={t('You made it!')}
      style={{ position: 'fixed', inset: 0, zIndex: 300, background: 'rgba(44,74,92,.62)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, overflow: 'hidden' }}>
      <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        {pieces.map(p => <div key={p.id} className="arrive-piece" style={{ left: `${p.left}%`, width: p.w, height: p.w * .6, background: p.color, transform: `rotate(${p.rot}deg)`, animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s` }} />)}
      </div>
      <div style={{ position: 'relative', maxWidth: 470, width: '100%', background: 'linear-gradient(180deg,#fbf8f3,#e8f0f5)', borderRadius: 28, padding: '36px 30px 28px', textAlign: 'center', boxShadow: '0 24px 70px rgba(20,40,55,.4)', border: `2px solid ${accent}55`, animation: 'arrive-pop .6s ease both' }}>
        <div style={{ marginBottom: 6 }}><Icon name="party" size={58} /></div>
        <div style={{ fontSize: 12, letterSpacing: '.2em', textTransform: 'uppercase', fontWeight: 700, color: accent, marginBottom: 10 }}>{t('Journey complete')}</div>
        <h2 className="font-display" style={{ fontSize: 'clamp(26px,5vw,34px)', fontWeight: 400, color: '#2c4a5c', lineHeight: 1.25, marginBottom: 14 }}>
          {t('Congratulations, you made it to {place}!', { place })}
        </h2>
        <p style={{ fontSize: 15, color: '#5a7a8a', lineHeight: 1.7, marginBottom: 6 }}>
          {t('Every task, every kind word to yourself, every brave day carried your boat across {n} nautical miles. Be so proud of how far you have sailed.', { n: Math.round(nm).toLocaleString() })}
        </p>
        <p style={{ fontSize: 13, color: '#8a9aa8', fontStyle: 'italic', marginBottom: 24 }}>{t(tagline)}</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button onClick={onNew} style={{ ...btn, background: '#2c4a5c', color: 'white', border: 'none' }}>
            <Icon name="boat" size={20} /> {t('Start a new journey')}
          </button>
          <button onClick={onEnd} style={{ ...btn, background: 'rgba(255,255,255,.7)', color: '#3a5a72', border: '1.5px solid rgba(154,179,202,.6)' }}>
            {t('End my journey here')}
          </button>
          <button onClick={onStay} style={{ ...btn, background: 'transparent', color: '#7a8a98', border: 'none', fontWeight: 600, padding: '8px' }}>
            {t('Stay a little longer')}
          </button>
        </div>
      </div>
    </div>
  )
}
