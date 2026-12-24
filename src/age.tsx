import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { supabase } from './lib/supabase'
import { useI18n } from './i18n'

/* Age gate: Eunora is for ages 13 and up. We ask for birth month and year, and we do NOT store them.
   We only remember (a) in this browser that someone said they are under 13, and (b) on the account that the person confirmed 13+. */
const BLOCK_KEY = 'eunora-under13'
export const isBlockedHere = () => { try { return localStorage.getItem(BLOCK_KEY) === '1' } catch { return false } }
export const markBlockedHere = () => { try { localStorage.setItem(BLOCK_KEY, '1') } catch { /* ignore */ } }

/** True if someone born in this month and year could still be under 13 today (we count to the END of the birth month, to be safe). */
export function isUnder13(year: number, month: number, now = new Date()): boolean {
  const thirteenth = new Date(year + 13, month, 1) // first day of the month AFTER their 13th-birthday month
  return now < thirteenth
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const sel: React.CSSProperties = { flex: 1, minWidth: 0, padding: '11px 12px', borderRadius: 14, border: '1.5px solid rgba(154,179,202,.28)', background: 'rgba(255,255,255,.85)', fontSize: 15, color: '#2c4a5c', fontFamily: 'inherit' }

export function BirthFields({ month, year, setMonth, setYear }: { month: string; year: string; setMonth: (v: string) => void; setYear: (v: string) => void }) {
  const { t } = useI18n()
  const thisYear = new Date().getFullYear()
  const years = Array.from({ length: 80 }, (_, i) => thisYear - i)
  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <select aria-label={t("Birth month")} value={month} onChange={e => setMonth(e.target.value)} style={sel}>
        <option value="">{t("Month")}</option>{MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
      </select>
      <select aria-label={t("Birth year")} value={year} onChange={e => setYear(e.target.value)} style={sel}>
        <option value="">{t("Year")}</option>{years.map(y => <option key={y} value={y}>{y}</option>)}
      </select>
    </div>
  )
}

export function UnderAgeNotice() {
  const { t } = useI18n()
  return (
    <div role="alert" style={{ background: 'rgba(154,179,202,.14)', borderRadius: 16, padding: '16px 18px', fontSize: 14.5, lineHeight: 1.7, color: '#3a5a6c' }}>
      <b>{t("Eunora is for people aged 13 and older.")}</b><br />
      {t("We are sorry, we cannot make an account for you. We did not save anything about you. If you are struggling, please talk to a parent, a teacher or a doctor you trust, or use the Get help now button for a helpline.")}
    </div>
  )
}

/** Shown once to accounts that were made before the age question existed. Under 13 means they are logged out. */
export function AgeConfirm({ userId, signOut }: { userId: string; signOut: () => void }) {
  const { t } = useI18n()
  const [need, setNeed] = useState(false)
  const [month, setMonth] = useState(''); const [year, setYear] = useState('')
  const [under, setUnder] = useState(false); const [err, setErr] = useState('')
  useEffect(() => {
    let off = false
    if (!supabase) return
    supabase.auth.getUser().then(({ data }) => { if (!off && data?.user && !data.user.user_metadata?.age_ok) setNeed(true) })
    return () => { off = true }
  }, [userId])
  if (!need) return null
  async function go(e: React.FormEvent) {
    e.preventDefault()
    if (!month || !year) return setErr(t("Please choose your birth month and year."))
    if (isUnder13(Number(year), Number(month))) { markBlockedHere(); setUnder(true); return }
    await supabase?.auth.updateUser({ data: { age_ok: true } })
    setNeed(false)
  }
  return createPortal(
    <div style={{ position: 'fixed', inset: 0, zIndex: 400, background: 'rgba(30,50,64,.55)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div role="dialog" aria-modal="true" style={{ background: '#f7f3ef', borderRadius: 26, padding: '28px 26px', maxWidth: 440, width: '100%' }}>
        {under ? (<>
          <UnderAgeNotice />
          <button onClick={signOut} style={{ marginTop: 16, border: 'none', borderRadius: 50, padding: '12px 22px', background: '#9AB3CA', color: 'white', fontWeight: 700, cursor: 'pointer' }}>{t("OK")}</button>
        </>) : (<form onSubmit={go}>
          <h2 className="font-display" style={{ fontSize: 26, fontWeight: 400, margin: '0 0 8px', color: '#2c4a5c' }}>{t("One quick question")}</h2>
          <p style={{ fontSize: 14.5, lineHeight: 1.65, color: '#4a6a7c', margin: '0 0 14px' }}>{t("Eunora is for people aged 13 and older. When were you born? We do not save your answer. We only note that you are old enough.")}</p>
          <BirthFields month={month} year={year} setMonth={setMonth} setYear={setYear} />
          {err && <div role="alert" style={{ marginTop: 10, fontSize: 13, color: '#8a5a5a' }}>{err}</div>}
          <button type="submit" style={{ marginTop: 16, border: 'none', borderRadius: 50, padding: '12px 24px', background: '#9AB3CA', color: 'white', fontWeight: 700, cursor: 'pointer' }}>{t("Continue")}</button>
        </form>)}
      </div>
    </div>, document.body)
}
