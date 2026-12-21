import { useState } from 'react'
import { useI18n } from './i18n'

/** Shows a new recovery code and will not go away until the person says they saved it. */
export default function RecoveryCodeModal({ code, sailor, onDone }: { code: string; sailor: string; onDone: () => void }) {
  const { t } = useI18n()
  const [saved, setSaved] = useState(false)
  const [copied, setCopied] = useState(false)

  async function copy() {
    try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* the code is still on screen */ }
  }
  function download() {
    const text = `Eunora recovery code\nSailor name: ${sailor}\nRecovery code: ${code}\n\nKeep this private. Anyone with it can reset your password.\n`
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }))
    const a = document.createElement('a')
    a.href = url; a.download = 'eunora-recovery-code.txt'; a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const secondary: React.CSSProperties = { flex: 1, background: 'white', color: '#2c4a5c', border: '1.5px solid rgba(154,179,202,.4)', borderRadius: 50, padding: '10px 0', fontSize: 13.5, fontWeight: 700, cursor: 'pointer', fontFamily: 'Quicksand,sans-serif' }

  return (
    <div className="scroll-modal-wrap" style={{ zIndex: 400 }}>
      <div className="animate-fade-in-up" role="dialog" aria-modal="true" aria-label={t("Your recovery code")}
        style={{ position: 'relative', width: '100%', maxWidth: 440, maxHeight: '94vh', overflowY: 'auto', background: 'linear-gradient(180deg,#f8f3ee 0%,#dfeaeb 100%)', borderRadius: 24, padding: '30px 26px 24px', boxShadow: '0 28px 70px rgba(44,74,92,.3)' }}>
        <h2 className="font-display" style={{ fontSize: 26, fontWeight: 400, color: '#2c4a5c', margin: '0 0 8px', textAlign: 'center' }}>{t("Save your recovery code")}</h2>
        <p style={{ fontSize: 14, color: '#5a7a82', lineHeight: 1.6, margin: '0 0 16px', textAlign: 'center' }}>
          {t("If you ever forget your password, this code is the only way back into your account. We cannot see it or send it to you.")}
        </p>

        <div style={{ background: 'white', border: '1.5px dashed rgba(154,179,202,.6)', borderRadius: 16, padding: '16px 10px', textAlign: 'center', fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 'clamp(12px, 4.2vw, 19px)', fontWeight: 700, letterSpacing: '.02em', whiteSpace: 'nowrap', color: '#2c4a5c', userSelect: 'all' }}>
          {code}
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
          <button type="button" onClick={copy} style={secondary}>{copied ? t("Copied!") : t("Copy")}</button>
          <button type="button" onClick={download} style={secondary}>{t("Save as a file")}</button>
        </div>

        <p style={{ fontSize: 12.5, color: '#7a8a96', lineHeight: 1.6, margin: '14px 0 0' }}>
          {t("Take a screenshot or write it down. Keep it private: anyone who has it can reset your password.")}
        </p>

        <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginTop: 16, fontSize: 14, color: '#2c4a5c', cursor: 'pointer', lineHeight: 1.5 }}>
          <input type="checkbox" checked={saved} onChange={e => setSaved(e.target.checked)} style={{ width: 20, height: 20, marginTop: 1, flexShrink: 0 }} />
          {t("I have saved my recovery code somewhere safe.")}
        </label>

        <button type="button" disabled={!saved} onClick={onDone}
          style={{ marginTop: 16, width: '100%', background: saved ? 'linear-gradient(135deg,#9AB3CA,#7a9ab0)' : 'rgba(154,179,202,.3)', color: 'white', border: 'none', borderRadius: 50, padding: '14px 0', fontSize: 15, fontWeight: 700, cursor: saved ? 'pointer' : 'default', fontFamily: 'Quicksand,sans-serif' }}>
          {t("Continue")}
        </button>
      </div>
    </div>
  )
}
