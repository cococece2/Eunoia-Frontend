import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Emo } from './icons'
import { supabase } from './lib/supabase'
import { useI18n } from './i18n'
import { ABOUT, PRIVACY } from './about'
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

/* ── Daily mood check-in (private) ── */
const MOODS: { v: number; face: string; label: string }[] = [
  { v: 1, face: '😞', label: 'Very low' }, { v: 2, face: '😕', label: 'Low' }, { v: 3, face: '😐', label: 'Okay' }, { v: 4, face: '🙂', label: 'Good' }, { v: 5, face: '😊', label: 'Great' },
]
const localDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export function MoodCheckin({ userId }: { userId: string }) {
  const { t } = useI18n()
  const day = localDay()
  const key = `eunora-mood-${userId}`
  const [mood, setMood] = useState<number | null>(null)
  const [note, setNote] = useState('')
  const [saved, setSaved] = useState(false)
  const [err, setErr] = useState('')
  const [week, setWeek] = useState<Record<string, number>>({})

  const loadWeek = useCallback(async () => {
    const sb = supabase
    if (!sb) { try { setWeek(JSON.parse(localStorage.getItem(key) || '{}')) } catch { /* ignore */ } return }
    const from = localDay(new Date(Date.now() - 6 * 86400000))
    const { data } = await sb.from('mood_checkins').select('day,mood').gte('day', from)
    const m: Record<string, number> = {}
    ;(data as { day: string; mood: number }[] | null)?.forEach(r => { m[r.day] = r.mood })
    setWeek(m)
  }, [key])
  useEffect(() => { loadWeek() }, [loadWeek])
  useEffect(() => { if (week[day]) { setMood(week[day]); setSaved(true) } }, [week, day])

  async function save() {
    if (!mood) return
    setErr('')
    if (supabase) {
      const { error } = await supabase.rpc('submit_mood', { p_mood: mood, p_note: note.trim() || null, p_day: day })
      if (error) { setErr(error.message.includes('submit_mood') ? t("Mood check-ins are not set up yet.") : t("Could not save. Please try again.")); return }
    } else {
      try { const w = { ...week, [day]: mood }; localStorage.setItem(key, JSON.stringify(w)); setWeek(w) } catch { /* ignore */ }
    }
    setSaved(true); setWeek(w => ({ ...w, [day]: mood }))
  }
  const days = Array.from({ length: 7 }, (_, i) => localDay(new Date(Date.now() - (6 - i) * 86400000)))
  return (
    <div style={{ background: 'rgba(223,234,235,.6)', borderRadius: 18, padding: '16px 18px', marginBottom: 22 }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: '#5a7a82', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 10 }}>{t('How are you feeling today?')}</div>
      <div role="radiogroup" aria-label={t('How are you feeling today?')} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {MOODS.map(m => (
          <button key={m.v} role="radio" aria-checked={mood === m.v} aria-label={t(m.label)} onClick={() => { setMood(m.v); setSaved(false) }}
            style={{ border: `2px solid ${mood === m.v ? '#7a9ab0' : 'rgba(154,179,202,.35)'}`, background: mood === m.v ? 'white' : 'rgba(255,255,255,.55)', borderRadius: 16, padding: '8px 12px', cursor: 'pointer', fontSize: 26, lineHeight: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, fontFamily: 'inherit' }}>
            <Emo>{m.face}</Emo><span style={{ fontSize: 11, color: '#5a7a82', fontWeight: 700 }}>{t(m.label)}</span>
          </button>
        ))}
      </div>
      {mood && !saved && (
        <div style={{ marginTop: 12 }}>
          <input value={note} onChange={e => setNote(e.target.value)} maxLength={280} placeholder={t('Add a private note (optional)')} aria-label={t('Add a private note (optional)')}
            style={{ width: '100%', background: 'rgba(255,255,255,.8)', border: '1.5px solid rgba(154,179,202,.3)', borderRadius: 12, padding: '10px 14px', fontSize: 14, color: '#2c4a5c', outline: 'none', fontFamily: 'inherit' }} />
          <button onClick={save} style={{ marginTop: 10, background: 'linear-gradient(135deg,#9AB3CA,#7a9ab0)', color: 'white', border: 'none', borderRadius: 50, padding: '9px 22px', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>{t('Save check-in')}</button>
        </div>
      )}
      {saved && <div style={{ marginTop: 10, fontSize: 13, color: '#3e6a55' }}>{mood && mood <= 2 ? t('Thank you for being honest. Hard days count too. The Crew rooms and the Lighthouse are here if you want company.') : t('Thank you for checking in. See you tomorrow!')}</div>}
      {err && <div role="alert" style={{ marginTop: 8, fontSize: 13, color: '#8a5a5a' }}>{err}</div>}
      <div style={{ display: 'flex', gap: 6, marginTop: 12, alignItems: 'center' }} aria-label={t('Your last 7 days')}>
        {days.map(d => <span key={d} title={d} style={{ width: 22, height: 22, borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, background: week[d] ? 'white' : 'rgba(154,179,202,.25)', border: week[d] ? '1.5px solid rgba(154,179,202,.5)' : 'none' }}>{week[d] ? <Emo>{MOODS[week[d] - 1].face}</Emo> : ''}</span>)}
        <span style={{ fontSize: 11.5, color: '#8a9aaa', marginLeft: 6 }}>{t('Only you can see this.')}</span>
      </div>
    </div>
  )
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
export const openInfo = (which: 'about' | 'privacy') => window.dispatchEvent(new CustomEvent('eunora-info', { detail: which }))

export function InfoModals() {
  const { t } = useI18n()
  const [which, setWhich] = useState<'about' | 'privacy' | null>(null)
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
        </> : <>
          <h2 className="font-display" style={{ fontSize: 30, fontWeight: 400, color: '#2c4a5c', margin: '0 0 12px' }}>{t(PRIVACY.title)}</h2>
          {p(PRIVACY.intro)}
          {PRIVACY.items.map(([h, b]) => <div key={h} style={{ marginBottom: 14 }}><div style={{ fontWeight: 800, color: '#2c4a5c', marginBottom: 4 }}>{t(h)}</div><div style={{ fontSize: 14.5, lineHeight: 1.7, color: '#4a6a82' }}>{t(b)}</div></div>)}
        </>}
      </div>
    </div>, document.body)
}
