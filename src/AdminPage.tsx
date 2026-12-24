import { useCallback, useEffect, useState, type CSSProperties } from 'react'
import { Icon, Emo } from './icons'
import { supabase } from './lib/supabase'
import { Odometer } from './fx'
import type { LetterStatus } from './MyLetters'
import { RISKY, RISKY_MESSAGE } from './safety'
import { translateText, setTranslateEmail, LANG_NAMES, type Lang } from './translate'

// The admin area lives at  <site>/#/admin . It has its own login and only works for
// accounts listed in the `admins` table (see db/03-letter-review.sql in the backend repo).
// The database itself enforces this, so hiding the page is not what keeps it safe.

type AdminLetter = {
  id: number
  body: string
  status: LetterStatus
  review_note: string | null
  reviewed_at: string | null
  created_at: string
  translations?: Record<string, string> | null
  profiles?: { sailor_name?: string | null } | { sailor_name?: string | null }[] | null
}

type Session = { user: { id: string; email?: string } } | null

const BG = 'linear-gradient(180deg,#dfeaeb 0%,#C6DDED 55%,#9AB3CA 100%)'
const card: CSSProperties = { background: 'linear-gradient(180deg,#f8f3ee 0%,#eef3f2 100%)', borderRadius: 20, border: '1.5px solid rgba(154,179,202,.28)', boxShadow: '0 14px 40px rgba(44,74,92,.12)' }
const input: CSSProperties = { width: '100%', background: 'rgba(255,255,255,.85)', border: '1.5px solid rgba(154,179,202,.3)', borderRadius: 12, padding: '11px 14px', fontSize: 14, color: '#2c4a5c', outline: 'none', fontFamily: 'Quicksand,sans-serif' }
const btn = (bg: string, color = 'white'): CSSProperties => ({ background: bg, color, border: 'none', borderRadius: 50, padding: '9px 18px', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'Quicksand,sans-serif' })
const GOOD = 'linear-gradient(135deg,#7aa58e,#5d8a72)'
const BAD = 'linear-gradient(135deg,#c08080,#a06060)'
const SOFT = 'rgba(154,179,202,.2)'

const TABS: { id: LetterStatus; label: string }[] = [
  { id: 'pending', label: 'Pending' },
  { id: 'approved', label: 'Approved' },
  { id: 'rejected', label: 'Rejected' },
]

/** Writes a line in the moderation log (best effort: a failure here never blocks the action). */
const logMod = (action: string, target: string, detail?: string) => { try { supabase?.rpc('log_mod_action', { p_action: action, p_target: target, p_detail: detail ?? null }).then(() => {}, () => {}) } catch { /* ignore */ } }

const sailor = (l: AdminLetter) => (Array.isArray(l.profiles) ? l.profiles[0] : l.profiles)?.sailor_name ?? 'A sailor'
const when = (iso: string | null) => (iso ? new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '')

function Shell({ children, onSignOut, email }: { children: React.ReactNode; onSignOut?: () => void; email?: string }) {
  return (
    <div style={{ minHeight: '100vh', background: BG, fontFamily: 'Quicksand,sans-serif', color: '#2c4a5c' }}>
      <header style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', padding: '16px clamp(16px,4vw,32px)', borderBottom: '1px solid rgba(154,179,202,.3)', background: 'rgba(223,234,235,.8)', backdropFilter: 'blur(10px)' }}>
        <div className="font-display" style={{ fontSize: 18, fontWeight: 600 }}><Icon name="anchor" em={1.2} /> Eunora <span style={{ fontFamily: 'Quicksand,sans-serif', fontSize: 12, fontWeight: 800, letterSpacing: '.12em', textTransform: 'uppercase', color: '#6a8a98', marginLeft: 6 }}>Admin</span></div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          {email && <span style={{ fontSize: 12.5, color: '#6a8a98' }}>{email}</span>}
          <a href="#" style={{ ...btn(SOFT, '#3a5a72'), textDecoration: 'none' }}>← Back to site</a>
          {onSignOut && <button onClick={onSignOut} style={btn(SOFT, '#3a5a72')}>Log out</button>}
        </div>
      </header>
      <main style={{ maxWidth: 860, margin: '0 auto', padding: '28px 16px 60px' }}>{children}</main>
    </div>
  )
}

function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!supabase) return
    setBusy(true); setError('')
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    if (error) setError(/invalid login/i.test(error.message) ? 'That email and password do not match.' : error.message)
  }
  return (
    <Shell>
      <form onSubmit={submit} style={{ ...card, maxWidth: 400, margin: '40px auto 0', padding: '32px 28px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h1 className="font-display" style={{ fontSize: 28, fontWeight: 400, margin: 0, textAlign: 'center' }}>Admin login</h1>
        <p style={{ fontSize: 13.5, color: '#6a8a98', margin: '0 0 6px', textAlign: 'center', lineHeight: 1.55 }}>Review letters before they float out to sea.</p>
        {!supabase && <div style={{ fontSize: 13, color: '#5a4020', background: 'rgba(196,154,66,.12)', borderRadius: 12, padding: '9px 14px' }}>Supabase keys are not set, so login can't work yet.</div>}
        <label style={{ fontSize: 12, fontWeight: 700, color: '#5a7a82', letterSpacing: '.06em', textTransform: 'uppercase' }}>Email
          <input type="email" required autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} style={{ ...input, marginTop: 6 }} />
        </label>
        <label style={{ fontSize: 12, fontWeight: 700, color: '#5a7a82', letterSpacing: '.06em', textTransform: 'uppercase' }}>Password
          <input type="password" required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} style={{ ...input, marginTop: 6 }} />
        </label>
        {error && <div role="alert" style={{ fontSize: 13, color: '#8a5a5a', background: 'rgba(138,90,90,.08)', borderRadius: 12, padding: '9px 14px' }}>{error}</div>}
        <button type="submit" disabled={busy || !supabase} style={{ ...btn('linear-gradient(135deg,#9AB3CA,#7a9ab0)'), padding: '13px 0', fontSize: 15, opacity: busy ? 0.6 : 1 }}>{busy ? 'Logging in…' : 'Log in'}</button>
      </form>
    </Shell>
  )
}

const LETTER_LANGS: Lang[] = ['ja', 'es', 'fr', 'zh', 'ko']

/** Lets an admin create, edit and save translations of one letter, so visitors can read it in their own language. */
function LetterTranslations({ letter }: { letter: AdminLetter }) {
  const [tr, setTr] = useState<Record<string, string>>(letter.translations ?? {})
  const [busy, setBusy] = useState<string>('')
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  async function auto(codes: Lang[]) {
    setBusy(codes.length > 1 ? 'all' : codes[0]); setErr(''); setMsg('')
    try {
      for (const c of codes) {
        const out = await translateText(letter.body, c)
        setTr(x => ({ ...x, [c]: out }))
      }
      setMsg('Drafted. Read each one, fix anything that sounds off, then press Save translations.')
    } catch (e) {
      setErr((e as Error).message || 'Could not translate right now.')
    }
    setBusy('')
  }

  async function save() {
    if (!supabase) return
    setBusy('save'); setErr(''); setMsg('')
    const clean: Record<string, string> = {}
    for (const c of LETTER_LANGS) if (tr[c]?.trim()) clean[c] = tr[c].trim()
    const { error } = await supabase.rpc('set_letter_translations', { letter_id: letter.id, tr: clean })
    setBusy('')
    if (error) setErr(error.message)
    else { setMsg('Saved. Visitors in these languages will now see them.'); letter.translations = clean }
  }

  return (
    <div style={{ marginTop: 14, padding: 14, borderRadius: 14, background: 'rgba(154,179,202,.12)', display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ fontSize: 12.5, color: '#5a7a82', lineHeight: 1.5 }}>
        Machine translations are only a first draft. Please read them before saving. A language left empty shows the original text.
      </div>
      <div><button disabled={!!busy} onClick={() => auto(LETTER_LANGS)} style={btn('white', '#2c4a5c')}>{busy === 'all' ? 'Translating…' : 'Auto-translate into all 5 languages'}</button></div>
      {LETTER_LANGS.map(c => (
        <label key={c} style={{ fontSize: 12, fontWeight: 700, color: '#5a7a82' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>{LANG_NAMES[c]}
            <button type="button" disabled={!!busy} onClick={() => auto([c])} style={{ ...btn('transparent', '#5a7a92'), padding: '2px 8px', fontSize: 11 }}>{busy === c ? 'Translating…' : 'Translate this one'}</button>
          </span>
          <textarea value={tr[c] ?? ''} onChange={e => setTr(x => ({ ...x, [c]: e.target.value }))} rows={4} maxLength={6000}
            style={{ ...input, marginTop: 4, resize: 'vertical', fontSize: 14, fontWeight: 400, lineHeight: 1.6 }} />
        </label>
      ))}
      {err && <div role="alert" style={{ fontSize: 13, color: '#8a5a5a' }}>{err}</div>}
      {msg && <div role="status" style={{ fontSize: 13, color: '#3e6a55' }}>{msg}</div>}
      <div><button disabled={!!busy} onClick={save} style={btn(GOOD)}>{busy === 'save' ? 'Saving…' : 'Save translations'}</button></div>
    </div>
  )
}

function LetterCard({ letter, onReview }: { letter: AdminLetter; onReview: (id: number, decision: 'approved' | 'rejected', note: string) => Promise<string | null> }) {
  const [noteOpen, setNoteOpen] = useState(false)
  const [trOpen, setTrOpen] = useState(false)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function act(decision: 'approved' | 'rejected') {
    setBusy(true); setError('')
    const err = await onReview(letter.id, decision, note)
    setBusy(false)
    if (err) setError(err)
  }

  return (
    <article style={{ ...card, padding: '18px 20px' }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'baseline', flexWrap: 'wrap', marginBottom: 10 }}>
        <b style={{ fontSize: 15 }}>{sailor(letter)}</b>
        <span style={{ fontSize: 12, color: '#8a9aaa' }}>written {when(letter.created_at)}</span>
        {letter.reviewed_at && <span style={{ fontSize: 12, color: '#8a9aaa' }}>· reviewed {when(letter.reviewed_at)}</span>}
        <span style={{ marginLeft: 'auto', fontSize: 12, color: '#8a9aaa' }}>{letter.body.length} chars</span>
      </div>
      <p style={{ margin: 0, fontFamily: "'Playfair Display',Georgia,serif", fontSize: 14.5, lineHeight: 1.75, color: '#3a2a1a', whiteSpace: 'pre-line', background: 'rgba(255,255,255,.6)', borderRadius: 12, padding: '12px 14px' }}>{letter.body}</p>
      {letter.review_note && <div style={{ marginTop: 10, fontSize: 13, color: '#4a5a6a' }}><b>Note sent to writer:</b> {letter.review_note}</div>}

      {noteOpen && (
        <textarea value={note} onChange={e => setNote(e.target.value)} maxLength={500} rows={2} placeholder="Optional note the writer will see, e.g. why it couldn't be shared"
          style={{ ...input, marginTop: 12, resize: 'vertical', fontSize: 13.5 }} />
      )}
      {error && <div role="alert" style={{ marginTop: 10, fontSize: 13, color: '#8a5a5a' }}>{error}</div>}

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
        {letter.status !== 'approved' && <button disabled={busy} onClick={() => act('approved')} style={btn(GOOD)}>{letter.status === 'rejected' ? 'Approve after all' : 'Approve'}</button>}
        {letter.status !== 'rejected' && <button disabled={busy} onClick={() => act('rejected')} style={btn(BAD)}>{letter.status === 'approved' ? 'Unpublish' : 'Reject'}</button>}
        <button onClick={() => setNoteOpen(o => !o)} style={btn('transparent', '#5a7a92')}>{noteOpen ? 'Hide note' : '+ Add a note for the writer'}</button>
        <button onClick={() => setTrOpen(o => !o)} style={btn('transparent', '#5a7a92')}>{trOpen ? 'Hide translations' : `Translations${letter.translations && Object.keys(letter.translations).length ? ` (${Object.keys(letter.translations).length}/5)` : ''}`}</button>
      </div>
      {trOpen && <LetterTranslations letter={letter} />}
    </article>
  )
}

function ReviewQueue({ email, onSignOut, switcher }: { email?: string; onSignOut: () => void; switcher?: React.ReactNode }) {
  useEffect(() => { setTranslateEmail(email) }, [email])
  const [tab, setTab] = useState<LetterStatus>('pending')
  const [letters, setLetters] = useState<AdminLetter[] | null>(null)
  const [counts, setCounts] = useState<Record<LetterStatus, number>>({ pending: 0, approved: 0, rejected: 0 })
  const [error, setError] = useState('')
  const [flash, setFlash] = useState('')

  const load = useCallback(async () => {
    const sb = supabase
    if (!sb) return
    setError('')
    const [list, ...cs] = await Promise.all([
      sb.from('letters').select('id,body,status,review_note,reviewed_at,created_at,translations,profiles(sailor_name)')
        .eq('status', tab).order('created_at', { ascending: tab === 'pending' }).limit(200),
      ...TABS.map(t => sb.from('letters').select('id', { count: 'exact', head: true }).eq('status', t.id)),
    ])
    if (list.error) { setError(list.error.message); return }
    setLetters(list.data as AdminLetter[])
    setCounts({ pending: cs[0].count ?? 0, approved: cs[1].count ?? 0, rejected: cs[2].count ?? 0 })
  }, [tab])

  useEffect(() => { setLetters(null); load() }, [load])

  async function review(id: number, decision: 'approved' | 'rejected', note: string) {
    if (!supabase) return 'Not connected.'
    const { error } = await supabase.rpc('review_letter', { letter_id: id, decision, note: note.trim() || null })
    if (error) return error.message
    logMod(decision === 'approved' ? 'letter approved' : 'letter rejected', `letter #${id}`, note.trim() || undefined)
    setFlash(decision === 'approved' ? 'Approved. It is now in the bottles carousel, and the writer has been notified.' : 'Rejected. The writer has been notified.')
    setTimeout(() => setFlash(''), 4000)
    setLetters(ls => ls?.filter(l => l.id !== id) ?? null)
    load()
    return null
  }

  return (
    <Shell email={email} onSignOut={onSignOut}>
      {switcher}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 18 }}>
        <h1 className="font-display" style={{ fontSize: 30, fontWeight: 400, margin: 0 }}>Letters in bottles</h1>
        <button onClick={load} style={{ ...btn(SOFT, '#3a5a72'), marginLeft: 'auto' }}>↻ Refresh</button>
      </div>
      <div role="tablist" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
        {TABS.map(t => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
            style={{ ...btn(tab === t.id ? 'white' : 'rgba(255,255,255,.45)', tab === t.id ? '#2c4a5c' : '#5a7a92'), border: `1.5px solid ${tab === t.id ? '#9AB3CA' : 'rgba(154,179,202,.3)'}` }}>
            {t.label} <span style={{ opacity: .7 }}>({counts[t.id]})</span>
          </button>
        ))}
      </div>
      {flash && <div role="status" style={{ marginBottom: 14, fontSize: 13.5, color: '#3e6a55', background: 'rgba(106,138,120,.16)', borderRadius: 12, padding: '10px 14px' }}>{flash}</div>}
      {error && <div role="alert" style={{ marginBottom: 14, fontSize: 13.5, color: '#8a5a5a', background: 'rgba(138,90,90,.08)', borderRadius: 12, padding: '10px 14px' }}>{error}</div>}
      {letters === null
        ? <p style={{ color: '#6a8a98' }}>Loading…</p>
        : letters.length === 0
          ? <div style={{ ...card, padding: '40px 20px', textAlign: 'center', color: '#6a8a98' }}>{tab === 'pending' ? 'All caught up. No letters are waiting.' : `No ${tab} letters yet.`}</div>
          : <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>{letters.map(l => <LetterCard key={l.id} letter={l} onReview={review} />)}</div>}
    </Shell>
  )
}

// ── Bonus challenges (the gumball machine) ───────────────────────────────────
type ChallengeRow = {
  id: number
  body: string
  translations: Record<string, string> | null
  active: boolean
  created_at: string
}

const TRANSLATION_FIELDS = [
  { code: 'ja', label: '日本語 (Japanese)' },
  { code: 'es', label: 'Español (Spanish)' },
  { code: 'fr', label: 'Français (French)' },
  { code: 'zh', label: '简体中文 (Chinese)' },
  { code: 'ko', label: '한국어 (Korean)' },
] as const

// A simple safety net that matches the site's rules: no numbers about weight, food or body size,
// and nothing about diets, fasting or exercise tips. It cannot catch everything, so still read what you write.
type Section = 'alerts' | 'visits' | 'growth' | 'letters' | 'flagged' | 'sailors' | 'crews' | 'daily' | 'bonus' | 'comments' | 'announce' | 'log' | 'export'

function SectionTabs({ section, onChange, badge }: { section: Section; onChange: (s: Section) => void; badge?: Partial<Record<Section, number>> }) {
  const tab = (id: Section, label: string) => (
    <button key={id} onClick={() => onChange(id)} aria-pressed={section === id}
      style={{ ...btn(section === id ? 'white' : 'rgba(255,255,255,.45)', section === id ? '#2c4a5c' : '#5a7a92'), border: `1.5px solid ${section === id ? '#9AB3CA' : 'rgba(154,179,202,.3)'}` }}>
      {label}{!!badge?.[id] && <span style={{ marginLeft: 6, background: '#c84040', color: 'white', borderRadius: 50, padding: '1px 7px', fontSize: 11, fontWeight: 800 }}>{badge[id]}</span>}
    </button>
  )
  return <nav aria-label="Admin sections" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 22 }}>{tab('alerts', 'Safety alerts')}{tab('visits', 'Visitors')}{tab('growth', 'Growth & mood')}{tab('letters', 'Letters')}{tab('flagged', 'Reported messages')}{tab('sailors', 'Mute / ban')}{tab('crews', 'Crew requests')}{tab('daily', 'Daily tasks')}{tab('bonus', 'Bonus challenges')}{tab('comments', 'Comment box')}{tab('announce', 'Announcements')}{tab('log', 'Moderation log')}{tab('export', 'Backup')}</nav>
}

function TranslationFields({ tr, setTr }: { tr: Record<string, string>; setTr: React.Dispatch<React.SetStateAction<Record<string, string>>> }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ fontSize: 12.5, color: '#6a8a98', lineHeight: 1.5 }}>Leave a language empty and visitors in that language will see the English text.</div>
      {TRANSLATION_FIELDS.map(f => (
        <label key={f.code} style={{ fontSize: 12, fontWeight: 700, color: '#5a7a82' }}>{f.label}
          <textarea value={tr[f.code] ?? ''} onChange={e => setTr(t => ({ ...t, [f.code]: e.target.value }))} maxLength={300} rows={2}
            style={{ ...input, marginTop: 4, resize: 'vertical', fontSize: 14, fontWeight: 400 }} />
        </label>
      ))}
    </div>
  )
}

function ChallengeForm({ initialBody = '', initialTranslations = {}, saveLabel, onSave, onCancel }: {
  initialBody?: string
  initialTranslations?: Record<string, string>
  saveLabel: string
  onSave: (body: string, translations: Record<string, string>) => Promise<string | null>
  onCancel?: () => void
}) {
  const [body, setBody] = useState(initialBody)
  const [tr, setTr] = useState<Record<string, string>>(initialTranslations)
  const [showTr, setShowTr] = useState(Object.keys(initialTranslations).length > 0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const text = body.trim()
    if (text.length < 5) { setError('Write at least a few words.'); return }
    const clean: Record<string, string> = {}
    for (const f of TRANSLATION_FIELDS) { const v = (tr[f.code] ?? '').trim(); if (v) clean[f.code] = v }
    if ([text, ...Object.values(clean)].some(v => RISKY.test(v))) { setError(RISKY_MESSAGE); return }
    setBusy(true); setError('')
    const err = await onSave(text, clean)
    setBusy(false)
    if (err) { setError(err); return }
    if (!onCancel) { setBody(''); setTr({}); setShowTr(false) }
  }

  return (
    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <label style={{ fontSize: 12, fontWeight: 700, color: '#5a7a82', letterSpacing: '.06em', textTransform: 'uppercase' }}>Challenge (English)
        <textarea value={body} onChange={e => setBody(e.target.value)} maxLength={300} rows={2} required
          placeholder="e.g. Write down one thing that made you smile today."
          style={{ ...input, marginTop: 6, resize: 'vertical', fontSize: 14, textTransform: 'none', letterSpacing: 0, fontWeight: 400 }} />
      </label>
      <div style={{ fontSize: 12, color: '#8a9aaa' }}>{body.trim().length}/300 · Keep it gentle. No numbers (weights, calories, sizes), no diet or exercise tips.</div>
      <button type="button" onClick={() => setShowTr(o => !o)} style={{ ...btn('transparent', '#5a7a92'), alignSelf: 'flex-start', padding: '4px 0' }}>
        {showTr ? '− Hide translations' : '+ Add translations (optional)'}
      </button>
      {showTr && <TranslationFields tr={tr} setTr={setTr} />}
      {error && <div role="alert" style={{ fontSize: 13, color: '#8a5a5a', background: 'rgba(138,90,90,.08)', borderRadius: 12, padding: '9px 14px' }}>{error}</div>}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="submit" disabled={busy} style={{ ...btn(GOOD), opacity: busy ? 0.6 : 1 }}>{busy ? 'Saving…' : saveLabel}</button>
        {onCancel && <button type="button" onClick={onCancel} style={btn(SOFT, '#3a5a72')}>Cancel</button>}
      </div>
    </form>
  )
}

function BonusChallenges({ email, onSignOut, switcher }: { email?: string; onSignOut: () => void; switcher: React.ReactNode }) {
  const [rows, setRows] = useState<ChallengeRow[] | null>(null)
  const [editing, setEditing] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [flash, setFlash] = useState('')

  const load = useCallback(async () => {
    const sb = supabase
    if (!sb) return
    setError('')
    const { data, error } = await sb.from('bonus_challenges')
      .select('id,body,translations,active,created_at').order('id', { ascending: true })
    if (error) { setError(error.message.includes('bonus_challenges') ? 'The bonus_challenges table is missing. Run 04-bonus-challenges.sql in Supabase first.' : error.message); setRows([]); return }
    setRows(data as ChallengeRow[])
  }, [])

  useEffect(() => { load() }, [load])

  function say(msg: string) { setFlash(msg); setTimeout(() => setFlash(''), 4500) }

  async function add(body: string, translations: Record<string, string>) {
    if (!supabase) return 'Not connected.'
    const { error } = await supabase.from('bonus_challenges').insert({ body, translations })
    if (error) return error.message
    say('Added. Visitors will see it in the gumball machine the next time they open the site.')
    await load()
    return null
  }
  async function save(id: number, body: string, translations: Record<string, string>) {
    if (!supabase) return 'Not connected.'
    const { error } = await supabase.from('bonus_challenges').update({ body, translations }).eq('id', id)
    if (error) return error.message
    setEditing(null)
    say('Saved.')
    await load()
    return null
  }
  async function toggle(row: ChallengeRow) {
    if (!supabase) return
    const { error } = await supabase.from('bonus_challenges').update({ active: !row.active }).eq('id', row.id)
    if (error) { setError(error.message); return }
    say(row.active ? 'Hidden. It will not show in the gumball machine.' : 'Showing again.')
    await load()
  }
  async function remove(row: ChallengeRow) {
    if (!supabase) return
    if (!window.confirm('Delete this challenge for good? (Hiding it is the safer choice.)')) return
    const { error } = await supabase.from('bonus_challenges').delete().eq('id', row.id)
    if (error) { setError(error.message); return }
    say('Deleted.')
    await load()
  }

  const activeCount = rows?.filter(r => r.active).length ?? 0

  return (
    <Shell email={email} onSignOut={onSignOut}>
      {switcher}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 8 }}>
        <h1 className="font-display" style={{ fontSize: 30, fontWeight: 400, margin: 0 }}>Bonus challenges</h1>
        <button onClick={load} style={{ ...btn(SOFT, '#3a5a72'), marginLeft: 'auto' }}>↻ Refresh</button>
      </div>
      <p style={{ margin: '0 0 18px', fontSize: 14, color: '#6a8a98', lineHeight: 1.6 }}>These are the quests inside the gumball machine. Changes show up for visitors the next time they open the site. No update needed.</p>

      {flash && <div role="status" style={{ marginBottom: 14, fontSize: 13.5, color: '#3e6a55', background: 'rgba(106,138,120,.16)', borderRadius: 12, padding: '10px 14px' }}>{flash}</div>}
      {error && <div role="alert" style={{ marginBottom: 14, fontSize: 13.5, color: '#8a5a5a', background: 'rgba(138,90,90,.08)', borderRadius: 12, padding: '10px 14px' }}>{error}</div>}

      <section style={{ ...card, padding: '20px 22px', marginBottom: 22 }}>
        <h2 style={{ fontSize: 16, margin: '0 0 12px' }}>Add a new challenge</h2>
        <ChallengeForm saveLabel="Add challenge" onSave={add} />
      </section>

      {rows !== null && rows.length > 0 && activeCount === 0 && (
        <div role="status" style={{ marginBottom: 14, fontSize: 13.5, color: '#5a4020', background: 'rgba(196,154,66,.14)', borderRadius: 12, padding: '10px 14px' }}>Nothing is showing right now, so the site uses its built-in challenges instead. Show at least one below.</div>
      )}

      {rows === null
        ? <p style={{ color: '#6a8a98' }}>Loading…</p>
        : rows.length === 0
          ? <div style={{ ...card, padding: '30px 20px', textAlign: 'center', color: '#6a8a98' }}>No challenges yet. The site is using its built-in ones. Add your first above.</div>
          : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {rows.map(r => (
                <article key={r.id} style={{ ...card, padding: '16px 20px', opacity: r.active ? 1 : 0.65 }}>
                  {editing === r.id ? (
                    <ChallengeForm initialBody={r.body} initialTranslations={r.translations ?? {}} saveLabel="Save changes"
                      onSave={(b, t) => save(r.id, b, t)} onCancel={() => setEditing(null)} />
                  ) : (
                    <>
                      <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6 }}>{r.body}</p>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 12 }}>
                        {!r.active && <span style={{ fontSize: 12, fontWeight: 700, color: '#8a5a5a', background: 'rgba(138,90,90,.1)', borderRadius: 50, padding: '3px 10px' }}>Hidden</span>}
                        {r.translations && Object.keys(r.translations).length > 0 && <span style={{ fontSize: 12, color: '#6a8a98' }}>Translated: {Object.keys(r.translations).join(', ')}</span>}
                        <span style={{ marginLeft: 'auto', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          <button onClick={() => setEditing(r.id)} style={btn(SOFT, '#3a5a72')}>Edit</button>
                          <button onClick={() => toggle(r)} style={btn(SOFT, '#3a5a72')}>{r.active ? 'Hide' : 'Show'}</button>
                          <button onClick={() => remove(r)} style={btn(BAD)}>Delete</button>
                        </span>
                      </div>
                    </>
                  )}
                </article>
              ))}
            </div>
          )}
    </Shell>
  )
}

// ── Flagged messages (chat messages people have reported) ─────────────────────
type Flagged = {
  message_id: number
  body: string
  room_name: string
  author_id: string
  author_name: string | null
  hidden: boolean
  report_count: number
  last_reported: string
  review_status: 'kept' | 'hidden' | null
  reviewed_at: string | null
  created_at: string
}

function FlaggedCard({ m, onDecide }: { m: Flagged; onDecide: (id: number, decision: 'keep' | 'hide', note: string) => Promise<string | null> }) {
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const when = (iso: string) => { try { return new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) } catch { return '' } }

  async function go(decision: 'keep' | 'hide') {
    setBusy(true); setError('')
    const err = await onDecide(m.message_id, decision, note)
    setBusy(false)
    if (err) setError(err)
  }

  const pending = !m.reviewed_at || new Date(m.last_reported) > new Date(m.reviewed_at)
  return (
    <article style={{ ...card, padding: '16px 20px' }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: '#8a5a5a', background: 'rgba(138,90,90,.1)', borderRadius: 50, padding: '3px 10px' }}><Icon name="siren" /> {m.report_count} {m.report_count === 1 ? 'report' : 'reports'}</span>
        <span style={{ fontSize: 12, fontWeight: 700, color: m.hidden ? '#8a5a5a' : '#3e6a55', background: m.hidden ? 'rgba(138,90,90,.1)' : 'rgba(106,138,120,.16)', borderRadius: 50, padding: '3px 10px' }}>{m.hidden ? 'Hidden from the chat' : 'Visible in the chat'}</span>
        {m.reviewed_at && <span style={{ fontSize: 12, color: '#6a8a98' }}>{pending ? 'Reported again after your review' : `You ${m.review_status === 'hidden' ? 'hid it' : 'kept it'} · ${when(m.reviewed_at)}`}</span>}
        <span style={{ marginLeft: 'auto', fontSize: 12, color: '#8a9aaa' }}>last reported {when(m.last_reported)}</span>
      </div>
      <p style={{ margin: '0 0 6px', fontSize: 15, lineHeight: 1.6, color: '#2c3a46', background: 'rgba(154,179,202,.12)', borderRadius: 12, padding: '10px 14px', wordBreak: 'break-word' }}>{m.body}</p>
      <div style={{ fontSize: 12.5, color: '#6a8a98', marginBottom: 12 }}>By <b>{m.author_name ?? 'a sailor'}</b> in {m.room_name} · {when(m.created_at)}</div>
      <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#5a7a82', letterSpacing: '.06em', textTransform: 'uppercase' }}>
        Note to the sailor (optional)
        <textarea value={note} onChange={e => setNote(e.target.value)} maxLength={500} rows={2}
          placeholder="e.g. Thanks for being part of the crew. Please keep numbers about weight and food out of the chat."
          style={{ ...input, marginTop: 6, resize: 'vertical', fontSize: 14, textTransform: 'none', letterSpacing: 0, fontWeight: 400 }} />
      </label>
      <div style={{ fontSize: 12, color: '#8a9aaa', margin: '6px 0 12px', lineHeight: 1.5 }}>
        They get a notification if you hide the message or write a note. They are never told who reported them.
      </div>
      {error && <div role="alert" style={{ fontSize: 13, color: '#8a5a5a', background: 'rgba(138,90,90,.08)', borderRadius: 12, padding: '9px 14px', marginBottom: 10 }}>{error}</div>}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button disabled={busy} onClick={() => go('keep')} style={{ ...btn(GOOD), opacity: busy ? 0.6 : 1 }}>{note.trim() ? 'Keep message + send note' : 'Keep message'}</button>
        <button disabled={busy} onClick={() => go('hide')} style={{ ...btn(BAD), opacity: busy ? 0.6 : 1 }}>{note.trim() ? 'Hide message + send note' : 'Hide message + notify'}</button>
      </div>
    </article>
  )
}

function FlaggedMessages({ email, onSignOut, switcher }: { email?: string; onSignOut: () => void; switcher: React.ReactNode }) {
  const [rows, setRows] = useState<Flagged[] | null>(null)
  const [pendingOnly, setPendingOnly] = useState(true)
  const [error, setError] = useState('')
  const [flash, setFlash] = useState('')

  const load = useCallback(async () => {
    const sb = supabase
    if (!sb) return
    setError('')
    const { data, error } = await sb.rpc('admin_flagged_messages', { only_pending: pendingOnly })
    if (error) { setError(error.message.includes('admin_flagged_messages') ? 'The flagged-messages tools are missing. Run 06-notifications.sql in Supabase first.' : error.message); setRows([]); return }
    setRows((data ?? []) as Flagged[])
  }, [pendingOnly])

  useEffect(() => { load() }, [load])

  async function decide(id: number, decision: 'keep' | 'hide', note: string) {
    if (!supabase) return 'Not connected.'
    const { error } = await supabase.rpc('review_message', { msg_id: id, decision, note: note.trim() || null })
    if (error) return error.message
    logMod(decision === 'hide' ? 'message hidden' : 'message kept', `message #${id}`, note.trim() || undefined)
    setFlash(decision === 'hide' ? 'Message hidden. The sailor has been notified.' : note.trim() ? 'Message kept. Your note was sent.' : 'Message kept.')
    setTimeout(() => setFlash(''), 5000)
    await load()
    return null
  }

  const pill = (on: boolean): CSSProperties => ({ ...btn(on ? GOOD : SOFT, on ? '#fff' : '#3a5a72') })
  return (
    <Shell email={email} onSignOut={onSignOut}>
      {switcher}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 8 }}>
        <h1 className="font-display" style={{ fontSize: 30, fontWeight: 400, margin: 0 }}>Flagged messages</h1>
        <button onClick={load} style={{ ...btn(SOFT, '#3a5a72'), marginLeft: 'auto' }}>↻ Refresh</button>
      </div>
      <p style={{ margin: '0 0 16px', fontSize: 14, color: '#6a8a98', lineHeight: 1.6 }}>
        Chat messages that sailors have reported. A message is hidden automatically after 3 reports, and you can hide or restore it here. Hidden messages disappear for everyone.
      </p>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <button onClick={() => setPendingOnly(true)} style={pill(pendingOnly)}>Needs review</button>
        <button onClick={() => setPendingOnly(false)} style={pill(!pendingOnly)}>All reported</button>
      </div>
      {flash && <div role="status" style={{ marginBottom: 14, fontSize: 13.5, color: '#3e6a55', background: 'rgba(106,138,120,.16)', borderRadius: 12, padding: '10px 14px' }}>{flash}</div>}
      {error && <div role="alert" style={{ marginBottom: 14, fontSize: 13.5, color: '#8a5a5a', background: 'rgba(138,90,90,.08)', borderRadius: 12, padding: '10px 14px' }}>{error}</div>}
      {rows === null
        ? <p style={{ color: '#6a8a98' }}>Loading…</p>
        : rows.length === 0
          ? <div style={{ ...card, padding: '30px 20px', textAlign: 'center', color: '#6a8a98' }}><Emo>{pendingOnly ? 'Nothing to review. All clear. 🌊' : 'No messages have been reported yet.'}</Emo></div>
          : <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>{rows.map(m => <FlaggedCard key={m.message_id} m={m} onDecide={decide} />)}</div>}
    </Shell>
  )
}

// ── Crew requests (chat crews that sailors want to start) ────────────────────
type CrewRequest = { id: string; name: string; description: string; emoji: string; creator_name: string | null; created_at: string }

function CrewRequestCard({ r, onDecide }: { r: CrewRequest; onDecide: (id: string, decision: 'approve' | 'decline', note: string) => Promise<string | null> }) {
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function go(decision: 'approve' | 'decline') {
    setBusy(true); setError('')
    const err = await onDecide(r.id, decision, note)
    setBusy(false)
    if (err) setError(err)
  }
  const flagged = RISKY.test(r.name) || RISKY.test(r.description)
  return (
    <article style={{ ...card, padding: '16px 20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
        <span style={{ fontSize: 30 }}><Emo em={1.1}>{r.emoji}</Emo></span>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 800, fontSize: 17, color: '#2c4a5c', wordBreak: 'break-word' }}>{r.name}</div>
          <div style={{ fontSize: 12.5, color: '#6a8a98' }}>Asked by <b>{r.creator_name ?? 'a sailor'}</b> · {new Date(r.created_at).toLocaleDateString()}</div>
        </div>
      </div>
      <p style={{ margin: '0 0 12px', fontSize: 14.5, lineHeight: 1.6, background: 'rgba(154,179,202,.12)', borderRadius: 12, padding: '10px 14px', wordBreak: 'break-word' }}>{r.description}</p>
      {flagged && <div style={{ fontSize: 12.5, color: '#8a5a5a', marginBottom: 10 }}><Icon name="caution" /> This mentions weight, food or diet words. Look closely before approving.</div>}
      <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#5a7a82', letterSpacing: '.06em', textTransform: 'uppercase' }}>
        Note to the sailor (optional)
        <textarea value={note} onChange={e => setNote(e.target.value)} maxLength={500} rows={2}
          placeholder="e.g. Love this idea! Or: Thanks, but we already have a crew like this."
          style={{ ...input, marginTop: 6, resize: 'vertical', fontSize: 14, textTransform: 'none', letterSpacing: 0, fontWeight: 400 }} />
      </label>
      {error && <div role="alert" style={{ fontSize: 13, color: '#8a5a5a', background: 'rgba(138,90,90,.08)', borderRadius: 12, padding: '9px 14px', margin: '10px 0 0' }}>{error}</div>}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <button disabled={busy} onClick={() => go('approve')} style={{ ...btn(GOOD), opacity: busy ? 0.6 : 1 }}>Approve crew</button>
        <button disabled={busy} onClick={() => go('decline')} style={{ ...btn(BAD), opacity: busy ? 0.6 : 1 }}>Decline</button>
      </div>
    </article>
  )
}

function CrewRequests({ email, onSignOut, switcher }: { email?: string; onSignOut: () => void; switcher: React.ReactNode }) {
  const [rows, setRows] = useState<CrewRequest[] | null>(null)
  const [error, setError] = useState('')
  const [flash, setFlash] = useState('')

  const load = useCallback(async () => {
    const sb = supabase
    if (!sb) return
    setError('')
    const { data, error } = await sb.rpc('admin_pending_rooms')
    if (error) { setError(error.message.includes('admin_pending_rooms') ? 'The crew request tools are missing. Run 07-crew-requests.sql in Supabase first.' : error.message); setRows([]); return }
    setRows((data ?? []) as CrewRequest[])
  }, [])
  useEffect(() => { load() }, [load])

  async function decide(id: string, decision: 'approve' | 'decline', note: string) {
    if (!supabase) return 'Not connected.'
    const { error } = await supabase.rpc('review_room', { p_room_id: id, p_decision: decision, p_note: note.trim() || null })
    if (error) return error.message
    logMod(decision === 'approve' ? 'crew approved' : 'crew declined', `crew ${id}`, note.trim() || undefined)
    setFlash(decision === 'approve' ? 'Crew approved. It is now live, and the sailor who started it has joined.' : 'Crew declined. The sailor has been notified.')
    setTimeout(() => setFlash(''), 5000)
    await load()
    return null
  }

  return (
    <Shell email={email} onSignOut={onSignOut}>
      {switcher}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 8 }}>
        <h1 className="font-display" style={{ fontSize: 30, fontWeight: 400, margin: 0 }}>Crew requests</h1>
        <button onClick={load} style={{ ...btn(SOFT, '#3a5a72'), marginLeft: 'auto' }}>↻ Refresh</button>
      </div>
      <p style={{ margin: '0 0 18px', fontSize: 14, color: '#6a8a98', lineHeight: 1.6 }}>
        Sailors can ask to start a new chat crew. Nothing goes live until you approve it. Approved crews appear for everyone, and the sailor who started it joins automatically.
      </p>
      {flash && <div role="status" style={{ marginBottom: 14, fontSize: 13.5, color: '#3e6a55', background: 'rgba(106,138,120,.16)', borderRadius: 12, padding: '10px 14px' }}>{flash}</div>}
      {error && <div role="alert" style={{ marginBottom: 14, fontSize: 13.5, color: '#8a5a5a', background: 'rgba(138,90,90,.08)', borderRadius: 12, padding: '10px 14px' }}>{error}</div>}
      {rows === null
        ? <p style={{ color: '#6a8a98' }}>Loading…</p>
        : rows.length === 0
          ? <div style={{ ...card, padding: '30px 20px', textAlign: 'center', color: '#6a8a98' }}><Emo>No crews are waiting. 🌊</Emo></div>
          : <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>{rows.map(r => <CrewRequestCard key={r.id} r={r} onDecide={decide} />)}</div>}
    </Shell>
  )
}

// ── Daily tasks (the 6 cards in the quest log) ───────────────────────────────
type DailyRow = {
  id: number
  prompt?: string | null
  category: string
  body: string
  xp: number
  translations: Record<string, string> | null
  starts_on: string
  ends_on: string | null
}

const CATEGORIES = [
  { id: 'anchor', label: 'Anchor Points' },
  { id: 'wave', label: 'Wave Riders' },
  { id: 'crew', label: 'Crew Connection' },
  { id: 'nourish', label: 'Nourishment Quest' },
  { id: 'harbor', label: 'Calm Harbor' },
  { id: 'treasure', label: 'Treasure Hunt' },
] as const

const XP_CHOICES = [10, 15, 20, 25, 30]
const dayKey = (offset: number) => new Date(Date.now() + offset * 86400000).toLocaleDateString('en-CA')

function dailyStatus(r: DailyRow): { label: string; live: boolean } {
  const today = dayKey(0)
  if (r.ends_on && (r.ends_on <= today || r.ends_on <= r.starts_on)) return { label: 'Hidden', live: false }
  if (r.starts_on > today) return { label: `Starts ${r.starts_on}`, live: false }
  if (r.ends_on) return { label: `Ends ${r.ends_on}`, live: true }
  return { label: 'Live', live: true }
}

function DailyForm({ initial, saveLabel, onSave, onCancel }: {
  initial?: DailyRow
  saveLabel: string
  onSave: (v: { category: string; body: string; xp: number; translations: Record<string, string>; prompt: string | null }) => Promise<string | null>
  onCancel?: () => void
}) {
  const [category, setCategory] = useState<string>(initial?.category ?? 'anchor')
  const [body, setBody] = useState(initial?.body ?? '')
  const [xp, setXp] = useState(initial?.xp ?? 15)
  const [tr, setTr] = useState<Record<string, string>>(initial?.translations ?? {})
  const [showTr, setShowTr] = useState(Object.keys(initial?.translations ?? {}).length > 0)
  const [ask, setAsk] = useState(initial?.prompt ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const text = body.trim()
    if (text.length < 5) { setError('Write at least a few words.'); return }
    const clean: Record<string, string> = {}
    for (const f of TRANSLATION_FIELDS) { const v = (tr[f.code] ?? '').trim(); if (v) clean[f.code] = v }
    if ([text, ask, ...Object.values(clean)].some(v => RISKY.test(v))) { setError(RISKY_MESSAGE); return }
    setBusy(true); setError('')
    const err = await onSave({ category, body: text, xp, translations: clean, prompt: ask.trim() || null })
    setBusy(false)
    if (err) { setError(err); return }
    if (!onCancel) { setBody(''); setAsk(''); setTr({}); setShowTr(false) }
  }

  const label: CSSProperties = { fontSize: 12, fontWeight: 700, color: '#5a7a82', letterSpacing: '.06em', textTransform: 'uppercase' }
  return (
    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <label style={{ ...label, flex: '1 1 200px' }}>Card
          <select value={category} onChange={e => setCategory(e.target.value)} disabled={!!initial} style={{ ...input, marginTop: 6, textTransform: 'none', letterSpacing: 0, fontWeight: 400 }}>
            {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </label>
        <label style={{ ...label, flex: '0 1 140px' }}>XP reward
          <select value={xp} onChange={e => setXp(Number(e.target.value))} style={{ ...input, marginTop: 6, textTransform: 'none', letterSpacing: 0, fontWeight: 400 }}>
            {XP_CHOICES.map(x => <option key={x} value={x}>{x} XP</option>)}
          </select>
        </label>
      </div>
      <label style={label}>Task (English)
        <textarea value={body} onChange={e => setBody(e.target.value)} maxLength={200} rows={2} required
          placeholder="e.g. Text a friend a song that makes you happy"
          style={{ ...input, marginTop: 6, resize: 'vertical', fontSize: 14, textTransform: 'none', letterSpacing: 0, fontWeight: 400 }} />
      </label>
      <div style={{ fontSize: 12, color: '#8a9aaa' }}>{body.trim().length}/200 · Keep it gentle. No numbers (weights, calories, sizes), no diet or exercise tips.</div>
      <label style={label}>Question the sailor answers when they finish (optional)
        <input value={ask} onChange={e => setAsk(e.target.value)} maxLength={200}
          placeholder="e.g. Which song did you send, and why?"
          style={{ ...input, marginTop: 6, fontSize: 14, textTransform: 'none', letterSpacing: 0, fontWeight: 400 }} />
      </label>
      <div style={{ fontSize: 12, color: '#8a9aaa' }}>Leave it empty to ask "How did it go? Write a few words about it." Ask about feelings, never about food amounts or numbers. The question shows in English.</div>
      <button type="button" onClick={() => setShowTr(o => !o)} style={{ ...btn('transparent', '#5a7a92'), alignSelf: 'flex-start', padding: '4px 0' }}>
        {showTr ? '− Hide translations' : '+ Add translations (optional)'}
      </button>
      {showTr && <TranslationFields tr={tr} setTr={setTr} />}
      {error && <div role="alert" style={{ fontSize: 13, color: '#8a5a5a', background: 'rgba(138,90,90,.08)', borderRadius: 12, padding: '9px 14px' }}>{error}</div>}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="submit" disabled={busy} style={{ ...btn(GOOD), opacity: busy ? 0.6 : 1 }}>{busy ? 'Saving…' : saveLabel}</button>
        {onCancel && <button type="button" onClick={onCancel} style={btn(SOFT, '#3a5a72')}>Cancel</button>}
      </div>
    </form>
  )
}

function DailyTasks({ email, onSignOut, switcher }: { email?: string; onSignOut: () => void; switcher: React.ReactNode }) {
  const [rows, setRows] = useState<DailyRow[] | null>(null)
  const [editing, setEditing] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [flash, setFlash] = useState('')

  const load = useCallback(async () => {
    const sb = supabase
    if (!sb) return
    setError('')
    const q = (cols: string) => sb.from('daily_quests').select(cols).order('id', { ascending: true })
    let { data, error } = await q('id,category,body,xp,translations,prompt,starts_on,ends_on')
    if (error) ({ data, error } = await q('id,category,body,xp,translations,starts_on,ends_on'))  // 09-journal.sql not run yet
    if (error) { setError(error.message.includes('daily_quests') ? 'The daily_quests table is missing. Run 05-daily-quests.sql in Supabase first.' : error.message); setRows([]); return }
    setRows(data as unknown as DailyRow[])
  }, [])

  useEffect(() => { load() }, [load])

  function say(msg: string) { setFlash(msg); setTimeout(() => setFlash(''), 5000) }

  async function add(v: { category: string; body: string; xp: number; translations: Record<string, string>; prompt: string | null }) {
    if (!supabase) return 'Not connected.'
    const { error } = await supabase.from('daily_quests').insert({ ...v, prompt: v.prompt ?? undefined, starts_on: dayKey(1) })
    if (error) return error.message
    say('Added. It joins the rotation tomorrow, so everyone keeps the same list today.')
    await load()
    return null
  }
  async function save(id: number, v: { category: string; body: string; xp: number; translations: Record<string, string>; prompt: string | null }) {
    if (!supabase) return 'Not connected.'
    const { error } = await supabase.from('daily_quests').update({ body: v.body, xp: v.xp, translations: v.translations, ...(v.prompt !== null || rows?.find(r => r.id === id)?.prompt ? { prompt: v.prompt } : {}) }).eq('id', id)
    if (error) return error.message
    setEditing(null)
    say('Saved.')
    await load()
    return null
  }
  async function hide(r: DailyRow) {
    if (!supabase) return
    const end = r.starts_on > dayKey(0) ? r.starts_on : dayKey(1)
    const { error } = await supabase.from('daily_quests').update({ ends_on: end }).eq('id', r.id)
    if (error) { setError(error.message); return }
    say(r.starts_on > dayKey(0) ? 'Hidden. It will not start.' : 'Hidden from tomorrow.')
    await load()
  }
  async function show(r: DailyRow) {
    if (!supabase) return
    const { error } = await supabase.from('daily_quests').update({ ends_on: null }).eq('id', r.id)
    if (error) { setError(error.message); return }
    say('Showing again.')
    await load()
  }
  async function remove(r: DailyRow) {
    if (!supabase) return
    if (!window.confirm('Delete this task for good? Today\'s lists may change for people who are using the site right now. (Hiding it is the safer choice.)')) return
    const { error } = await supabase.from('daily_quests').delete().eq('id', r.id)
    if (error) { setError(error.message); return }
    say('Deleted.')
    await load()
  }

  return (
    <Shell email={email} onSignOut={onSignOut}>
      {switcher}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 8 }}>
        <h1 className="font-display" style={{ fontSize: 30, fontWeight: 400, margin: 0 }}>Daily tasks</h1>
        <button onClick={load} style={{ ...btn(SOFT, '#3a5a72'), marginLeft: 'auto' }}>↻ Refresh</button>
      </div>
      <p style={{ margin: '0 0 18px', fontSize: 14, color: '#6a8a98', lineHeight: 1.6 }}>
        Each card on the site shows 3 tasks a day, picked from a pool that rotates by date, so nobody sees the same list two days in a row. Tasks you add here join that pool, along with the ones built into the site.
        New tasks start <b>tomorrow</b> and hidden ones disappear tomorrow, so everyone keeps the same list all day.
      </p>

      {flash && <div role="status" style={{ marginBottom: 14, fontSize: 13.5, color: '#3e6a55', background: 'rgba(106,138,120,.16)', borderRadius: 12, padding: '10px 14px' }}>{flash}</div>}
      {error && <div role="alert" style={{ marginBottom: 14, fontSize: 13.5, color: '#8a5a5a', background: 'rgba(138,90,90,.08)', borderRadius: 12, padding: '10px 14px' }}>{error}</div>}

      <section style={{ ...card, padding: '20px 22px', marginBottom: 22 }}>
        <h2 style={{ fontSize: 16, margin: '0 0 12px' }}>Add a new daily task</h2>
        <DailyForm saveLabel="Add task" onSave={add} />
      </section>

      {rows === null
        ? <p style={{ color: '#6a8a98' }}>Loading…</p>
        : rows.length === 0
          ? <div style={{ ...card, padding: '30px 20px', textAlign: 'center', color: '#6a8a98' }}>You haven't added any tasks yet. The site is using its built-in ones.</div>
          : CATEGORIES.map(c => {
              const list = rows.filter(r => r.category === c.id)
              if (list.length === 0) return null
              return (
                <section key={c.id} style={{ marginBottom: 20 }}>
                  <h2 style={{ fontSize: 15, margin: '0 0 10px', color: '#3a5a72' }}>{c.label}</h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {list.map(r => {
                      const st = dailyStatus(r)
                      return (
                        <article key={r.id} style={{ ...card, padding: '14px 18px', opacity: st.live ? 1 : 0.65 }}>
                          {editing === r.id ? (
                            <DailyForm initial={r} saveLabel="Save changes" onSave={v => save(r.id, v)} onCancel={() => setEditing(null)} />
                          ) : (
                            <>
                              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6 }}>{r.body}</p>
                              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 10 }}>
                                <span style={{ fontSize: 12, fontWeight: 700, color: st.live ? '#3e6a55' : '#8a5a5a', background: st.live ? 'rgba(106,138,120,.16)' : 'rgba(138,90,90,.1)', borderRadius: 50, padding: '3px 10px' }}>{st.label}</span>
                                <span style={{ fontSize: 12, color: '#6a8a98' }}>{r.xp} XP</span>
                                {r.translations && Object.keys(r.translations).length > 0 && <span style={{ fontSize: 12, color: '#6a8a98' }}>Translated: {Object.keys(r.translations).join(', ')}</span>}
                                <span style={{ marginLeft: 'auto', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                  <button onClick={() => setEditing(r.id)} style={btn(SOFT, '#3a5a72')}>Edit</button>
                                  {r.ends_on ? <button onClick={() => show(r)} style={btn(SOFT, '#3a5a72')}>{st.live ? 'Keep showing' : 'Show'}</button>
                                    : <button onClick={() => hide(r)} style={btn(SOFT, '#3a5a72')}>Hide</button>}
                                  <button onClick={() => remove(r)} style={btn(BAD)}>Delete</button>
                                </span>
                              </div>
                            </>
                          )}
                        </article>
                      )
                    })}
                  </div>
                </section>
              )
            })}
    </Shell>
  )
}

// ── Comment box (anonymous comments from sailors) ─────────────────────────────
type CommentRow = { id: number; body: string; seen: boolean; created_at: string }

function CommentBoxAdmin({ email, onSignOut, switcher }: { email?: string; onSignOut: () => void; switcher: React.ReactNode }) {
  const [rows, setRows] = useState<CommentRow[] | null>(null)
  const [filter, setFilter] = useState<'new' | 'all'>('new')
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const sb = supabase
    if (!sb) return
    setError('')
    const { data, error } = await sb.from('comment_box').select('id,body,seen,created_at').order('created_at', { ascending: false }).limit(300)
    if (error) { setError(error.message.includes('comment_box') ? 'The comment box table is missing. Run 11-comment-box.sql in Supabase first.' : error.message); setRows([]); return }
    setRows((data ?? []) as CommentRow[])
  }, [])
  useEffect(() => { load() }, [load])

  async function setSeen(r: CommentRow, seen: boolean) {
    if (!supabase) return
    setRows(l => (l ?? []).map(x => x.id === r.id ? { ...x, seen } : x))
    const { error } = await supabase.from('comment_box').update({ seen }).eq('id', r.id)
    if (error) { setError(error.message); load() }
  }
  async function remove(r: CommentRow) {
    if (!supabase || !window.confirm('Delete this comment for good?')) return
    const { error } = await supabase.from('comment_box').delete().eq('id', r.id)
    if (error) { setError(error.message); return }
    setRows(l => (l ?? []).filter(x => x.id !== r.id))
  }
  const unread = (rows ?? []).filter(r => !r.seen).length
  const shown = (rows ?? []).filter(r => filter === 'all' || !r.seen)

  return (
    <Shell email={email} onSignOut={onSignOut}>
      {switcher}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 8 }}>
        <h1 className="font-display" style={{ fontSize: 30, fontWeight: 400, margin: 0 }}>Comment box</h1>
        <button onClick={load} style={{ ...btn(SOFT, '#3a5a72'), marginLeft: 'auto' }}>↻ Refresh</button>
      </div>
      <p style={{ margin: '0 0 18px', fontSize: 14, color: '#6a8a98', lineHeight: 1.6 }}>
        Anonymous comments from the site. They carry no name or account, so you cannot tell who wrote them and cannot reply. If one sounds like someone is in danger, it cannot be traced; that is why the box points people to the Lighthouse section.
      </p>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        {(['new', 'all'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f}
            style={{ ...btn(filter === f ? 'white' : 'rgba(255,255,255,.45)', filter === f ? '#2c4a5c' : '#5a7a92'), border: `1.5px solid ${filter === f ? '#9AB3CA' : 'rgba(154,179,202,.3)'}` }}>
            {f === 'new' ? `New (${unread})` : `All (${rows?.length ?? 0})`}
          </button>
        ))}
      </div>
      {error && <div role="alert" style={{ marginBottom: 14, fontSize: 13.5, color: '#8a5a5a', background: 'rgba(138,90,90,.08)', borderRadius: 12, padding: '10px 14px' }}>{error}</div>}
      {rows === null
        ? <p style={{ color: '#6a8a98' }}>Loading…</p>
        : shown.length === 0
          ? <div style={{ ...card, padding: '30px 20px', textAlign: 'center', color: '#6a8a98' }}><Emo>{filter === 'new' ? 'No new comments. 🌊' : 'No comments yet.'}</Emo></div>
          : <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {shown.map(r => (
                <article key={r.id} style={{ ...card, padding: '16px 18px' }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 12, color: '#8a9aaa', marginBottom: 8, flexWrap: 'wrap' }}>
                    {!r.seen && <span style={{ background: '#c0504d', color: 'white', borderRadius: 50, padding: '2px 9px', fontWeight: 800, fontSize: 11 }}>NEW</span>}
                    <span>{new Date(r.created_at).toLocaleString()}</span>
                  </div>
                  <p style={{ margin: '0 0 12px', fontSize: 15, color: '#2c3a46', lineHeight: 1.65, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{r.body}</p>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button onClick={() => setSeen(r, !r.seen)} style={btn(SOFT, '#3a5a72')}>{r.seen ? 'Mark as new' : 'Mark as read'}</button>
                    <button onClick={() => remove(r)} style={btn('rgba(138,90,90,.14)', '#8a5a5a')}>Delete</button>
                  </div>
                </article>
              ))}
            </div>}
    </Shell>
  )
}

type VisitData = { today: number; yesterday: number; last7: number; last30: number; all_time: number; since: string | null; daily: { day: string; visitors: number }[] }

// How many different people (browsers) opened the site. Each browser counts once per day.
function VisitStats({ email, onSignOut, switcher }: { email?: string; onSignOut: () => void; switcher: React.ReactNode }) {
  const [data, setData] = useState<VisitData | null>(null)
  const [error, setError] = useState('')
  const load = useCallback(async () => {
    if (!supabase) return
    setError('')
    const { data, error } = await supabase.rpc('admin_visit_stats')
    if (error) { setError(error.message.includes('admin_visit_stats') ? 'Visitor counting is not set up yet. Run 16-visits.sql in Supabase first.' : error.message); return }
    setData(data as VisitData)
  }, [])
  useEffect(() => { load() }, [load])

  const card = (label: string, n: number | undefined, sub?: string) => (
    <div style={{ background: 'rgba(255,255,255,.75)', border: '1.5px solid rgba(154,179,202,.3)', borderRadius: 18, padding: '16px 18px' }}>
      <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: '#5a7a82' }}>{label}</div>
      <div className="font-display" style={{ fontSize: 38, lineHeight: 1.1, color: '#2c4a5c', margin: '4px 0' }}>{n === undefined ? '–' : <Odometer value={n} />}</div>
      {sub && <div style={{ fontSize: 12, color: '#7a8a98' }}>{sub}</div>}
    </div>
  )
  const max = Math.max(1, ...(data?.daily ?? []).map(d => d.visitors))

  return (
    <Shell email={email} onSignOut={onSignOut}>
      {switcher}
      <h1 style={{ fontSize: 22, margin: '0 0 6px' }}>Visitors</h1>
      <p style={{ fontSize: 13.5, color: '#5a7a92', margin: '0 0 18px', lineHeight: 1.6 }}>
        Counts different people (browsers), once per day each. Nothing personal is saved. Days are counted in Japan time.
        {data?.since && <> Counting started on {data.since}.</>}
      </p>
      {error && <div role="alert" style={{ background: '#fbeaea', color: '#8a3a3a', padding: '10px 14px', borderRadius: 12, marginBottom: 14, fontSize: 14 }}>{error}</div>}
      {!data && !error && <p>Loading…</p>}
      {data && <>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 12, marginBottom: 22 }}>
          {card('Today', data.today, `Yesterday: ${data.yesterday}`)}
          {card('Last 7 days', data.last7, 'different visitors')}
          {card('Last 30 days', data.last30, 'different visitors')}
          {card('All time', data.all_time, 'different visitors')}
        </div>
        <div style={{ background: 'rgba(255,255,255,.75)', border: '1.5px solid rgba(154,179,202,.3)', borderRadius: 18, padding: '16px 18px' }}>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: '#5a7a82', marginBottom: 12 }}>Last 30 days</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 140 }} role="img" aria-label="Visitors per day for the last 30 days">
            {data.daily.map(d => (
              <div key={d.day} title={`${d.day}: ${d.visitors}`} style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: '100%' }}>
                <div style={{ height: `${(d.visitors / max) * 100}%`, minHeight: d.visitors ? 3 : 1, background: d.visitors ? 'linear-gradient(180deg,#9AB3CA,#7a9ab0)' : 'rgba(154,179,202,.35)', borderRadius: '4px 4px 0 0' }} />
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: '#7a8a98', marginTop: 6 }}>
            <span>{data.daily[0]?.day}</span><span>Busiest day: {max} visitor{max === 1 ? '' : 's'}</span><span>{data.daily[data.daily.length - 1]?.day}</span>
          </div>
        </div>
        <button onClick={load} style={{ ...btn(SOFT, '#3a5a72'), marginTop: 16 }}>Refresh</button>
      </>}
    </Shell>
  )
}

// ── Safety alerts: automatic flags (self-harm words, weight/food numbers) plus a summary of everything waiting ──
type AutoFlag = { flag_id: number; kind: 'message' | 'letter'; ref_id: number; reason: string; resolved: boolean; body: string | null; author_id: string | null; author_name: string | null; room_name: string | null; hidden: boolean; created_at: string }

function SafetyAlerts({ email, onSignOut, switcher, counts, go, onChanged }: { email?: string; onSignOut: () => void; switcher: React.ReactNode; counts: { auto: number; reported: number; crews: number } | null; go: (s: Section) => void; onChanged: () => void }) {
  const [rows, setRows] = useState<AutoFlag[] | null>(null)
  const [open, setOpen] = useState(true)
  const [error, setError] = useState('')
  const [flash, setFlash] = useState('')
  const load = useCallback(async () => {
    if (!supabase) return
    setError('')
    const { data, error } = await supabase.rpc('admin_auto_flags', { p_only_open: open })
    if (error) { setError(error.message.includes('admin_auto_flags') ? 'The safety tools are missing. Run 18-safety-tools.sql in Supabase first.' : error.message); setRows([]); return }
    setRows((data ?? []) as AutoFlag[])
  }, [open])
  useEffect(() => { load() }, [load])
  const say = (m: string) => { setFlash(m); setTimeout(() => setFlash(''), 4000) }

  async function resolve(f: AutoFlag, action: 'dismiss' | 'hide') {
    if (!supabase) return
    const { error } = await supabase.rpc('admin_resolve_auto_flag', { p_flag: f.flag_id, p_action: action })
    if (error) { setError(error.message); return }
    say(action === 'hide' ? 'Message hidden.' : 'Marked as fine.'); await load(); onChanged()
  }
  async function mute(f: AutoFlag) {
    if (!supabase || !f.author_id || !window.confirm(`Mute ${f.author_name ?? 'this sailor'} for 24 hours? They cannot post chat messages or letters until then.`)) return
    const { error } = await supabase.rpc('admin_restrict_sailor', { p_user: f.author_id, p_kind: 'mute', p_hours: 24, p_reason: f.reason })
    if (error) { setError(error.message); return }
    say('Muted for 24 hours.')
  }
  const tile = (label: string, n: number | undefined, to: Section, hint: string) => (
    <button onClick={() => go(to)} style={{ textAlign: 'left', background: n ? 'rgba(200,64,64,.1)' : 'rgba(255,255,255,.75)', border: `1.5px solid ${n ? 'rgba(200,64,64,.35)' : 'rgba(154,179,202,.3)'}`, borderRadius: 18, padding: '14px 16px', cursor: 'pointer', fontFamily: 'inherit', color: '#2c4a5c' }}>
      <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: '#5a7a82' }}>{label}</div>
      <div className="font-display" style={{ fontSize: 34, lineHeight: 1.15 }}>{n ?? '–'}</div>
      <div style={{ fontSize: 12, color: '#7a8a98' }}>{hint}</div>
    </button>
  )
  const when = (iso: string) => { try { return new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) } catch { return '' } }
  return (
    <Shell email={email} onSignOut={onSignOut}>
      {switcher}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 8 }}>
        <h1 className="font-display" style={{ fontSize: 30, fontWeight: 400, margin: 0 }}>Safety alerts</h1>
        <button onClick={() => { load(); onChanged() }} style={{ ...btn(SOFT, '#3a5a72'), marginLeft: 'auto' }}>↻ Refresh</button>
      </div>
      <p style={{ margin: '0 0 16px', fontSize: 14, color: '#6a8a98', lineHeight: 1.6 }}>
        Everything that needs a person to look, in one place. This page checks for new items every minute, and the tab title shows a number when something is waiting. Keep this tab open while you are online.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', gap: 12, marginBottom: 22 }}>
        {tile('Automatic flags', counts?.auto, 'alerts', 'self-harm words, numbers')}
        {tile('Reported messages', counts?.reported, 'flagged', 'reported by sailors')}
        {tile('Crew requests', counts?.crews, 'crews', 'waiting for approval')}
      </div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        <button onClick={() => setOpen(true)} style={btn(open ? GOOD : SOFT, open ? '#fff' : '#3a5a72')}>Needs a look</button>
        <button onClick={() => setOpen(false)} style={btn(!open ? GOOD : SOFT, !open ? '#fff' : '#3a5a72')}>All flags</button>
      </div>
      {flash && <div role="status" style={{ marginBottom: 14, fontSize: 13.5, color: '#3e6a55', background: 'rgba(106,138,120,.16)', borderRadius: 12, padding: '10px 14px' }}>{flash}</div>}
      {error && <div role="alert" style={{ marginBottom: 14, fontSize: 13.5, color: '#8a5a5a', background: 'rgba(138,90,90,.08)', borderRadius: 12, padding: '10px 14px' }}>{error}</div>}
      {rows === null ? <p style={{ color: '#6a8a98' }}>Loading…</p> : rows.length === 0
        ? <div style={{ ...card, padding: '30px 20px', textAlign: 'center', color: '#6a8a98' }}><Emo>{open ? 'Nothing flagged. All clear. 🌊' : 'No flags yet.'}</Emo></div>
        : <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>{rows.map(f => {
          const crisis = /self-harm|suicide/i.test(f.reason)
          return (
            <article key={f.flag_id} style={{ ...card, padding: '16px 20px', borderColor: crisis && !f.resolved ? 'rgba(200,64,64,.45)' : undefined }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: crisis ? '#8a2a2a' : '#7a6a40', background: crisis ? 'rgba(200,64,64,.12)' : 'rgba(196,154,66,.14)', borderRadius: 50, padding: '3px 10px' }}>{crisis ? '⚠ ' : ''}{f.reason}</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#5a7a82', background: 'rgba(154,179,202,.2)', borderRadius: 50, padding: '3px 10px' }}>{f.kind === 'letter' ? 'Letter' : 'Chat message'}</span>
                {f.resolved && <span style={{ fontSize: 12, color: '#3e6a55' }}>Handled</span>}
                <span style={{ marginLeft: 'auto', fontSize: 12, color: '#8a9aaa' }}>{when(f.created_at)}</span>
              </div>
              <p style={{ margin: '0 0 6px', fontSize: 15, lineHeight: 1.6, color: '#2c3a46', background: 'rgba(154,179,202,.12)', borderRadius: 12, padding: '10px 14px', wordBreak: 'break-word', whiteSpace: 'pre-wrap' }}>{f.body ?? '(removed)'}</p>
              <div style={{ fontSize: 12.5, color: '#6a8a98', marginBottom: 12 }}>By <b>{f.author_name ?? 'a sailor'}</b>{f.room_name ? ` in ${f.room_name}` : ''}{f.hidden ? ' · hidden from the chat' : ''}</div>
              {crisis && !f.resolved && <div style={{ fontSize: 12.5, color: '#8a2a2a', background: 'rgba(200,64,64,.08)', borderRadius: 12, padding: '9px 12px', marginBottom: 10, lineHeight: 1.5 }}>This may be someone in distress. They cannot be contacted from here (accounts have no email). If it is a chat message, consider keeping it visible so the crew can respond kindly, and make sure the helplines in the Lighthouse section are easy to find.</div>}
              {!f.resolved && (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button onClick={() => resolve(f, 'dismiss')} style={btn(GOOD)}>It is fine</button>
                  {f.kind === 'message' && !f.hidden && <button onClick={() => resolve(f, 'hide')} style={btn(BAD)}>Hide message</button>}
                  {f.kind === 'letter' && <button onClick={() => go('letters')} style={btn(SOFT, '#3a5a72')}>Open letters</button>}
                  {f.author_id && <button onClick={() => mute(f)} style={btn(SOFT, '#8a5a5a')}>Mute sailor 24 h</button>}
                </div>
              )}
            </article>
          )
        })}</div>}
    </Shell>
  )
}

// ── Mute / ban ────────────────────────────────────────────────────────────────
type Found = { id: string; sailor_name: string; created_at: string; restricted: string | null }
type Restriction = { user_id: string; sailor_name: string; kind: 'mute' | 'ban'; until: string | null; reason: string | null; created_at: string }

function SailorTools({ email, onSignOut, switcher }: { email?: string; onSignOut: () => void; switcher: React.ReactNode }) {
  const [q, setQ] = useState('')
  const [found, setFound] = useState<Found[] | null>(null)
  const [list, setList] = useState<Restriction[] | null>(null)
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [flash, setFlash] = useState('')
  const loadList = useCallback(async () => {
    if (!supabase) return
    const { data, error } = await supabase.rpc('admin_restrictions')
    if (error) { setError(error.message.includes('admin_restrictions') ? 'The mute/ban tools are missing. Run 18-safety-tools.sql in Supabase first.' : error.message); setList([]); return }
    setList((data ?? []) as Restriction[])
  }, [])
  useEffect(() => { loadList() }, [loadList])
  const say = (m: string) => { setFlash(m); setTimeout(() => setFlash(''), 4000) }

  async function search() {
    if (!supabase || q.trim().length < 2) return
    setError('')
    const { data, error } = await supabase.rpc('admin_search_sailors', { p_query: q.trim() })
    if (error) { setError(error.message); return }
    setFound((data ?? []) as Found[])
  }
  async function restrict(f: Found, kind: 'mute' | 'ban', hours: number) {
    if (!supabase) return
    const what = kind === 'ban' ? 'ban (until you lift it)' : `mute for ${hours >= 24 ? hours / 24 + ' day(s)' : hours + ' hours'}`
    if (!window.confirm(`${what[0].toUpperCase()}${what.slice(1)}: ${f.sailor_name}? They will not be able to post chat messages or letters.`)) return
    const { error } = await supabase.rpc('admin_restrict_sailor', { p_user: f.id, p_kind: kind, p_hours: hours, p_reason: reason.trim() || null })
    if (error) { setError(error.message); return }
    say(`${f.sailor_name}: done.`); setFound(fs => fs?.map(x => x.id === f.id ? { ...x, restricted: kind } : x) ?? null); loadList()
  }
  async function lift(id: string, name: string) {
    if (!supabase) return
    const { error } = await supabase.rpc('admin_lift_restriction', { p_user: id })
    if (error) { setError(error.message); return }
    say(`${name} can post again.`); setFound(fs => fs?.map(x => x.id === id ? { ...x, restricted: null } : x) ?? null); loadList()
  }
  const when = (iso: string | null) => (iso ? new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : 'until you lift it')
  return (
    <Shell email={email} onSignOut={onSignOut}>
      {switcher}
      <h1 className="font-display" style={{ fontSize: 30, fontWeight: 400, margin: '0 0 8px' }}>Mute / ban</h1>
      <p style={{ margin: '0 0 16px', fontSize: 14, color: '#6a8a98', lineHeight: 1.6 }}>
        A muted or banned sailor can still read and use quests, but cannot post chat messages or letters. Mutes end by themselves, bans stay until you lift them. Everything you do here is written in the moderation log.
      </p>
      {flash && <div role="status" style={{ marginBottom: 14, fontSize: 13.5, color: '#3e6a55', background: 'rgba(106,138,120,.16)', borderRadius: 12, padding: '10px 14px' }}>{flash}</div>}
      {error && <div role="alert" style={{ marginBottom: 14, fontSize: 13.5, color: '#8a5a5a', background: 'rgba(138,90,90,.08)', borderRadius: 12, padding: '10px 14px' }}>{error}</div>}
      <div style={{ ...card, padding: '18px 20px', marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
          <input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') search() }} placeholder="Find a sailor by name" aria-label="Sailor name" style={{ ...input, flex: '1 1 220px', width: 'auto' }} />
          <button onClick={search} style={btn(GOOD)}>Search</button>
        </div>
        <input value={reason} onChange={e => setReason(e.target.value)} maxLength={300} placeholder="Reason (optional, only you see it)" aria-label="Reason" style={{ ...input, marginBottom: 12 }} />
        {found && found.length === 0 && <p style={{ margin: 0, color: '#6a8a98', fontSize: 14 }}>No sailor found.</p>}
        {found?.map(f => (
          <div key={f.id} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', padding: '10px 0', borderTop: '1px solid rgba(154,179,202,.25)' }}>
            <b style={{ flex: '1 1 140px' }}>{f.sailor_name}</b>
            {f.restricted
              ? <><span style={{ fontSize: 12, fontWeight: 700, color: '#8a5a5a' }}>{f.restricted === 'ban' ? 'Banned' : 'Muted'}</span><button onClick={() => lift(f.id, f.sailor_name)} style={btn(GOOD)}>Lift</button></>
              : <><button onClick={() => restrict(f, 'mute', 24)} style={btn(SOFT, '#8a5a5a')}>Mute 24 h</button><button onClick={() => restrict(f, 'mute', 168)} style={btn(SOFT, '#8a5a5a')}>Mute 7 days</button><button onClick={() => restrict(f, 'ban', 0)} style={btn(BAD)}>Ban</button></>}
          </div>
        ))}
      </div>
      <h2 style={{ fontSize: 17, margin: '0 0 10px' }}>Right now</h2>
      {list === null ? <p style={{ color: '#6a8a98' }}>Loading…</p> : list.length === 0
        ? <div style={{ ...card, padding: '22px 20px', textAlign: 'center', color: '#6a8a98' }}>Nobody is muted or banned.</div>
        : <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>{list.map(r => (
          <div key={r.user_id} style={{ ...card, padding: '12px 16px', display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <b>{r.sailor_name}</b>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#8a5a5a', background: 'rgba(138,90,90,.1)', borderRadius: 50, padding: '3px 10px' }}>{r.kind === 'ban' ? 'Banned' : 'Muted'}</span>
            <span style={{ fontSize: 12.5, color: '#6a8a98' }}>{r.until ? `until ${when(r.until)}` : 'until you lift it'}{r.reason ? ` · ${r.reason}` : ''}</span>
            <button onClick={() => lift(r.user_id, r.sailor_name)} style={{ ...btn(GOOD), marginLeft: 'auto' }}>Lift</button>
          </div>
        ))}</div>}
    </Shell>
  )
}

// ── Moderation log ────────────────────────────────────────────────────────────
type LogRow = { id: number; admin_email: string | null; action: string; target: string | null; detail: string | null; created_at: string }
function ModLog({ email, onSignOut, switcher }: { email?: string; onSignOut: () => void; switcher: React.ReactNode }) {
  const [rows, setRows] = useState<LogRow[] | null>(null)
  const [error, setError] = useState('')
  const load = useCallback(async () => {
    if (!supabase) return
    const { data, error } = await supabase.rpc('admin_mod_log', { p_limit: 300 })
    if (error) { setError(error.message.includes('admin_mod_log') ? 'The log is missing. Run 18-safety-tools.sql in Supabase first.' : error.message); setRows([]); return }
    setRows((data ?? []) as LogRow[])
  }, [])
  useEffect(() => { load() }, [load])
  return (
    <Shell email={email} onSignOut={onSignOut}>
      {switcher}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
        <h1 className="font-display" style={{ fontSize: 30, fontWeight: 400, margin: 0 }}>Moderation log</h1>
        <button onClick={load} style={{ ...btn(SOFT, '#3a5a72'), marginLeft: 'auto' }}>↻ Refresh</button>
      </div>
      <p style={{ margin: '0 0 16px', fontSize: 14, color: '#6a8a98', lineHeight: 1.6 }}>Who approved, rejected, hid, muted or banned what, and when. Newest first. Nothing here can be edited.</p>
      {error && <div role="alert" style={{ marginBottom: 14, fontSize: 13.5, color: '#8a5a5a', background: 'rgba(138,90,90,.08)', borderRadius: 12, padding: '10px 14px' }}>{error}</div>}
      {rows === null ? <p style={{ color: '#6a8a98' }}>Loading…</p> : rows.length === 0
        ? <div style={{ ...card, padding: '26px 20px', textAlign: 'center', color: '#6a8a98' }}>Nothing yet. Actions you take from now on will appear here.</div>
        : <div style={{ ...card, padding: '6px 16px' }}>{rows.map(r => (
          <div key={r.id} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', padding: '10px 0', borderBottom: '1px solid rgba(154,179,202,.2)', fontSize: 13.5 }}>
            <span style={{ color: '#8a9aaa', flex: '0 0 150px' }}>{when(r.created_at)}</span>
            <b style={{ flex: '0 0 150px' }}>{r.action}</b>
            <span style={{ flex: '1 1 160px', color: '#3a5a72' }}>{r.target}{r.detail ? <span style={{ color: '#7a8a98' }}> · {r.detail}</span> : null}</span>
            <span style={{ color: '#8a9aaa', fontSize: 12 }}>{r.admin_email}</span>
          </div>
        ))}</div>}
    </Shell>
  )
}

// ── Growth & mood ─────────────────────────────────────────────────────────────
type Growth = {
  total_users: number; new_today: number; new_7: number; new_30: number; active_today: number; active_7: number
  week_eligible: number; week_returned: number; tasks_today: number; doers_today: number
  letters: { total: number; pending: number; approved: number; rejected: number }
  signups: { day: string; n: number }[]; messages: { day: string; n: number }[]
}
type MoodDay = { day: string; checkins: number; avg_mood: number; m1: number; m2: number; m3: number; m4: number; m5: number }

function Bars({ data, color }: { data: { day: string; n: number }[]; color: string }) {
  const max = Math.max(1, ...data.map(d => d.n))
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 110 }} role="img" aria-label="Chart over time">
        {data.map(d => (
          <div key={d.day} title={`${d.day}: ${d.n}`} style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: '100%' }}>
            <div style={{ height: `${(d.n / max) * 100}%`, minHeight: d.n ? 3 : 1, background: d.n ? color : 'rgba(154,179,202,.35)', borderRadius: '4px 4px 0 0' }} />
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: '#7a8a98', marginTop: 6 }}><span>{data[0]?.day}</span><span>Peak: {max}</span><span>{data[data.length - 1]?.day}</span></div>
    </div>
  )
}

function GrowthStats({ email, onSignOut, switcher }: { email?: string; onSignOut: () => void; switcher: React.ReactNode }) {
  const [g, setG] = useState<Growth | null>(null)
  const [mood, setMood] = useState<MoodDay[] | null>(null)
  const [error, setError] = useState('')
  const load = useCallback(async () => {
    if (!supabase) return
    setError('')
    const [a, b] = await Promise.all([supabase.rpc('admin_growth_stats', { p_days: 30 }), supabase.rpc('admin_mood_summary', { p_days: 30 })])
    if (a.error) { setError(a.error.message.includes('admin_growth_stats') ? 'The stats tools are missing. Run 18-safety-tools.sql in Supabase first.' : a.error.message); return }
    setG(a.data as Growth); setMood((b.data ?? []) as MoodDay[])
  }, [])
  useEffect(() => { load() }, [load])
  const tile = (label: string, n: number | string | undefined, sub?: string) => (
    <div style={{ background: 'rgba(255,255,255,.75)', border: '1.5px solid rgba(154,179,202,.3)', borderRadius: 18, padding: '14px 16px' }}>
      <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: '#5a7a82' }}>{label}</div>
      <div className="font-display" style={{ fontSize: 32, lineHeight: 1.15, color: '#2c4a5c' }}>{typeof n === 'number' ? <Odometer value={n} /> : n ?? '–'}</div>
      {sub && <div style={{ fontSize: 12, color: '#7a8a98' }}>{sub}</div>}
    </div>
  )
  const panel = (title: string, children: React.ReactNode) => (
    <div style={{ background: 'rgba(255,255,255,.75)', border: '1.5px solid rgba(154,179,202,.3)', borderRadius: 18, padding: '16px 18px', marginBottom: 14 }}>
      <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: '#5a7a82', marginBottom: 12 }}>{title}</div>{children}
    </div>
  )
  const retention = g && g.week_eligible > 0 ? `${Math.round((g.week_returned / g.week_eligible) * 100)}%` : '–'
  const moodTotals = (mood ?? []).reduce((s, d) => [s[0] + d.m1, s[1] + d.m2, s[2] + d.m3, s[3] + d.m4, s[4] + d.m5], [0, 0, 0, 0, 0])
  const moodAll = moodTotals.reduce((x, y) => x + y, 0)
  const FACES = ['Very low', 'Low', 'Okay', 'Good', 'Great']
  return (
    <Shell email={email} onSignOut={onSignOut}>
      {switcher}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
        <h1 className="font-display" style={{ fontSize: 30, fontWeight: 400, margin: 0 }}>Growth & mood</h1>
        <button onClick={load} style={{ ...btn(SOFT, '#3a5a72'), marginLeft: 'auto' }}>↻ Refresh</button>
      </div>
      <p style={{ margin: '0 0 16px', fontSize: 14, color: '#6a8a98', lineHeight: 1.6 }}>Whether the site is helping people stay. Days are counted in Japan time. Mood numbers are anonymous totals: you never see who said what, and notes are never shown.</p>
      {error && <div role="alert" style={{ marginBottom: 14, fontSize: 13.5, color: '#8a5a5a', background: 'rgba(138,90,90,.08)', borderRadius: 12, padding: '10px 14px' }}>{error}</div>}
      {!g && !error && <p>Loading…</p>}
      {g && <>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 12, marginBottom: 14 }}>
          {tile('Sailors', g.total_users, `${g.new_7} new in 7 days`)}
          {tile('New today', g.new_today, `${g.new_30} in 30 days`)}
          {tile('Active today', g.active_today, `${g.active_7} in the last 7 days`)}
          {tile('Come back after a week', retention, `${g.week_returned} of ${g.week_eligible} older sailors`)}
          {tile('Tasks done today', g.tasks_today, `by ${g.doers_today} sailors`)}
        </div>
        {panel('New sailors per day', <Bars data={g.signups} color="linear-gradient(180deg,#9AB3CA,#7a9ab0)" />)}
        {panel('Chat messages per day', <Bars data={g.messages} color="linear-gradient(180deg,#b9a2c8,#8a7aa8)" />)}
        {panel('Letters', <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap', fontSize: 14 }}>
          <span>Written: <b>{g.letters.total}</b></span><span>Shared: <b>{g.letters.approved}</b></span><span>Waiting: <b>{g.letters.pending}</b></span><span>Not shared: <b>{g.letters.rejected}</b></span>
          <span style={{ color: '#7a8a98' }}>{g.letters.total ? `${Math.round((g.letters.approved / g.letters.total) * 100)}% shared` : ''}</span></div>)}
        {panel('How sailors said they feel (last 30 days)', moodAll === 0 ? <span style={{ color: '#7a8a98', fontSize: 14 }}>No check-ins yet.</span> : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>{moodTotals.map((n, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13.5 }}>
              <span style={{ flex: '0 0 74px' }}>{FACES[i]}</span>
              <div style={{ flex: 1, height: 12, background: 'rgba(154,179,202,.25)', borderRadius: 8, overflow: 'hidden' }}><div style={{ width: `${(n / moodAll) * 100}%`, height: '100%', background: 'linear-gradient(90deg,#9AB3CA,#c49a42)' }} /></div>
              <span style={{ flex: '0 0 40px', textAlign: 'right', color: '#5a7a82' }}>{n}</span>
            </div>))}<div style={{ fontSize: 12, color: '#7a8a98' }}>{moodAll} check-ins in total</div></div>
        ))}
      </>}
    </Shell>
  )
}

// ── Announcements (a small banner on the public site) ─────────────────────────
function Announcements({ email, onSignOut, switcher }: { email?: string; onSignOut: () => void; switcher: React.ReactNode }) {
  const [msg, setMsg] = useState('')
  const [kind, setKind] = useState<'info' | 'warn'>('info')
  const [hours, setHours] = useState(24)
  const [current, setCurrent] = useState<{ message: string; kind: string; ends_at: string | null }[] | null>(null)
  const [error, setError] = useState('')
  const [flash, setFlash] = useState('')
  const load = useCallback(async () => {
    if (!supabase) return
    const { data } = await supabase.from('announcements').select('message,kind,ends_at').order('created_at', { ascending: false }).limit(1)
    setCurrent((data ?? []) as { message: string; kind: string; ends_at: string | null }[])
  }, [])
  useEffect(() => { load() }, [load])
  const say = (m: string) => { setFlash(m); setTimeout(() => setFlash(''), 4000) }
  async function post() {
    if (!supabase || !msg.trim()) return
    setError('')
    const { error } = await supabase.rpc('admin_post_announcement', { p_message: msg.trim(), p_kind: kind, p_hours: hours })
    if (error) { setError(error.message.includes('admin_post_announcement') ? 'The announcement tools are missing. Run 18-safety-tools.sql in Supabase first.' : error.message); return }
    setMsg(''); say('Posted. Visitors see it within a minute or when they reload.'); load()
  }
  async function clear() {
    if (!supabase) return
    const { error } = await supabase.rpc('admin_clear_announcements')
    if (error) { setError(error.message); return }
    say('Banner removed.'); load()
  }
  return (
    <Shell email={email} onSignOut={onSignOut}>
      {switcher}
      <h1 className="font-display" style={{ fontSize: 30, fontWeight: 400, margin: '0 0 8px' }}>Announcements</h1>
      <p style={{ margin: '0 0 16px', fontSize: 14, color: '#6a8a98', lineHeight: 1.6 }}>One short message that appears as a small banner at the bottom of every page, for things like "chat is paused tonight" or "a new crew opened". Posting a new one replaces the old one. Visitors can close it.</p>
      {flash && <div role="status" style={{ marginBottom: 14, fontSize: 13.5, color: '#3e6a55', background: 'rgba(106,138,120,.16)', borderRadius: 12, padding: '10px 14px' }}>{flash}</div>}
      {error && <div role="alert" style={{ marginBottom: 14, fontSize: 13.5, color: '#8a5a5a', background: 'rgba(138,90,90,.08)', borderRadius: 12, padding: '10px 14px' }}>{error}</div>}
      <div style={{ ...card, padding: '18px 20px', marginBottom: 18 }}>
        <textarea value={msg} onChange={e => setMsg(e.target.value)} maxLength={240} rows={3} placeholder="Write the message (up to 240 characters)" style={{ ...input, resize: 'vertical', marginBottom: 10 }} />
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <select value={kind} onChange={e => setKind(e.target.value as 'info' | 'warn')} aria-label="Style" style={{ ...input, width: 'auto' }}><option value="info">Friendly (blue)</option><option value="warn">Important (gold)</option></select>
          <select value={hours} onChange={e => setHours(Number(e.target.value))} aria-label="How long" style={{ ...input, width: 'auto' }}><option value={6}>Show for 6 hours</option><option value={24}>Show for 1 day</option><option value={72}>Show for 3 days</option><option value={168}>Show for 7 days</option><option value={0}>Until I remove it</option></select>
          <button onClick={post} disabled={!msg.trim()} style={{ ...btn(GOOD), marginLeft: 'auto', opacity: msg.trim() ? 1 : .5 }}>Post banner</button>
        </div>
      </div>
      <h2 style={{ fontSize: 17, margin: '0 0 10px' }}>On the site now</h2>
      {current === null ? <p style={{ color: '#6a8a98' }}>Loading…</p> : current.length === 0
        ? <div style={{ ...card, padding: '20px', textAlign: 'center', color: '#6a8a98' }}>No banner is showing.</div>
        : <div style={{ ...card, padding: '14px 18px', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}><span style={{ flex: 1, minWidth: 200 }}>{current[0].message}</span><button onClick={clear} style={btn(BAD)}>Remove</button></div>}
    </Shell>
  )
}

// ── Backup: download your data as files ───────────────────────────────────────
const csvCell = (v: unknown) => { const s = v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v); return `"${s.replace(/"/g, '""')}"` }
function download(name: string, rows: Record<string, unknown>[]) {
  const cols = Array.from(new Set(rows.flatMap(r => Object.keys(r))))
  const csv = '\ufeff' + [cols.map(csvCell).join(','), ...rows.map(r => cols.map(c => csvCell(r[c])).join(','))].join('\r\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a'); a.href = url; a.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`; a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

function Backup({ email, onSignOut, switcher }: { email?: string; onSignOut: () => void; switcher: React.ReactNode }) {
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [flash, setFlash] = useState('')
  async function run(name: string, fetcher: () => PromiseLike<{ data: unknown; error: { message: string } | null }>) {
    setBusy(name); setError('')
    const { data, error } = await fetcher()
    setBusy('')
    if (error) { setError(`${name}: ${error.message}`); return }
    const rows = (data ?? []) as Record<string, unknown>[]
    download(name, rows.map(r => { const o = { ...r }; const p = o.profiles as { sailor_name?: string } | { sailor_name?: string }[] | null | undefined; if ('profiles' in o) { o.sailor = (Array.isArray(p) ? p[0] : p)?.sailor_name ?? ''; delete o.profiles } return o }))
    setFlash(`${name}: ${rows.length} rows saved to your downloads.`); setTimeout(() => setFlash(''), 5000)
  }
  const sb = supabase
  const items: { name: string; text: string; go: () => void }[] = sb ? [
    { name: 'letters', text: 'Every letter, with its status, review note, translations and writer name', go: () => run('letters', () => sb.from('letters').select('id,body,status,review_note,reviewed_at,created_at,translations,profiles(sailor_name)').order('created_at', { ascending: false }).limit(5000)) },
    { name: 'comments', text: 'The anonymous comment box', go: () => run('comments', () => sb.from('comment_box').select('id,body,seen,created_at').order('created_at', { ascending: false }).limit(5000)) },
    { name: 'moderation-log', text: 'The moderation log', go: () => run('moderation-log', () => sb.rpc('admin_mod_log', { p_limit: 500 })) },
    { name: 'mood-totals', text: 'Anonymous daily mood totals (no names, no notes)', go: () => run('mood-totals', () => sb.rpc('admin_mood_summary', { p_days: 365 })) },
  ] : []
  return (
    <Shell email={email} onSignOut={onSignOut}>
      {switcher}
      <h1 className="font-display" style={{ fontSize: 30, fontWeight: 400, margin: '0 0 8px' }}>Backup</h1>
      <p style={{ margin: '0 0 16px', fontSize: 14, color: '#6a8a98', lineHeight: 1.6 }}>Download your data as spreadsheet files (CSV), so nothing depends on one service. These files can contain private writing, so keep them somewhere safe and do not share them. Supabase also keeps its own backups: see Database → Backups in its dashboard.</p>
      {flash && <div role="status" style={{ marginBottom: 14, fontSize: 13.5, color: '#3e6a55', background: 'rgba(106,138,120,.16)', borderRadius: 12, padding: '10px 14px' }}>{flash}</div>}
      {error && <div role="alert" style={{ marginBottom: 14, fontSize: 13.5, color: '#8a5a5a', background: 'rgba(138,90,90,.08)', borderRadius: 12, padding: '10px 14px' }}>{error}</div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>{items.map(i => (
        <div key={i.name} style={{ ...card, padding: '14px 18px', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ flex: 1, minWidth: 220, fontSize: 14.5 }}>{i.text}</span>
          <button onClick={i.go} disabled={!!busy} style={{ ...btn(GOOD), opacity: busy ? .6 : 1 }}>{busy === i.name ? 'Preparing…' : 'Download'}</button>
        </div>
      ))}</div>
    </Shell>
  )
}

function AdminArea({ email, onSignOut }: { email?: string; onSignOut: () => void }) {
  const [section, setSection] = useState<Section>('alerts')
  const [counts, setCounts] = useState<{ auto: number; reported: number; crews: number } | null>(null)
  const refreshCounts = useCallback(async () => {
    if (!supabase) return
    const { data } = await supabase.rpc('admin_alert_counts')
    if (data) setCounts(data as { auto: number; reported: number; crews: number })
  }, [])
  useEffect(() => { refreshCounts(); const t = setInterval(refreshCounts, 60000); return () => clearInterval(t) }, [refreshCounts])
  useEffect(() => { refreshCounts() }, [section, refreshCounts])
  const total = counts ? counts.auto + counts.reported + counts.crews : 0
  useEffect(() => { document.title = total ? `(${total}) Eunora admin` : 'Eunora admin'; return () => { document.title = 'Eunora – Still Sailing' } }, [total])
  const badge: Partial<Record<Section, number>> = { alerts: counts?.auto, flagged: counts?.reported, crews: counts?.crews }
  const switcher = <SectionTabs section={section} onChange={setSection} badge={badge} />
  if (section === 'alerts') return <SafetyAlerts email={email} onSignOut={onSignOut} switcher={switcher} counts={counts} go={setSection} onChanged={refreshCounts} />
  if (section === 'visits') return <VisitStats email={email} onSignOut={onSignOut} switcher={switcher} />
  if (section === 'growth') return <GrowthStats email={email} onSignOut={onSignOut} switcher={switcher} />
  if (section === 'flagged') return <FlaggedMessages email={email} onSignOut={onSignOut} switcher={switcher} />
  if (section === 'sailors') return <SailorTools email={email} onSignOut={onSignOut} switcher={switcher} />
  if (section === 'crews') return <CrewRequests email={email} onSignOut={onSignOut} switcher={switcher} />
  if (section === 'daily') return <DailyTasks email={email} onSignOut={onSignOut} switcher={switcher} />
  if (section === 'comments') return <CommentBoxAdmin email={email} onSignOut={onSignOut} switcher={switcher} />
  if (section === 'bonus') return <BonusChallenges email={email} onSignOut={onSignOut} switcher={switcher} />
  if (section === 'announce') return <Announcements email={email} onSignOut={onSignOut} switcher={switcher} />
  if (section === 'log') return <ModLog email={email} onSignOut={onSignOut} switcher={switcher} />
  if (section === 'export') return <Backup email={email} onSignOut={onSignOut} switcher={switcher} />
  return <ReviewQueue email={email} onSignOut={onSignOut} switcher={switcher} />
}

export default function AdminPage() {
  const [session, setSession] = useState<Session | undefined>(undefined)
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null)

  useEffect(() => {
    const sb = supabase
    if (!sb) { setSession(null); return }
    sb.auth.getSession().then(({ data }: { data: { session: Session } }) => setSession(data.session))
    const { data: sub } = sb.auth.onAuthStateChange((_e: string, s: Session) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  const uid = session?.user.id
  useEffect(() => {
    if (!supabase || !uid) { setIsAdmin(null); return }
    let cancelled = false
    supabase.rpc('is_admin').then(({ data }: { data: boolean | null }) => { if (!cancelled) setIsAdmin(!!data) })
    return () => { cancelled = true }
  }, [uid])

  const signOut = () => { supabase?.auth.signOut() }

  if (session === undefined) return <Shell><p style={{ color: '#6a8a98' }}>Loading…</p></Shell>
  if (!session) return <AdminLogin />
  if (isAdmin === null) return <Shell email={session.user.email} onSignOut={signOut}><p style={{ color: '#6a8a98' }}>Checking access…</p></Shell>
  if (!isAdmin) return (
    <Shell email={session.user.email} onSignOut={signOut}>
      <div style={{ ...card, maxWidth: 440, margin: '40px auto 0', padding: '30px 26px', textAlign: 'center' }}>
        <h1 className="font-display" style={{ fontSize: 24, fontWeight: 400, margin: '0 0 10px' }}>Not an admin account</h1>
        <p style={{ fontSize: 14, color: '#6a8a98', lineHeight: 1.6, margin: '0 0 18px' }}>You're logged in as {session.user.email ?? 'this account'}, which isn't on the admin list. Log out and sign in with your admin account.</p>
        <button onClick={signOut} style={btn('linear-gradient(135deg,#9AB3CA,#7a9ab0)')}>Log out</button>
      </div>
    </Shell>
  )
  return <AdminArea email={session.user.email} onSignOut={signOut} />
}
