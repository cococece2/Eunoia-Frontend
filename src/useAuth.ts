import { useCallback, useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import { NAME_OK, toLoginEmail } from './lib/loginName'

type AuthSession = { user: { id: string } }

export type Profile = {
  id: string
  sailor_name: string
  total_xp: number            // lifetime XP: only ever goes up
  completed_quests: string[]  // quests ticked off on `quests_day`
  quests_day: string | null   // the (local) date those quests belong to, e.g. "2026-11-04"
}

// Where the boat is sailing: the chosen destination, and the lifetime XP the voyage began at.
// Login streak: days in a row, the best ever, and how much XP today's visit gave (0 if already counted today).
export type Streak = { count: number; best: number; gained: number; special: string | null }

export type Voyage = { destination: string | null; start: number }

// A saved avatar (hat, jacket, ...) and which cabin decorations are placed.
export type SailLook = { avatar: Record<string, string>; placed: string[] }

export type AuthResult = { error?: string; needsConfirm?: boolean; recoveryCode?: string }

// Today's date on the person's own device, as YYYY-MM-DD. Daily quests reset when this changes.
export const todayKey = () => new Date().toLocaleDateString('en-CA')

function friendly(message: string) {
  if (/invalid login/i.test(message)) return 'That email and password do not match.'
  if (/already registered/i.test(message)) return 'That sailor name is already taken. Try another one.'
  if (/invalid/i.test(message) && /email/i.test(message)) return 'Sign-up is not set up correctly yet. Please tell the site owner.'
  if (/rate limit|too many/i.test(message)) return 'Too many tries. Please wait a few minutes and try again.'
  if (/password/i.test(message) && /characters/i.test(message)) return 'Choose a longer password (8+ characters).'
  return message
}


export function useAuth() {
  const [session, setSession] = useState<AuthSession | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [voyage, setVoyage] = useState<Voyage | null>(null)
  const [look, setLook] = useState<SailLook | null>(null)
  const [streak, setStreak] = useState<Streak | null>(null)

  useEffect(() => {
    const sb = supabase
    if (!sb) return
    sb.auth.getSession().then(({ data }: { data: { session: AuthSession | null } }) => setSession(data.session))
    const { data: sub } = sb.auth.onAuthStateChange((_event: string, s: AuthSession | null) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  const uid = session?.user.id
  useEffect(() => { if (!uid) setStreak(null) }, [uid])

  useEffect(() => {
    const sb = supabase
    if (!sb || !uid) { setProfile(null); return }
    let cancelled = false
    sb.from('profiles')
      .select('id,sailor_name,total_xp,completed_quests,quests_day')
      .eq('id', uid)
      .single()
      .then(({ data }: { data: Profile | null }) => {
        if (cancelled || !data) return
        setProfile(data)
        // Count today's visit for the streak. This can add 15 XP, so the profile is refreshed with the new total.
        // If 15-streak.sql has not been run yet, this quietly does nothing.
        sb.rpc('claim_login_streak', { p_today: todayKey() }).then(({ data: r, error }: { data: { streak: number; awarded: number; best: number; total_xp: number; special?: string | null } | null; error: unknown }) => {
          if (cancelled || error || !r) return
          setStreak({ count: r.streak, best: r.best, gained: r.awarded, special: r.special ?? null })
          if (r.awarded > 0) setProfile(p => p ? { ...p, total_xp: r.total_xp } : p)
        })
      })
    return () => { cancelled = true }
  }, [uid])

  // The voyage is loaded on its own, so that login keeps working even before 08-voyage.sql has been run.
  // It is also kept on this device as a backup.
  useEffect(() => {
    const sb = supabase
    if (!sb || !uid) { setVoyage(null); return }
    let cancelled = false
    const local = (): Voyage | null => {
      try { const v = JSON.parse(localStorage.getItem(`voyage-${uid}`) ?? 'null'); return v && typeof v.start === 'number' ? v : null } catch { return null }
    }
    sb.from('profiles')
      .select('destination,voyage_start_xp')
      .eq('id', uid)
      .single()
      .then(({ data, error }: { data: { destination: string | null; voyage_start_xp: number } | null; error: unknown }) => {
        if (cancelled) return
        if (!error && data && data.destination) setVoyage({ destination: data.destination, start: data.voyage_start_xp ?? 0 })
        else setVoyage(local())
      })
    return () => { cancelled = true }
  }, [uid])

  // The saved avatar is loaded on its own too, so login keeps working before 12-avatar.sql has been run.
  useEffect(() => {
    const sb = supabase
    if (!sb || !uid) { setLook(null); return }
    let cancelled = false
    const local = (): SailLook | null => {
      try { const v = JSON.parse(localStorage.getItem(`look-${uid}`) ?? 'null'); return v && v.avatar && Array.isArray(v.placed) ? v : null } catch { return null }
    }
    sb.from('profiles')
      .select('sailor_look')
      .eq('id', uid)
      .single()
      .then(({ data, error }: { data: { sailor_look: SailLook | null } | null; error: unknown }) => {
        if (cancelled) return
        const v = !error && data?.sailor_look
        setLook(v && v.avatar && Array.isArray(v.placed) ? v : local())
      })
    return () => { cancelled = true }
  }, [uid])

  // A recovery code that has been made but not yet saved by the person. It is kept for this browser tab, so that
  // reloading the page before saving it does not lose it.
  const [recoveryCode, setRecoveryCodeState] = useState<string | null>(() => {
    try { return sessionStorage.getItem('pending-recovery-code') } catch { return null }
  })
  const setRecoveryCode = useCallback((code: string | null) => {
    setRecoveryCodeState(code)
    try { code ? sessionStorage.setItem('pending-recovery-code', code) : sessionStorage.removeItem('pending-recovery-code') } catch { /* private mode */ }
  }, [])

  /** `nameOrEmail` is a sailor name, or a full email for older accounts that signed up with one. */
  const signIn = useCallback(async (nameOrEmail: string, password: string): Promise<AuthResult> => {
    if (!supabase) return { error: 'Login is not connected yet.' }
    const { error } = await supabase.auth.signInWithPassword({ email: toLoginEmail(nameOrEmail), password })
    return error ? { error: friendly(error.message) } : {}
  }, [])

  /** Creates an account from a sailor name and password, then makes the first recovery code. */
  const signUp = useCallback(async (sailorName: string, password: string): Promise<AuthResult> => {
    if (!supabase) return { error: 'Login is not connected yet.' }
    if (!NAME_OK.test(sailorName)) return { error: 'Use 3 to 20 letters, numbers or underscores for your sailor name.' }
    const free = await supabase.rpc('sailor_name_available', { p_name: sailorName })
    if (!free.error && free.data === false) return { error: 'That sailor name is already taken. Try another one.' }
    const { data, error } = await supabase.auth.signUp({
      email: toLoginEmail(sailorName),
      password,
      options: { data: { sailor_name: sailorName, age_ok: true } },
    })
    if (error) return { error: friendly(error.message) }
    // With "Confirm email" switched on there is no session, and nobody can ever confirm a made-up address.
    if (!data.session) return { error: 'Sign-up is not set up correctly yet. Please tell the site owner.' }
    const code = await supabase.rpc('create_recovery_code')
    if (code.error || typeof code.data !== 'string') return {}   // the account exists; they can make a code later in My account
    setRecoveryCode(code.data)
    return { recoveryCode: code.data }
  }, [setRecoveryCode])

  /** Forgot password: sailor name + recovery code + a new password. Logs them in and hands back a fresh code. */
  const resetPassword = useCallback(async (sailorName: string, code: string, newPassword: string): Promise<AuthResult> => {
    if (!supabase) return { error: 'Login is not connected yet.' }
    const { data, error } = await supabase.rpc('reset_password_with_code', { p_name: sailorName.trim(), p_code: code, p_new_password: newPassword })
    if (error) return { error: friendly(error.message) }
    if (data === 'LOCKED') return { error: 'Too many wrong tries. Please wait 15 minutes and try again.' }
    if (typeof data !== 'string') return { error: 'That sailor name and recovery code do not match.' }
    setRecoveryCode(data)
    const res = await signIn(sailorName, newPassword)
    return res.error ? res : { recoveryCode: data }
  }, [setRecoveryCode, signIn])

  /** Makes a new recovery code for the person who is logged in (the old one stops working). */
  const newRecoveryCode = useCallback(async (): Promise<AuthResult> => {
    if (!supabase) return { error: 'Login is not connected yet.' }
    const { data, error } = await supabase.rpc('create_recovery_code')
    if (error || typeof data !== 'string') return { error: error?.message ?? 'Could not make a code. Please try again.' }
    setRecoveryCode(data)
    return { recoveryCode: data }
  }, [setRecoveryCode])

  const signOut = useCallback(async () => { setRecoveryCode(null); await supabase?.auth.signOut() }, [setRecoveryCode])

  const saveProgress = useCallback(async (xp: number, completed: string[], day: string) => {
    if (!supabase || !uid) return
    await supabase.from('profiles').update({ total_xp: xp, completed_quests: completed, quests_day: day }).eq('id', uid)
  }, [uid])

  const saveVoyage = useCallback(async (destination: string | null, start: number) => {
    if (!uid) return
    try { localStorage.setItem(`voyage-${uid}`, JSON.stringify({ destination, start })) } catch { /* private mode */ }
    if (!supabase) return
    await supabase.from('profiles').update({ destination, voyage_start_xp: start }).eq('id', uid)   // ignored if the columns are not there yet
  }, [uid])

  /** Saves the avatar + cabin. Returns an error message, or null when it worked. */
  const saveLook = useCallback(async (value: SailLook): Promise<string | null> => {
    if (!uid) return 'Please log in first.'
    try { localStorage.setItem(`look-${uid}`, JSON.stringify(value)) } catch { /* private mode */ }
    if (!supabase) return null
    const { error } = await supabase.from('profiles').update({ sailor_look: value }).eq('id', uid)
    return error ? error.message : null
  }, [uid])

  return {
    enabled: !!supabase,
    look,
    streak,
    saveLook,
    voyage,
    saveVoyage,
    profile,
    user: profile ? { id: profile.id, sailor: profile.sailor_name } : null,
    signIn,
    signUp,
    resetPassword,
    newRecoveryCode,
    recoveryCode,
    clearRecoveryCode: () => setRecoveryCode(null),
    signOut,
    saveProgress,
  }
}
