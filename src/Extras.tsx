import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { supabase } from './lib/supabase'
import { useI18n } from './i18n'
import { ABOUT, PRIVACY, TERMS, RULES } from './about'
import { Card } from './motion'

/* ── A small banner from the admin "Announcements" tab ── */
export function AnnouncementBanner() {
  const [a, setA] = useState<{ id: number; message: string; kind: string } | null>(null)
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    if (!supabase) return
    let alive = true
    const load = () => supabase!.from('announcements').select('id,message,kind').order('created_at', { ascending: false }).limit(1)
      .then(({ data }: { data: { id: number; message: string; kind: string }[] | null }) => {
        if (!alive) return
        const row = data?.[0] ?? null
        let closed = false
        try { closed = !!row && sessionStorage.getItem('eunora-ann') === String(row.id) } catch { /* ignore */ }
        setA(row); setHidden(closed)
      }, () => {})
    load()
    const t = setInterval(load, 120000)
    return () => { alive = false; clearInterval(t) }
  }, [])
  if (!a || hidden) return null
  const warn = a.kind === 'warn'
  return createPortal(
    <div role="status" style={{ position: 'fixed', left: '50%', bottom: 16, transform: 'translateX(-50%)', zIndex: 120, maxWidth: 'min(560px,calc(100vw - 24px))', display: 'flex', alignItems: 'center', gap: 12,
      background: warn ? 'rgba(250,240,214,.96)' : 'rgba(236,244,250,.96)', color: warn ? '#6a4a10' : '#2c4a5c', border: `1.5px solid ${warn ? 'rgba(196,154,66,.55)' : 'rgba(154,179,202,.6)'}`,
      borderRadius: 18, padding: '12px 14px 12px 18px', boxShadow: '0 12px 34px rgba(44,74,92,.22)', backdropFilter: 'blur(10px)', fontSize: 14, lineHeight: 1.5 }}>
      <span style={{ flex: 1 }}>{a.message}</span>
      <button aria-label="Close" onClick={() => { setHidden(true); try { sessionStorage.setItem('eunora-ann', String(a.id)) } catch { /* ignore */ } }}
        style={{ border: 'none', background: 'rgba(44,74,92,.1)', color: 'inherit', width: 28, height: 28, borderRadius: '50%', cursor: 'pointer', flexShrink: 0 }}>✕</button>
    </div>, document.body)
}

/* ── "This helped me" hearts on letters ── */
export const letterKey = (id: number) => (id >= 1000 ? `u${id - 1000}` : `s${id}`)
export type Hearts = { count: (id: number) => number; mine: (id: number) => boolean; toggle: (id: number) => void }

export function useHearts(loggedIn: boolean, onLogin: () => void): Hearts {
  const [map, setMap] = useState<Record<string, { n: number; mine: boolean }>>({})
  const load = useCallback(async () => {
    if (!supabase) return
    const { data } = await supabase.rpc('letter_heart_counts')
    const m: Record<string, { n: number; mine: boolean }> = {}
    ;(data as { letter_key: string; hearts: number; mine: boolean }[] | null)?.forEach(r => { m[r.letter_key] = { n: Number(r.hearts), mine: !!r.mine } })
    setMap(m)
  }, [])
  useEffect(() => { load() }, [load, loggedIn])
  return {
    count: id => map[letterKey(id)]?.n ?? 0,
    mine: id => !!map[letterKey(id)]?.mine,
    toggle: async id => {
      if (!loggedIn) { onLogin(); return }
      const k = letterKey(id), cur = map[k] ?? { n: 0, mine: false }
      setMap(m => ({ ...m, [k]: { n: Math.max(0, cur.n + (cur.mine ? -1 : 1)), mine: !cur.mine } }))
      if (supabase) { const { error } = await supabase.rpc('toggle_letter_heart', { p_key: k }); if (error) load() }
    },
  }
}

export function HeartButton({ id, hearts }: { id: number; hearts: Hearts }) {
  const { t } = useI18n()
  const mine = hearts.mine(id), n = hearts.count(id)
  return (
    <button onClick={e => { e.stopPropagation(); hearts.toggle(id) }} aria-pressed={mine}
      style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: mine ? 'rgba(200,90,100,.12)' : 'rgba(58,42,26,.06)', color: mine ? '#a04050' : '#7a6040', border: `1.5px solid ${mine ? 'rgba(200,90,100,.4)' : 'rgba(154,128,80,.3)'}`, borderRadius: 50, padding: '8px 18px', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
      <span style={{ fontSize: 16 }}>{mine ? '♥' : '♡'}</span> {t('This helped me')}{n > 0 && <span style={{ opacity: .8 }}>· {n}</span>}
    </button>
  )
}

/* ── Starter lines for people who do not know how to begin a letter ── */
export const LETTER_PROMPTS = [
  'One thing I wish someone had told me…',
  'The hardest part was…',
  'Something small that helped me was…',
  'If you are reading this today, I want you to know…',
  'A moment I felt proud of myself…',
  'What I would say to the version of me who was just starting out…',
]

/* ── For family and friends (a tab in the Lighthouse) ── */
export function FamilyGuide() {
  const { t } = useI18n()
  const block = (title: string, items: string[]) => (
    <Card calm index={0} style={{ background: 'rgba(255,255,255,.75)', borderRadius: 20, padding: '20px 22px', border: '1.5px solid rgba(154,179,202,.3)' }}>
      <div style={{ fontWeight: 800, fontSize: 16, color: '#2c4a5c', marginBottom: 10 }}>{t(title)}</div>
      <ul style={{ margin: 0, paddingLeft: 20, color: '#4a6a82', fontSize: 14, lineHeight: 1.75 }}>{items.map(i => <li key={i} style={{ marginBottom: 4 }}>{t(i)}</li>)}</ul>
    </Card>
  )
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <p style={{ margin: 0, fontSize: 15, color: '#4a6a82', lineHeight: 1.75 }}>{t('If someone you love might be struggling with food, you are not alone, and you did not cause this. You do not need the perfect words. Showing up calmly matters more.')}</p>
      {block('What can help', [
        'Pick a calm, private moment and say what you have noticed, kindly and without blame. "I have noticed you seem stressed around meals, and I care about you."',
        'Listen more than you talk. You do not need to fix it or win an argument.',
        'Tell them you are on their side and that asking for help is brave.',
        'Offer to help them find a doctor, school counselor or helpline, and offer to go along.',
        'Keep meals and family time as normal and low pressure as you can.',
        'Look after yourself too. Supporting someone is tiring, and you can ask for help as well.',
      ])}
      {block('What usually does not help', [
        'Commenting on their weight, body, shape or how much they eat, even as a compliment.',
        'Forcing, bargaining with or watching every bite. It tends to increase fear and secrecy.',
        'Blaming yourself, them or anyone else.',
        'Waiting until they look "sick enough". Early help works best.',
        'Promising to keep it a secret if their health or safety is at risk.',
      ])}
      {block('When to get help right away', [
        'They faint, have chest pain, a very slow or irregular heartbeat, or cannot keep anything down: call your local emergency number.',
        'They talk about wanting to die or hurting themselves: stay with them and use the Get Help Now tab for crisis lines.',
        'Otherwise, book a doctor visit soon. A doctor can check their health and point to specialist eating-disorder care.',
      ])}
      <p style={{ margin: 0, fontSize: 13, color: '#6a8a98', lineHeight: 1.7 }}>{t('Eating-disorder charities have guides and parent communities, such as F.E.A.S.T. (feast-ed.org) and Beat in the UK (beateatingdisorders.org.uk). This page is general information, not medical advice, and does not replace a professional.')}</p>
    </div>
  )
}

/* ── About and Privacy pages (open from the footer) ── */
export type InfoKind = 'about' | 'privacy' | 'terms' | 'rules'
export const openInfo = (which: InfoKind) => window.dispatchEvent(new CustomEvent('eunora-info', { detail: which }))

type DocData = { title: string; intro: string; items: [string, string][] }
function Doc({ doc }: { doc: DocData }) {
  const { t } = useI18n()
  return <>
    <h2 className="font-display" style={{ fontSize: 30, fontWeight: 400, color: '#2c4a5c', margin: '0 0 12px' }}>{t(doc.title)}</h2>
    <p style={{ margin: '0 0 16px', fontSize: 15, lineHeight: 1.75, color: '#4a6a82' }}>{t(doc.intro)}</p>
    {doc.items.map(([h, b]) => <div key={h} style={{ marginBottom: 14 }}><div style={{ fontWeight: 800, color: '#2c4a5c', marginBottom: 4 }}>{t(h)}</div><div style={{ fontSize: 14.5, lineHeight: 1.7, color: '#4a6a82' }}>{t(b)}</div></div>)}
  </>
}

/* ── Crew rules: must be agreed once before the first chat message or letter ── */
let rulesCache: boolean | null = null
export async function rulesAccepted(): Promise<boolean> {
  if (rulesCache) return true
  try {
    if (supabase) { const { data } = await supabase.auth.getUser(); if (data?.user?.user_metadata?.rules_ok) { rulesCache = true; return true } return false }
    return localStorage.getItem('eunora-rules') === '1'
  } catch { return false }
}
export async function acceptRules() {
  rulesCache = true
  try { localStorage.setItem('eunora-rules', '1') } catch { /* ignore */ }
  try { await supabase?.auth.updateUser({ data: { rules_ok: true } }) } catch { /* ignore */ }
}
export function RulesModal({ onAgree, onClose }: { onAgree: () => void; onClose: () => void }) {
  const { t } = useI18n()
  const [ok, setOk] = useState(false)
  return createPortal(
    <div role="dialog" aria-modal="true" onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 350, background: 'rgba(44,74,92,.6)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div onClick={e => e.stopPropagation()} style={{ background: '#f8f3ee', borderRadius: 24, width: 'min(600px,100%)', maxHeight: '90vh', overflowY: 'auto', padding: '26px 28px' }}>
        <Doc doc={RULES} />
        <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', margin: '18px 0 14px', fontSize: 14, lineHeight: 1.55, color: '#3a5a6c', cursor: 'pointer' }}>
          <input type="checkbox" checked={ok} onChange={e => setOk(e.target.checked)} style={{ marginTop: 3, width: 18, height: 18 }} />
          <span>{t("I have read the crew rules and I agree to follow them. I also agree to the")} <button type="button" onClick={() => openInfo('terms')} style={{ border: 'none', background: 'none', padding: 0, color: '#3a6a8c', textDecoration: 'underline', cursor: 'pointer', font: 'inherit' }}>{t("Terms of use")}</button>.</span>
        </label>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button disabled={!ok} onClick={onAgree} style={{ border: 'none', borderRadius: 50, padding: '12px 26px', background: ok ? '#6a8a78' : '#c9d3d6', color: 'white', fontWeight: 700, cursor: ok ? 'pointer' : 'not-allowed' }}>{t("I agree")}</button>
          <button onClick={onClose} style={{ border: 'none', borderRadius: 50, padding: '12px 22px', background: 'transparent', color: '#6a8a98', fontWeight: 700, cursor: 'pointer' }}>{t("Not now")}</button>
        </div>
      </div>
    </div>, document.body)
}

export function InfoModals() {
  const { t } = useI18n()
  const [which, setWhich] = useState<InfoKind | null>(null)
  useEffect(() => {
    const h = (e: Event) => setWhich((e as CustomEvent).detail)
    window.addEventListener('eunora-info', h)
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setWhich(null) }
    window.addEventListener('keydown', k)
    return () => { window.removeEventListener('eunora-info', h); window.removeEventListener('keydown', k) }
  }, [])
  if (!which) return null
  const p = (s: string) => <p key={s} style={{ margin: '0 0 14px', fontSize: 15, lineHeight: 1.75, color: '#4a6a82' }}>{t(s)}</p>
  return createPortal(
    <div role="dialog" aria-modal="true" onClick={() => setWhich(null)} style={{ position: 'fixed', inset: 0, zIndex: 300, background: 'rgba(44,74,92,.55)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div onClick={e => e.stopPropagation()} style={{ background: '#f8f3ee', borderRadius: 24, width: 'min(640px,100%)', maxHeight: '88vh', overflowY: 'auto', padding: '28px 30px', boxShadow: '0 30px 80px rgba(20,40,60,.4)', position: 'relative' }}>
        <button onClick={() => setWhich(null)} aria-label={t('Close')} style={{ position: 'absolute', top: 14, right: 16, width: 34, height: 34, borderRadius: '50%', border: 'none', background: 'rgba(154,179,202,.25)', color: '#3a5a72', fontSize: 17, cursor: 'pointer' }}>✕</button>
        {which === 'about' ? <>
          <h2 className="font-display" style={{ fontSize: 30, fontWeight: 400, color: '#2c4a5c', margin: '0 0 16px' }}>{t(ABOUT.title)}</h2>
          {ABOUT.paragraphs.map(p)}{p(ABOUT.team)}{p(ABOUT.funding)}
        </> : <Doc doc={which === 'privacy' ? PRIVACY : which === 'terms' ? TERMS : RULES} />}
      </div>
    </div>, document.body)
}
