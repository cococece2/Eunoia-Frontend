import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Icon } from './icons'
import { useI18n, LanguageToggle, LANGS } from './i18n'
import { revealSection } from './fx'
import { MyLettersButton, useMyLetters } from './MyLetters'
import { NotificationsButton } from './Notifications'

// Every part of the page, grouped. To add a section to the menu, add a line here.
type Item = { href: string; label: string }
type Group = { id: string; label: string; items: Item[] }
const GROUPS: Group[] = [
  { id: 'voyage', label: 'Voyage', items: [
    { href: '#destination', label: 'Choose destination' },
    { href: '#quests', label: 'Quests' },
    { href: '#storm', label: 'Your voyage ahead' },
  ] },
  { id: 'community', label: 'Community', items: [
    { href: '#letters', label: 'Letters in bottles' },
    { href: '#chat', label: 'Crew chat' },
    { href: '#feedback', label: 'Comment box' },
  ] },
  { id: 'ship', label: 'My ship', items: [
    { href: '#sailor', label: 'Sailor & cabin' },
    { href: '#notebook', label: 'Notebook' },
  ] },
  { id: 'learn', label: 'Learn & help', items: [
    { href: '#lighthouse', label: 'The Lighthouse' },
    { href: '#shore', label: 'Stay connected' },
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

const BIG = "'Playfair Display', Georgia, 'Times New Roman', serif"   // web-safe fallbacks after the site font

export default function Nav({ active, destChip, user, onLogin, onAccount, onLogout }: Props) {
  const { t, lang, setLang } = useI18n()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState<'menu' | 'profile' | 'lang' | null>(null)
  const [group, setGroup] = useState<string | null>(null)       // which menu part is expanded
  const bar = useRef<HTMLElement>(null)
  const { unseen } = useMyLetters(user?.id)

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 40)
    h()
    window.addEventListener('scroll', h, { passive: true })
    return () => window.removeEventListener('scroll', h)
  }, [])

  // Close menus with Escape; close the profile menu when clicking elsewhere
  useEffect(() => {
    if (!open) return
    const down = (e: PointerEvent) => { if ((open === 'profile' || open === 'lang') && bar.current && !bar.current.contains(e.target as Node)) setOpen(null) }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null) }
    document.addEventListener('pointerdown', down)
    document.addEventListener('keydown', key)
    return () => { document.removeEventListener('pointerdown', down); document.removeEventListener('keydown', key) }
  }, [open])

  // While the big menu is open the page behind it should not scroll
  useEffect(() => {
    if (open !== 'menu') return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.body.setAttribute('data-menu','1')
    return () => { document.body.style.overflow = prev; document.body.removeAttribute('data-menu') }
  }, [open])

  // While a dropdown is open, hide the little notifications popup so they do not overlap
  useEffect(() => {
    if (open === 'lang' || open === 'profile') document.body.setAttribute('data-dd', '1')
    else document.body.removeAttribute('data-dd')
    return () => document.body.removeAttribute('data-dd')
  }, [open])
  // The menu wipes away diagonally before it is removed, so keep it on screen for a moment after closing
  const [leaving, setLeaving] = useState(false)
  const close = () => {
    if (open === 'menu') { setLeaving(true); setTimeout(() => setLeaving(false), 280) }
    setOpen(null)
  }
  // A menu link: close the menu, then let the section wipe in
  const go = (href: string) => (e: React.MouseEvent) => { e.preventDefault(); close(); revealSection(href) }
  function toggleMenu() {
    if (open === 'menu') return close()
    // open with the part you are currently reading already expanded
    setGroup(GROUPS.find(g => g.items.some(i => i.href.slice(1) === active))?.id ?? null)
    setOpen('menu')
  }

  const ink = '#2c4a5c'
  // At the very top the bar is see-through so it blends into the sky.
  // Once you scroll (or open the menu) it turns pale with dark text.
  const atTop = !scrolled && open !== 'menu'
  const barInk = ink
  const chip: CSSProperties = {
    background: atTop ? 'rgba(255,255,255,.35)' : 'rgba(154,179,202,.18)', color: '#3a5a72', border: atTop ? '1px solid rgba(154,179,202,.45)' : '1px solid rgba(154,179,202,.3)',
    borderRadius: 50, fontSize: 12, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase',
    cursor: 'pointer', fontFamily: 'Quicksand,sans-serif', padding: '7px 14px',
  }
  const menuCard: CSSProperties = {
    position: 'absolute', top: 'calc(100% + 10px)', right: 0, background: 'rgba(255,255,255,.98)', borderRadius: 18, minWidth: 250,
    boxShadow: '0 18px 44px rgba(44,74,92,.22)', border: '1px solid rgba(154,179,202,.25)', padding: 8, zIndex: 60,
  }
  const rowStyle: CSSProperties = {
    display: 'flex', alignItems: 'center', gap: 12, padding: '11px 14px', borderRadius: 12, width: '100%',
    background: 'transparent', color: ink, fontSize: 14, fontWeight: 600, textDecoration: 'none', border: 'none',
    cursor: 'pointer', textAlign: 'left', fontFamily: 'Quicksand,sans-serif', position: 'relative',
  }
  const Ico = ({ name }: { name: string }) => <span style={{ width: 30, display: 'inline-flex', justifyContent: 'center', flexShrink: 0 }}><Icon name={name} em={1.4} /></span>
  const initial = (user?.sailor ?? '?').slice(0, 1).toUpperCase()

  // The small caps links along the bottom of the big menu
  const strip: CSSProperties = {
    background: 'none', border: 'none', color: ink, fontFamily: 'Quicksand,sans-serif', fontSize: 12.5, fontWeight: 700,
    letterSpacing: '.18em', textTransform: 'uppercase', cursor: 'pointer', textDecoration: 'none', padding: '14px 18px',
  }

  return (
    <>
      <nav ref={bar} aria-label={t("Main menu")} className="topbar" style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50, display: 'flex', alignItems: 'center', gap: 12,
        background: atTop || open === 'menu' ? 'transparent' : 'rgba(223,234,235,.94)',
        backdropFilter: atTop || open === 'menu' ? 'none' : 'blur(14px)',
        boxShadow: scrolled && open !== 'menu' ? '0 1px 0 rgba(154,179,202,.3)' : 'none', transition: 'background .3s, box-shadow .3s',
      }}>
        {/* Menu button + name */}
        <button type="button" onClick={toggleMenu} aria-expanded={open === 'menu'} aria-label={open === 'menu' ? t("Close menu") : t("Open menu")}
          style={{ ...chip, display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 16px 8px 13px', flexShrink: 0 }}>
          <span aria-hidden style={{ fontSize: 16, lineHeight: 1 }}>{open === 'menu' ? '✕' : '☰'}</span>
          <span className="nav-menu-word">{open === 'menu' ? t("Close") : t("Menu")}</span>
        </button>
        <a href="#hero" onClick={close} className="font-display" style={{ color: barInk, fontSize: 18, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none', flexShrink: 0, transition: 'color .3s' }}>
          <span style={{ color: '#7a9ab0', display: 'inline-flex' }}><Icon name="anchor" em={1.15} /></span> <span className="nav-name">Eunora</span>
          {destChip && <span className="nav-dest-label" style={{ fontFamily: 'Quicksand,sans-serif', fontStyle: 'normal', fontWeight: 400, fontSize: 12, color: '#6a8a98', display: 'inline-flex', alignItems: 'center', gap: 6 }}>{destChip}</span>}
        </a>

        <div style={{ flex: 1 }} />
        <div style={{ flex: 1 }} />

        {/* Right: help, notifications, profile */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <a href="#lighthouse" onClick={close} style={{ background: 'rgba(196,154,66,.16)', color: '#7a5020', padding: '8px 16px', borderRadius: 50, textDecoration: 'none', fontSize: 12.5, fontWeight: 700, border: '1px solid rgba(196,154,66,.42)', whiteSpace: 'nowrap' }}>
            <span className="help-long">{t("Get help now")}</span><span className="help-short">{t("Help")}</span>
          </a>
          {/* Language: always visible in the bar */}
          <div style={{ position: 'relative' }}>
            <button type="button" aria-haspopup="listbox" aria-expanded={open === 'lang'} aria-label={t("Language")} onClick={() => setOpen(open === 'lang' ? null : 'lang')}
              style={{ ...chip, borderRadius: 50, padding: '8px 12px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6, fontFamily: 'Quicksand,sans-serif', fontSize: 12.5, fontWeight: 700, transition: 'background .3s' }}>
              <Icon name="global" em={1.15} />
              <span className="nav-lang-word">{LANGS.find(l => l.code === lang)?.label ?? 'English'}</span>
              <span aria-hidden style={{ fontSize: 9 }}>▾</span>
            </button>
            {open === 'lang' && (
              <div role="listbox" aria-label={t("Language")} className="animate-fade-in-up" style={{ ...menuCard, minWidth: 170 }}>
                {LANGS.map(l => (
                  <button key={l.code} role="option" aria-selected={l.code === lang} onClick={() => { setLang(l.code); setOpen(null) }}
                    style={{ display: 'flex', width: '100%', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '10px 14px', borderRadius: 12, border: 'none', background: l.code === lang ? 'rgba(154,179,202,.22)' : 'transparent', color: '#2c4a5c', fontSize: 14, fontWeight: l.code === lang ? 800 : 600, fontFamily: 'Quicksand,sans-serif', cursor: 'pointer', textAlign: 'left' }}>
                    {l.label}{l.code === lang && <span aria-hidden>✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
          {user && <NotificationsButton uid={user.id} variant="icon" style={chip} />}
          {user ? (
            <div style={{ position: 'relative' }}>
              {/* The menu stays mounted (just hidden) so the letters window keeps working */}
              <button type="button" aria-haspopup="menu" aria-expanded={open === 'profile'} aria-label={t("My profile")} onClick={() => setOpen(open === 'profile' ? null : 'profile')}
                style={{ ...chip, padding: '4px 10px 4px 4px', display: 'inline-flex', alignItems: 'center', gap: 8, position: 'relative', textTransform: 'none', letterSpacing: 0 }}>
                <span style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg,#9AB3CA,#7a9ab0)', color: 'white', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14 }}>{initial}</span>
                <span className="nav-profile-name" style={{ maxWidth: 110, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.sailor}</span>
                <span aria-hidden style={{ fontSize: 9 }}>▼</span>
                {unseen > 0 && <span aria-hidden style={{ position: 'absolute', top: -2, right: -2, width: 12, height: 12, borderRadius: '50%', background: '#c0504d', border: '2px solid white' }} />}
              </button>
              <div role="menu" className="animate-fade-in-up" style={{ ...menuCard, display: open === 'profile' ? 'block' : 'none' }}>
                <div style={{ padding: '10px 14px 12px', borderBottom: '1px solid rgba(154,179,202,.25)', marginBottom: 6 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: '#7a9ab0' }}>{t("Signed in as")}</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: ink, wordBreak: 'break-word' }}>{user.sailor}</div>
                </div>
                <MyLettersButton uid={user.id} variant="row" onOpen={close} style={rowStyle} />
                <button type="button" role="menuitem" onClick={() => { close(); onAccount() }} style={rowStyle}><Ico name="lock" /> {t("My account")}</button>
                <button type="button" role="menuitem" onClick={() => { close(); onLogout() }} style={{ ...rowStyle, color: '#8a5a5a' }}><Ico name="wave2" /> {t("Log out")}</button>
              </div>
            </div>
          ) : (
            <button type="button" onClick={onLogin} style={{ ...chip, padding: '8px 18px' }}>{t("Log in")}</button>
          )}
        </div>
      </nav>

      {/* The big menu: large headings that open into their links */}
      {(open === 'menu' || leaving) && (
        <div role="dialog" aria-modal="true" aria-label={t("Main menu")} className={open === 'menu' ? 'menu-in' : 'menu-out'} style={{ position: 'fixed', inset: 0, zIndex: 45, background: '#f8f6f2', display: 'flex', flexDirection: 'column' }}>
          <div style={{ flex: 1, overflowY: 'auto', padding: '84px 0 24px' }}>
            <div style={{ maxWidth: 820, margin: '0 auto', padding: '8px clamp(24px, 8vw, 80px) 24px' }}>
              <a href="#hero" data-wipe onClick={go('#hero')} className="font-display menu-title" style={{ ...bigStyle(false), display: 'block', textDecoration: 'none', ['--i' as string]: 0 }}>{t("Home")}</a>
              {GROUPS.map((g, gi) => {
                const isOpen = group === g.id
                return (
                  <div key={g.id} className="menu-title" style={{ ['--i' as string]: gi + 1 }}>
                    <button type="button" aria-expanded={isOpen} onClick={() => setGroup(isOpen ? null : g.id)} className="font-display"
                      style={{ ...bigStyle(isOpen), display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}>
                      {t(g.label)}
                      <span aria-hidden style={{ fontFamily: 'Quicksand,sans-serif', fontSize: 28, fontWeight: 300, color: '#9AB3CA', marginLeft: 16 }}>{isOpen ? '−' : '+'}</span>
                    </button>
                    {isOpen && (
                      <div className="animate-fade-in-up" style={{ padding: '0 0 14px 4px', display: 'flex', flexDirection: 'column' }}>
                        {g.items.map(i => {
                          const on = i.href.slice(1) === active
                          return (
                            <a key={i.href} href={i.href} data-wipe onClick={go(i.href)}
                              style={{ fontFamily: 'Quicksand,sans-serif', fontSize: 'clamp(18px, 3.4vw, 22px)', fontWeight: on ? 700 : 600, color: on ? ink : '#4a6a82', textDecoration: 'none', padding: '10px 0 10px 16px', borderLeft: `3px solid ${on ? '#9AB3CA' : 'rgba(154,179,202,.35)'}` }}>
                              {t(i.label)}
                            </a>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          <div style={{ background: '#eef1f5', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', padding: '6px 12px', borderTop: '1px solid rgba(154,179,202,.3)' }}>
            <a href="#lighthouse" data-wipe onClick={go('#lighthouse')} style={strip}>{t("Get help now")}</a>
            <span style={divider} />
            <LanguageToggle style={{ ...strip, padding: '10px 14px' }} />
            <span style={divider} />
            {user ? (
              <>
                <button type="button" onClick={() => { close(); onAccount() }} style={strip}>{t("My account")}</button>
                <span style={divider} />
                <button type="button" onClick={() => { close(); onLogout() }} style={strip}>{t("Log out")}</button>
              </>
            ) : (
              <button type="button" onClick={() => { close(); onLogin() }} style={strip}>{t("Log in")}</button>
            )}
          </div>
        </div>
      )}
    </>
  )
}

const divider: CSSProperties = { width: 1, height: 28, background: 'rgba(44,74,92,.25)' }

/** The big serif headings. */
function bigStyle(open: boolean): CSSProperties {
  return {
    fontFamily: BIG, fontSize: 'clamp(32px, 6.4vw, 54px)', fontWeight: 400, lineHeight: 1.15, letterSpacing: '-.005em',
    color: open ? '#2c4a5c' : '#6f88a3', padding: 'clamp(10px, 2vw, 16px) 0',
  }
}
