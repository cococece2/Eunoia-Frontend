import { useEffect, useState } from 'react'
import { Icon, Emo } from './icons'
import { supabase } from './lib/supabase'
import { useI18n } from './i18n'
import { LETTER_PROMPTS, rulesAccepted, acceptRules, RulesModal } from './Extras'

// Same shape as the built-in LETTERS in App.tsx, so the existing bottles and scroll can show them.
export type UserLetter = { id: number; name: string; preview: string; glassColor: string; delay: string; text: string; translations?: Record<string, string> | null; previewTr?: Record<string, string> }

type UserLetterRow = {
  id: number
  body: string
  translations?: Record<string, string> | null
  profiles?: { sailor_name?: string | null } | { sailor_name?: string | null }[] | null
}

const GLASS = ['#4e7d70', '#3d6878', '#4a6875', '#7d6040', '#3d6880', '#4a5878']

/** Letters written by users that an admin has approved (status = 'approved'). */
export function useUserLetters(): UserLetter[] {
  const [letters, setLetters] = useState<UserLetter[]>([])
  useEffect(() => {
    const sb = supabase
    if (!sb) return
    let cancelled = false
    sb.from('letters')
      .select('id,body,translations,profiles(sailor_name)')
      .eq('status', 'approved')
      .order('created_at', { ascending: false })
      .limit(300)
      .then(({ data }: { data: UserLetterRow[] | null }) => {
        if (cancelled || !data) return
        setLetters(data.map((r, i: number) => {
          const text = String(r.body)
          const first = text.split(/[.!?\n]/)[0].trim()
          const preview = (first.length > 48 ? first.slice(0, 48).trim() : first) + '…'
          // A short title for each language, taken from the start of that translation.
          const previewTr: Record<string, string> = {}
          for (const [code, tx] of Object.entries(r.translations ?? {})) {
            const f1 = String(tx).split(/[.!?。！？\n]/)[0].trim()
            if (f1) previewTr[code] = (f1.length > 28 ? f1.slice(0, 28).trim() : f1) + '…'
          }
          const profile = Array.isArray(r.profiles) ? r.profiles[0] : r.profiles
          return {
            id: 1000 + Number(r.id), // offset so it never clashes with the built-in letters
            name: profile?.sailor_name ?? 'A sailor',
            preview,
            glassColor: GLASS[i % GLASS.length],
            delay: `${(i % 6) * 0.3}s`,
            text,
            translations: r.translations ?? null,
            previewTr,
          }
        }))
      })
    return () => { cancelled = true }
  }, [])
  return letters
}

const MIN = 50
const MAX = 1500

function WriteLetterModal({ user, onClose }: { user: { id: string; sailor: string } | null; onClose: () => void }) {
  const { t, tr } = useI18n()
  const [text, setText] = useState('')
  const [agree, setAgree] = useState(false)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  const len = text.trim().length
  const valid = len >= MIN && len <= MAX && agree

  const [showRules, setShowRules] = useState(false)
  async function submit() {
    if (!valid || busy) return
    if (supabase && user && !(await rulesAccepted())) { setShowRules(true); return }
    setBusy(true); setError('')
    if (supabase && user) {
      const { error } = await supabase.from('letters').insert({ user_id: user.id, body: text.trim() })
      if (error) {
        setBusy(false)
        setError(/row-level security|violates/i.test(error.message)
          ? t("You can seal up to 3 bottles a day. Please try again tomorrow.")
          : t("Could not seal the bottle. Please try again."))
        return
      }
    }
    setBusy(false); setDone(true)
  }

  return (
    <div className="scroll-modal-wrap" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="scroll-modal open" role="dialog" aria-modal="true" aria-label={t("Write a letter in a bottle")} style={{ maxHeight: '92vh', display: 'flex', flexDirection: 'column' }}>
        <div className="scroll-rod" style={{ margin: '0 -2px' }} />
        <div className="scroll-body" style={{ overflowY: 'auto', position: 'relative', textAlign: 'left' }}>
          <button onClick={onClose} aria-label={t("Close")} style={{ position: 'absolute', top: 14, right: 16, background: 'rgba(58,42,26,.08)', border: 'none', color: '#6a5030', width: 30, height: 30, borderRadius: '50%', cursor: 'pointer', fontSize: 17 }}>✕</button>

          {done ? (
            <div style={{ textAlign: 'center', padding: '30px 6px' }}>
              <div style={{ marginBottom: 12 }}><Icon name="heartLetter" size={52} /></div>
              <div className="font-display" style={{ color: '#3a2a1a', fontWeight: 600, fontSize: 22, marginBottom: 10 }}>{t("Your bottle is sealed")}</div>
              <p style={{ color: '#5a4020', lineHeight: 1.75, fontSize: 14.5, fontFamily: "'Playfair Display',Georgia,serif", margin: '0 0 22px' }}>
                {supabase ? t("A person reads every letter before it floats out to sea, so it may take a little while to appear. Thank you for sharing your story. It could be exactly what someone needs.") : t("Preview mode: letters are only saved once login is connected.")}
              </p>
              <button onClick={onClose} style={{ background: 'linear-gradient(135deg,#9AB3CA,#7a9ab0)', color: 'white', border: 'none', borderRadius: 50, padding: '11px 30px', fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'Quicksand,sans-serif' }}>{t("Close")}</button>
            </div>
          ) : (
            <>
              <div className="font-display" style={{ color: '#3a2a1a', fontWeight: 600, fontSize: 21, marginBottom: 4, paddingRight: 30 }}>{t("Write a letter in a bottle")}</div>
              <div style={{ fontSize: 11, color: '#9a8060', letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: 14 }}>
                {user ? t("Signed as {name}", { name: user.sailor }) : t("Preview")}
              </div>

              <div style={{ background: 'rgba(154,128,80,.1)', border: '1px solid rgba(154,128,80,.25)', borderRadius: 12, padding: '10px 14px', fontSize: 12.5, color: '#5a4020', lineHeight: 1.6, marginBottom: 14 }}>
                {tr("Write to someone who is struggling right now: how it felt, what helped, what you wish you'd known. Please <b>leave out numbers</b> (weights, calories, sizes), <b>methods or tips</b>, and <b>real names</b>. Letters that don't follow this can't be shared.")}
              </div>

              <div style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 11.5, color: '#9a8060', letterSpacing: '.06em', textTransform: 'uppercase', marginBottom: 6 }}>{t("Need a place to start?")}</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {LETTER_PROMPTS.map(p => (
                    <button key={p} type="button" onClick={() => setText(x => (x.trim() ? x.replace(/\s*$/, '\n\n') : '') + t(p) + ' ')}
                      style={{ background: 'rgba(255,255,255,.5)', border: '1px solid rgba(154,128,80,.3)', borderRadius: 50, padding: '5px 12px', fontSize: 12, color: '#5a4020', cursor: 'pointer', fontFamily: 'inherit' }}>{t(p)}</button>
                  ))}
                </div>
              </div>
              <textarea value={text} onChange={e => setText(e.target.value)} rows={9} maxLength={MAX} placeholder={t("Dear sailor…")}
                style={{ width: '100%', resize: 'vertical', background: 'rgba(255,255,255,.45)', border: '1.5px solid rgba(154,128,80,.25)', borderRadius: 12, padding: '12px 14px', fontFamily: "'Playfair Display',Georgia,serif", fontSize: 14.5, lineHeight: '26px', color: '#3a2a1a', outline: 'none' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: len < MIN ? '#9a8060' : '#6a8a78', margin: '6px 2px 12px' }}>
                <span>{len < MIN ? t("{n} more characters to go", { n: MIN - len }) : t("Looks good")}</span>
                <span>{len} / {MAX}</span>
              </div>

              <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 12.5, color: '#5a4020', lineHeight: 1.55, cursor: 'pointer', marginBottom: 14 }}>
                <input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} style={{ marginTop: 3 }} />
                <span>{t("I understand my letter will be read by a person first, and if approved it will be shown to everyone under my sailor name.")}</span>
              </label>

              <div style={{ fontSize: 12, color: '#8a7050', lineHeight: 1.6, marginBottom: 14 }}>
                {t("If you're struggling right now, please don't wait for a reply here. {crisis}, or visit the Lighthouse.", { crisis: t("Call or text 988 (US) or your local emergency number") })}
              </div>

              {error && <div role="alert" style={{ fontSize: 13, color: '#8a5a5a', background: 'rgba(138,90,90,.08)', borderRadius: 10, padding: '8px 12px', marginBottom: 12 }}>{error}</div>}

              <button onClick={submit} disabled={!valid || busy}
                style={{ width: '100%', background: valid && !busy ? 'linear-gradient(135deg,#9AB3CA,#7a9ab0)' : 'rgba(154,179,202,.3)', color: 'white', border: 'none', borderRadius: 50, padding: '13px 0', fontSize: 15, fontWeight: 700, cursor: valid && !busy ? 'pointer' : 'default', fontFamily: 'Quicksand,sans-serif', letterSpacing: '.04em' }}>
                {busy ? t("Sealing…") : t("Seal the bottle")}
              </button>
            </>
          )}
        </div>
        <div className="scroll-rod" style={{ margin: '0 -2px' }} />
      </div>
      {showRules && <RulesModal onClose={() => setShowRules(false)} onAgree={async () => { await acceptRules(); setShowRules(false); submit() }} />}
    </div>
  )
}

/** A button that opens the "write a letter" scroll. Asks people to log in first. */
export function WriteLetterButton({ user, onLogin }: { user: { id: string; sailor: string } | null; onLogin: () => void }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  return (
    <>
      <button onClick={() => (user || !supabase ? setOpen(true) : onLogin())}
        style={{ background: 'rgba(255,255,255,.55)', color: '#3a5a72', border: '1.5px solid rgba(154,179,202,.5)', borderRadius: 50, padding: '12px 28px', fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'Quicksand,sans-serif', backdropFilter: 'blur(8px)', transition: 'all .2s' }}>
        <Icon name="letter" size={26}/> {t("Write your own letter")}
      </button>
      {open && <WriteLetterModal user={user} onClose={() => setOpen(false)} />}
    </>
  )
}
