import { useEffect, useState } from 'react'
import { Icon } from './icons'
import Anchor from './imports/Anchor.png'
import type { AuthResult } from './useAuth'
import { useI18n } from './i18n'
import { NAME_OK } from './lib/loginName'
import { BirthFields, UnderAgeNotice, isBlockedHere, markBlockedHere, isUnder13 } from './age'
import { openInfo } from './Extras'

const SAILOR_NAMES = ['CoralDrifter','TealHarbor','SeaSprite','SilverWave','MoonRipple','PearlTide','AquaLight','StormBreaker']
const suggestName = () => `${SAILOR_NAMES[Math.floor(Math.random() * SAILOR_NAMES.length)]}${Math.floor(Math.random() * 90) + 10}`

type Props = {
  reason?: string   // why we are asking, e.g. "Create an account to choose your destination"
  enabled: boolean
  onClose: () => void
  signIn: (nameOrEmail: string, password: string) => Promise<AuthResult>
  signUp: (sailorName: string, password: string) => Promise<AuthResult>
  resetPassword: (sailorName: string, code: string, newPassword: string) => Promise<AuthResult>
}

const input: React.CSSProperties = {
  width: '100%', background: 'rgba(255,255,255,.8)', border: '1.5px solid rgba(154,179,202,.28)',
  borderRadius: 14, padding: '12px 16px', fontSize: 14, color: '#2c4a5c', outline: 'none',
  fontFamily: 'Quicksand,sans-serif', transition: 'border-color .2s',
}
const label: React.CSSProperties = { fontSize: 12, fontWeight: 700, color: '#5a7a82', letterSpacing: '.06em', textTransform: 'uppercase', marginBottom: 6, display: 'block' }

export default function AuthPage({ enabled, onClose, signIn, signUp, resetPassword, reason }: Props) {
  const { t, tr } = useI18n()
  const [mode, setMode] = useState<'login' | 'join' | 'reset'>('login')
  const [who, setWho] = useState('')          // sailor name on log in / reset (or an email for older accounts)
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [name, setName] = useState(suggestName)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [bMonth, setBMonth] = useState(''); const [bYear, setBYear] = useState(''); const [agree, setAgree] = useState(false)
  const [blocked, setBlocked] = useState(isBlockedHere)

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(''); setNotice('')
    if (mode === 'join') {
      if (!NAME_OK.test(name.trim())) return setError(t("Use 3 to 20 letters, numbers or underscores for your sailor name."))
      if (!bMonth || !bYear) return setError(t("Please choose your birth month and year."))
      if (isUnder13(Number(bYear), Number(bMonth))) { markBlockedHere(); setBlocked(true); return }
      if (!agree) return setError(t("Please tick the box to say you agree to the Terms of use and Privacy page."))
    }
    if (mode === 'join' || mode === 'reset') {
      if (password.length < 8) return setError(t("Your password needs at least 8 characters."))
      if (password !== confirm) return setError(t("The two passwords do not match. Please retype it."))
    }
    setBusy(true)
    const res = mode === 'login' ? await signIn(who.trim(), password)
      : mode === 'join' ? await signUp(name.trim(), password)
      : await resetPassword(who.trim(), code, password)
    setBusy(false)
    if (res.error) return setError(t(res.error))
    onClose()   // a new recovery code, if there is one, is shown by the page behind this window
  }

  const focus = (e: React.FocusEvent<HTMLInputElement>) => { e.target.style.borderColor = 'rgba(154,179,202,.65)' }
  const blur = (e: React.FocusEvent<HTMLInputElement>) => { e.target.style.borderColor = 'rgba(154,179,202,.28)' }

  return (
    <div className="scroll-modal-wrap" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="animate-fade-in-up" role="dialog" aria-modal="true" aria-label={t("Log in")}
        style={{ position: 'relative', width: '100%', maxWidth: 420, maxHeight: '94vh', overflowY: 'auto', background: 'linear-gradient(180deg,#f8f3ee 0%,#dfeaeb 100%)', borderRadius: 24, padding: '36px 32px 30px', boxShadow: '0 28px 70px rgba(44,74,92,.25)', border: '1.5px solid rgba(154,179,202,.25)' }}>
        <button onClick={onClose} aria-label={t("Close")} style={{ position: 'absolute', top: 14, right: 16, background: 'none', border: 'none', fontSize: 20, color: '#8aa4b0', cursor: 'pointer' }}>✕</button>

        <div style={{ textAlign: 'center', marginBottom: 22 }}>
          <img src={Anchor} alt="" style={{ width: 34, height: 34, objectFit: 'contain', marginBottom: 10 }} />
          {reason && (
            <div role="status" style={{ marginBottom: 14, fontSize: 13.5, lineHeight: 1.55, color: '#5a4020', background: 'rgba(196,154,66,.12)', border: '1px solid rgba(196,154,66,.3)', borderRadius: 14, padding: '10px 14px' }}><Icon name="lock" /> {reason}</div>
          )}
          <h2 className="font-display" style={{ fontSize: 30, fontWeight: 400, color: '#2c4a5c', lineHeight: 1.2, margin: 0 }}>
            {mode === 'login' ? tr("Welcome <i>back</i>") : mode === 'join' ? tr("Join the <i>crew</i>") : tr("Reset your <i>password</i>")}
          </h2>
          <p style={{ fontSize: 14, color: '#6a8a98', lineHeight: 1.6, margin: '10px 0 0' }}>
            {mode === 'login' ? t("Pick up your voyage where you left off.") : mode === 'join' ? t("Save your XP and quests, and chat with the crew.") : t("Use the recovery code you saved when you joined.")}
          </p>
        </div>

        {mode !== 'reset' && <div style={{ display: 'flex', background: 'rgba(154,179,202,.16)', borderRadius: 50, padding: 4, marginBottom: 20 }}>
          {(['login', 'join'] as const).map(m => (
            <button key={m} type="button" onClick={() => { setMode(m); setError(''); setNotice('') }}
              style={{ flex: 1, border: 'none', borderRadius: 50, padding: '9px 0', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'Quicksand,sans-serif', transition: 'all .2s',
                background: mode === m ? 'white' : 'transparent', color: mode === m ? '#2c4a5c' : '#6a8a98', boxShadow: mode === m ? '0 2px 8px rgba(44,74,92,.1)' : 'none' }}>
              {m === 'login' ? t("Log in") : t("Sign up")}
            </button>
          ))}
        </div>}

        {!enabled && (
          <div style={{ background: 'rgba(196,154,66,.1)', border: '1px solid rgba(196,154,66,.3)', borderRadius: 14, padding: '10px 14px', fontSize: 12.5, color: '#5a4020', lineHeight: 1.55, marginBottom: 16 }}>
            {t("Login isn't switched on yet. Add your Supabase keys (see SETUP.md) and this form will work.")}
          </div>
        )}

        {mode === 'join' && blocked ? <UnderAgeNotice /> : <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {mode === 'join' ? (
            <div>
              <label style={label} htmlFor="sailor">{t("Your sailor name")}</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input id="sailor" value={name} onChange={e => setName(e.target.value.replace(/[^A-Za-z0-9_]/g, ''))} maxLength={20} autoComplete="username" autoCapitalize="none" spellCheck={false} style={input} onFocus={focus} onBlur={blur} />
                <button type="button" onClick={() => setName(suggestName())} title={t("Suggest another name")}
                  style={{ border: '1.5px solid rgba(154,179,202,.28)', background: 'rgba(255,255,255,.8)', borderRadius: 14, padding: '0 14px', cursor: 'pointer', fontSize: 16 }}><Icon name="shimmer" em={1.3} /></button>
              </div>
              <div style={{ fontSize: 11.5, color: '#8a9aaa', marginTop: 6, lineHeight: 1.5 }}>{t("You log in with this name, and it is the only name the crew sees. No email needed. Use letters, numbers and _ only.")}</div>
            </div>
          ) : (
            <div>
              <label style={label} htmlFor="who">{t("Sailor name")}</label>
              <input id="who" required value={who} onChange={e => setWho(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} style={input} onFocus={focus} onBlur={blur} />
              {mode === 'login' && <div style={{ fontSize: 11.5, color: '#8a9aaa', marginTop: 6, lineHeight: 1.5 }}>{t("Signed up with an email before? You can type that email here instead.")}</div>}
            </div>
          )}
          {mode === 'reset' && (
            <div>
              <label style={label} htmlFor="code">{t("Recovery code")}</label>
              <input id="code" required value={code} onChange={e => setCode(e.target.value.toUpperCase())} autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="XXXX-XXXX-XXXX-XXXX-XXXX" style={{ ...input, fontFamily: 'ui-monospace, Menlo, monospace', letterSpacing: '.06em' }} onFocus={focus} onBlur={blur} />
            </div>
          )}
          <div>
            <label style={label} htmlFor="password">{mode === 'reset' ? t("New password") : t("Password")}</label>
            <input id="password" type="password" required autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={password} onChange={e => setPassword(e.target.value)} style={input} onFocus={focus} onBlur={blur} />
          </div>
          {mode !== 'login' && (
            <div>
              <label style={label} htmlFor="confirm">{t("Retype password")}</label>
              <input id="confirm" type="password" required autoComplete="new-password" value={confirm} onChange={e => setConfirm(e.target.value)} style={input} onFocus={focus} onBlur={blur} />
              {confirm.length > 0 && (
                <div role="status" style={{ fontSize: 11.5, marginTop: 6, color: confirm === password ? '#4a6a58' : '#8a5a5a' }}>
                  {confirm === password ? t("The passwords match.") : t("The passwords do not match yet.")}
                </div>
              )}
            </div>
          )}

          {mode === 'join' && (<>
            <div>
              <label style={label}>{t("Your birth month and year")}</label>
              <BirthFields month={bMonth} year={bYear} setMonth={setBMonth} setYear={setBYear} />
              <div style={{ fontSize: 11.5, color: '#8a9aaa', marginTop: 6, lineHeight: 1.5 }}>{t("Eunora is for people aged 13 and older. We do not save your birth date.")}</div>
            </div>
            <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 13, color: '#4a6a7c', lineHeight: 1.55, cursor: 'pointer' }}>
              <input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} style={{ marginTop: 3, width: 18, height: 18 }} />
              <span>{t("I am 13 or older. I agree to the")} <button type="button" onClick={() => openInfo('terms')} style={{ border: 'none', background: 'none', padding: 0, color: '#3a6a8c', textDecoration: 'underline', cursor: 'pointer', font: 'inherit' }}>{t("Terms of use")}</button> {t("and the")} <button type="button" onClick={() => openInfo('privacy')} style={{ border: 'none', background: 'none', padding: 0, color: '#3a6a8c', textDecoration: 'underline', cursor: 'pointer', font: 'inherit' }}>{t("Privacy page")}</button>.</span>
            </label>
          </>)}

          {error && <div role="alert" style={{ fontSize: 13, color: '#8a5a5a', background: 'rgba(138,90,90,.08)', borderRadius: 12, padding: '9px 14px', lineHeight: 1.5 }}>{error}</div>}
          {notice && <div style={{ fontSize: 13, color: '#4a6a58', background: 'rgba(106,138,120,.12)', borderRadius: 12, padding: '9px 14px', lineHeight: 1.5 }}>{notice}</div>}

          <button type="submit" disabled={busy || !enabled}
            style={{ marginTop: 4, background: busy || !enabled ? 'rgba(154,179,202,.3)' : 'linear-gradient(135deg,#9AB3CA,#7a9ab0)', color: 'white', border: 'none', borderRadius: 50, padding: '14px 0', fontSize: 15, fontWeight: 700, letterSpacing: '.04em', cursor: busy || !enabled ? 'default' : 'pointer', fontFamily: 'Quicksand,sans-serif', transition: 'all .2s' }}>
            {busy ? t("Setting sail…") : mode === 'login' ? t("Log in") : mode === 'join' ? t("Join the crew") : t("Reset my password")}
          </button>
          {mode === 'login' && (
            <button type="button" onClick={() => { setMode('reset'); setError(''); setNotice('') }}
              style={{ background: 'none', border: 'none', color: '#5a7a92', fontSize: 13, textDecoration: 'underline', cursor: 'pointer', fontFamily: 'Quicksand,sans-serif' }}>{t("Forgot your password?")}</button>
          )}
          {mode === 'reset' && (
            <button type="button" onClick={() => { setMode('login'); setError(''); setNotice('') }}
              style={{ background: 'none', border: 'none', color: '#5a7a92', fontSize: 13, textDecoration: 'underline', cursor: 'pointer', fontFamily: 'Quicksand,sans-serif' }}>{t("Back to log in")}</button>
          )}
        </form>}

        <p style={{ fontSize: 11.5, color: '#8a9aaa', textAlign: 'center', lineHeight: 1.6, margin: '18px 0 0' }}>
          {t("Peer support run by volunteers, not a substitute for professional help.")}
        </p>
        <p style={{ fontSize: 12.5, textAlign: 'center', margin: '8px 0 0' }}>
          <a href="#lighthouse" onClick={onClose} style={{ color: '#8a5a2a', fontWeight: 700 }}>{t("In crisis? Get help now")}</a>
        </p>
      </div>
    </div>
  )
}
