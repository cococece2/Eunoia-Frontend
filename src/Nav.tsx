import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Icon } from './icons'
import { useI18n, LanguageToggle } from './i18n'
import { MyLettersButton, useMyLetters } from './MyLetters'
import { NotificationsButton } from './Notifications'

// Every part of the page, grouped. To add a section to the menu, add a line here.
type Item = { href: string; label: string; icon: string }
type Group = { id: string; label: string; icon: string; items: Item[] }
const GROUPS: Group[] = [
  { id: 'voyage', label: 'Voyage', icon: 'compass', items: [
    { href: '#destination', label: 'Choose destination', icon: 'map' },
    { href: '#quests', label: 'Quests', icon: 'star' },
    { href: '#storm', label: 'Your voyage ahead', icon: 'telescope' },
  ] },
  { id: 'community', label: 'Community', icon: 'chatBubble', items: [
    { href: '#letters', label: 'Letters in bottles', icon: 'letter' },
    { href: '#chat', label: 'Crew chat', icon: 'chatBubble' },
    { href: '#feedback', label: 'Comment box', icon: 'text' },
  ] },
  { id: 'ship', label: 'My ship', icon: 'boat', items: [
    { href: '#sailor', label: 'Sailor & cabin', icon: 'seashell' },
    { href: '#notebook', label: 'Notebook', icon: 'journal' },
  ] },
  { id: 'learn', label: 'Learn & help', icon: 'lantern', items: [
    { href: '#lighthouse', label: 'The Lighthouse', icon: 'lantern' },
    { href: '#shore', label: 'Stay connected', icon: 'anchor' },
  ] },
]

type Props = {
  active: string
  destChip: ReactNode            // the little "→ Kyoto" shown next to the name, or null
  user: { id: string; sailor: string } | null
  onLogin: () => void
  onAccount: () => void
  onLogout: () => void
}

export default function Nav({ active, destChip, user, onLogin, onAccount, onLogout }: Props) {
  const { t } = useI18n()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState<string | null>(null)   // which dropdown is open: a group id, 'profile' or 'mobile'
  const bar = useRef<HTMLElement>(null)
  const { unseen } = useMyLetters(user?.id)

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 40)
    h()
    window.addEventListener('scroll', h, { passive: true })
    return () => window.removeEventListener('scroll', h)
  }, [])

  // Close any open menu when clicking elsewhere or pressing Escape
  useEffect(() => {
    if (!open) return
    const down = (e: PointerEvent) => { if (bar.current && !bar.current.contains(e.target as Node)) setOpen(null) }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null) }
    document.addEventListener('pointerdown', down)
    document.addEventListener('keydown', key)
    return () => { document.removeEventListener('pointerdown', down); document.removeEventListener('keydown', key) }
  }, [open])

  const light = false   // the bar is always a soft glass strip with dark text, so it stays readable over any picture
  const ink = light ? 'white' : '#3a5a72'
  const soft = light ? 'rgba(255,255,255,.78)' : '#6a8a98'
  const chip: CSSProperties = {
    background: light ? 'rgba(255,255,255,.2)' : 'rgba(154,179,202,.18)', color: ink,
    border: light ? '1px solid rgba(255,255,255,.38)' : '1px solid rgba(154,179,202,.3)',
    borderRadius: 50, fontSize: 12, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase',
    backdropFilter: 'blur(4px)', cursor: 'pointer', fontFamily: 'Quicksand,sans-serif', padding: '7px 14px',
  }
  const go = () => setOpen(null)
  const groupActive = (g: Group) => g.items.some(i => i.href.slice(1) === active)

  const menuCard: CSSProperties = {
    position: 'absolute', top: 'calc(100% + 10px)', background: 'rgba(255,255,255,.98)', borderRadius: 18,
    boxShadow: '0 18px 44px rgba(44,74,92,.22)', border: '1px solid rgba(154,179,202,.25)', padding: 8, minWidth: 230, zIndex: 60,
  }
  const rowStyle = (on: boolean): CSSProperties => ({
    display: 'flex', alignItems: 'center', gap: 12, padding: '11px 14px', borderRadius: 12, width: '100%',
    background: on ? 'rgba(154,179,202,.2)' : 'transparent', color: '#2c4a5c', fontSize: 14, fontWeight: on ? 700 : 600,
    textDecoration: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', fontFamily: 'Quicksand,sans-serif', position: 'relative',
  })
  const Ico = ({ name }: { name: string }) => <span style={{ width: 30, display: 'inline-flex', justifyContent: 'center', flexShrink: 0 }}><Icon name={name} em={1.4} /></span>
  const initial = (user?.sailor ?? '?').slice(0, 1).toUpperCase()

  return (
    <nav ref={bar} aria-label={t("Main menu")} className="topbar" style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50, display: 'flex', alignItems: 'center', gap: 14,
      background: scrolled || open ? 'rgba(223,234,235,.94)' : 'rgba(223,234,235,.62)',
      backdropFilter: 'blur(14px)',
      boxShadow: scrolled ? '0 1px 0 rgba(154,179,202,.3)' : 'none', transition: 'background .3s, box-shadow .3s',
    }}>
      {/* Left: name */}
      <a href="#hero" onClick={go} className="font-display" style={{ color: '#2c4a5c', fontSize: 18, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none', flexShrink: 0 }}>
        <span style={{ color: '#7a9ab0', display: 'inline-flex' }}><Icon name="anchor" em={1.15} /></span> Eunora
        {destChip && <span className="nav-dest-label" style={{ fontFamily: 'Quicksand,sans-serif', fontStyle: 'normal', fontWeight: 400, fontSize: 12, color: soft, display: 'inline-flex', alignItems: 'center', gap: 6 }}>{destChip}</span>}
      </a>

      {/* Middle: the dropdown tabs (large screens) */}
      <div className="nav-desktop" style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4 }}>
        {GROUPS.map(g => {
          const on = groupActive(g)
          return (
            <div key={g.id} style={{ position: 'relative' }}>
              <button type="button" aria-haspopup="menu" aria-expanded={open === g.id} onClick={() => setOpen(open === g.id ? null : g.id)}
                style={{ background: open === g.id ? 'rgba(154,179,202,.22)' : 'transparent', color: on || open === g.id ? (light ? 'white' : '#2c4a5c') : soft, border: 'none', borderRadius: 50, padding: '9px 14px', fontSize: 13, fontWeight: 700, letterSpacing: '.04em', cursor: 'pointer', fontFamily: 'Quicksand,sans-serif', display: 'inline-flex', alignItems: 'center', gap: 6, borderBottom: on ? `2px solid ${light ? 'rgba(255,255,255,.8)' : '#9AB3CA'}` : '2px solid transparent' }}>
                {t(g.label)} <span aria-hidden style={{ fontSize: 9, transform: open === g.id ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }}>▼</span>
              </button>
              {open === g.id && (
                <div role="menu" className="animate-fade-in-up" style={{ ...menuCard, left: '50%', marginLeft: -115 }}>
                  {g.items.map(i => (
                    <a key={i.href} role="menuitem" href={i.href} onClick={go} style={rowStyle(i.href.slice(1) === active)}>
                      <Ico name={i.icon} /> {t(i.label)}
                    </a>
                  ))}
                </div>
              )}
            </div>
          )
        })}
        <a href="#lighthouse" onClick={go} style={{ marginLeft: 8, background: 'rgba(196,154,66,.16)', color: light ? 'white' : '#7a5020', padding: '8px 16px', borderRadius: 50, textDecoration: 'none', fontSize: 12.5, fontWeight: 700, border: '1px solid rgba(196,154,66,.42)', whiteSpace: 'nowrap' }}>{t("Get help now")}</a>
      </div>
      <div className="nav-spacer" style={{ flex: 1 }} />

      {/* Right: language, notifications, profile */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
        <span className="nav-desktop"><LanguageToggle style={{ ...chip, padding: '7px 12px' }} /></span>
        {user && <NotificationsButton uid={user.id} variant="icon" style={chip} />}
        {user ? (
          <div style={{ position: 'relative' }}>
            {/* The menu stays mounted (just hidden) so the letters and notifications windows keep working */}
            <button type="button" aria-haspopup="menu" aria-expanded={open === 'profile'} aria-label={t("My profile")} onClick={() => setOpen(open === 'profile' ? null : 'profile')}
              style={{ ...chip, padding: '4px 10px 4px 4px', display: 'inline-flex', alignItems: 'center', gap: 8, position: 'relative', textTransform: 'none', letterSpacing: 0 }}>
              <span style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg,#9AB3CA,#7a9ab0)', color: 'white', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14 }}>{initial}</span>
              <span className="nav-profile-name" style={{ maxWidth: 110, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.sailor}</span>
              <span aria-hidden style={{ fontSize: 9 }}>▼</span>
              {unseen > 0 && <span aria-hidden style={{ position: 'absolute', top: -2, right: -2, width: 12, height: 12, borderRadius: '50%', background: '#c0504d', border: '2px solid white' }} />}
            </button>
            <div role="menu" className="animate-fade-in-up" style={{ ...menuCard, right: 0, minWidth: 250, display: open === 'profile' ? 'block' : 'none' }}>
              <div style={{ padding: '10px 14px 12px', borderBottom: '1px solid rgba(154,179,202,.25)', marginBottom: 6 }}>
                <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: '#7a9ab0' }}>{t("Signed in as")}</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: '#2c4a5c', wordBreak: 'break-word' }}>{user.sailor}</div>
              </div>
              <MyLettersButton uid={user.id} variant="row" onOpen={go} style={rowStyle(false)} />
              <button type="button" role="menuitem" onClick={() => { go(); onAccount() }} style={rowStyle(false)}><Ico name="lock" /> {t("My account")}</button>
              <button type="button" role="menuitem" onClick={() => { go(); onLogout() }} style={{ ...rowStyle(false), color: '#8a5a5a' }}><Ico name="wave2" /> {t("Log out")}</button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={onLogin} style={{ ...chip, padding: '8px 18px' }}>{t("Log in")}</button>
        )}

        {/* Phones and tablets: one menu button */}
        <button type="button" className="nav-burger" aria-label={open === 'mobile' ? t("Close menu") : t("Open menu")} aria-expanded={open === 'mobile'} onClick={() => setOpen(open === 'mobile' ? null : 'mobile')}
          style={{ ...chip, padding: 0, width: 38, height: 38, borderRadius: '50%', alignItems: 'center', justifyContent: 'center', fontSize: 18, lineHeight: 1 }}>
          {open === 'mobile' ? '✕' : '☰'}
        </button>
      </div>

      {/* The phone / tablet menu: everything in one scrolling sheet */}
      {open === 'mobile' && (
        <div className="nav-sheet animate-fade-in-up" role="menu" style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: 'rgba(248,243,238,.98)', backdropFilter: 'blur(14px)', maxHeight: 'calc(100vh - 56px)', overflowY: 'auto', padding: '8px 16px 22px', boxShadow: '0 20px 40px rgba(44,74,92,.2)', borderTop: '1px solid rgba(154,179,202,.25)' }}>
          {GROUPS.map(g => (
            <div key={g.id} style={{ marginTop: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: '#7a9ab0', padding: '4px 12px' }}>{t(g.label)}</div>
              {g.items.map(i => (
                <a key={i.href} role="menuitem" href={i.href} onClick={go} style={{ ...rowStyle(i.href.slice(1) === active), minHeight: 46 }}>
                  <Ico name={i.icon} /> {t(i.label)}
                </a>
              ))}
            </div>
          ))}
          <a href="#lighthouse" onClick={go} style={{ display: 'block', textAlign: 'center', marginTop: 18, background: 'rgba(196,154,66,.14)', color: '#7a5020', padding: '14px 0', borderRadius: 50, textDecoration: 'none', fontSize: 15, fontWeight: 700, border: '1.5px solid rgba(196,154,66,.35)' }}>{t("Get help now")}</a>
          <div style={{ marginTop: 16, display: 'flex', justifyContent: 'center' }}><LanguageToggle style={{ ...chip, color: '#3a5a72' }} /></div>
        </div>
      )}
    </nav>
  )
}
