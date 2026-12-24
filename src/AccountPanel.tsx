import { useEffect, useState } from 'react'
import { useI18n } from './i18n'
import type { AuthResult } from './useAuth'
import { supabase } from './lib/supabase'

type Props = {
  sailor: string
  onNewCode: () => Promise<AuthResult>
  onLogout: () => void
  onClose: () => void
}

/** "My account": who is logged in, a fresh recovery code if they lost theirs, and Log out. */
export default function AccountPanel({ sailor, onNewCode, onLogout, onClose }: Props) {
  const { t } = useI18n()
  const [sure, setSure] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [delStep, setDelStep] = useState(0)
  const [delErr, setDelErr] = useState('')

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  async function deleteAll() {
    setDelErr('')
    const { error } = await supabase!.rpc('delete_my_account')
    if (error) { setDelErr(error.message.includes('delete_my_account') ? t("Deleting is not set up yet. Please contact the makers.") : t("Could not delete. Please try again.")); return }
    onLogout()
  }

  async function make() {
    setError(''); setBusy(true)
    const res = await onNewCode()
    setBusy(false)
    if (res.error) setError(t(res.error))
    else onClose()   // the new code is shown by the page behind this window
  }

  const row: React.CSSProperties = { background: 'rgba(255,255,255,.7)', borderRadius: 16, padding: '14px 16px' }
  const small: React.CSSProperties = { fontSize: 11.5, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: '#5a7a82', marginBottom: 4 }
  const pill: React.CSSProperties = { background: 'white', color: '#2c4a5c', border: '1.5px solid rgba(154,179,202,.4)', borderRadius: 50, padding: '10px 20px', fontSize: 13.5, fontWeight: 700, cursor: 'pointer', fontFamily: 'Quicksand,sans-serif' }

  return (
    <div className="scroll-modal-wrap" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="animate-fade-in-up" role="dialog" aria-modal="true" aria-label={t("My account")}
        style={{ position: 'relative', width: '100%', maxWidth: 420, maxHeight: '94vh', overflowY: 'auto', background: 'linear-gradient(180deg,#f8f3ee 0%,#dfeaeb 100%)', borderRadius: 24, padding: '32px 28px 26px', boxShadow: '0 28px 70px rgba(44,74,92,.3)' }}>
        <button onClick={onClose} aria-label={t("Close")} style={{ position: 'absolute', top: 14, right: 16, background: 'none', border: 'none', fontSize: 20, color: '#8aa4b0', cursor: 'pointer' }}>✕</button>
        <h2 className="font-display" style={{ fontSize: 26, fontWeight: 400, color: '#2c4a5c', margin: '0 0 18px' }}>{t("My account")}</h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={row}>
            <div style={small}>{t("Your sailor name")}</div>
            <div style={{ fontSize: 16, color: '#2c4a5c', fontWeight: 700 }}>{sailor}</div>
          </div>
          <div style={row}>
            <div style={small}>{t("Recovery code")}</div>
            <div style={{ fontSize: 13, color: '#5a7a82', lineHeight: 1.55, marginBottom: 10 }}>
              {t("Lost your recovery code, or want a fresh one? Making a new one stops the old one from working.")}
            </div>
            {!sure ? (
              <button type="button" onClick={() => setSure(true)} style={pill}>{t("Make a new recovery code")}</button>
            ) : (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" onClick={make} disabled={busy} style={pill}>{busy ? t("Making…") : t("Yes, make a new one")}</button>
                <button type="button" onClick={() => setSure(false)} style={{ ...pill, background: 'transparent', border: 'none', color: '#6a8a98' }}>{t("Cancel")}</button>
              </div>
            )}
            {error && <div role="alert" style={{ fontSize: 13, color: '#8a5a5a', marginTop: 10, lineHeight: 1.5 }}>{error}</div>}
          </div>
        </div>

        {supabase && (
          <div style={{ ...row, marginTop: 12 }}>
            <div style={small}>{t("Delete my account")}</div>
            <div style={{ fontSize: 13, color: '#5a7a82', lineHeight: 1.55, marginBottom: 10 }}>{t("This erases your account, progress, letters and chat messages for good. It cannot be undone.")}</div>
            {delStep === 0 ? <button type="button" onClick={() => setDelStep(1)} style={{ ...pill, color: '#8a3a3a' }}>{t("Delete my account")}</button> : (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" onClick={deleteAll} style={{ ...pill, background: '#8a3a3a', color: 'white', border: 'none' }}>{t("Yes, delete everything")}</button>
                <button type="button" onClick={() => setDelStep(0)} style={{ ...pill, background: 'transparent', border: 'none', color: '#6a8a98' }}>{t("Cancel")}</button>
              </div>)}
            {delErr && <div role="alert" style={{ fontSize: 13, color: '#8a5a5a', marginTop: 8 }}>{delErr}</div>}
          </div>)}

        <button type="button" onClick={onLogout}
          style={{ marginTop: 18, width: '100%', background: 'rgba(154,179,202,.2)', color: '#3a5a72', border: 'none', borderRadius: 50, padding: '12px 0', fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'Quicksand,sans-serif' }}>
          {t("Log out")}
        </button>
      </div>
    </div>
  )
}
