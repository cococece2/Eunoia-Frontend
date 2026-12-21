// People log in with a sailor name, not an email. Supabase still wants an email-shaped login, so we quietly
// turn the sailor name into one. No email is ever sent to it.
//
// If Supabase ever says the address is "invalid" when someone signs up, change this domain to one you own
// (or set VITE_LOGIN_DOMAIN in your hosting settings). Changing it later would lock out existing sailors,
// so pick it once.
const DOMAIN = (import.meta.env.VITE_LOGIN_DOMAIN as string | undefined) || 'sailors.eunora.app'

/** Letters, numbers and underscores only, 3 to 20 characters. */
export const NAME_OK = /^[A-Za-z0-9_]{3,20}$/

/** "CoralDrifter42" -> "coraldrifter42@sailors.eunora.app". Anything with an "@" is already an email and is left alone. */
export function toLoginEmail(nameOrEmail: string): string {
  const v = nameOrEmail.trim()
  return v.includes('@') ? v : `${v.toLowerCase()}@${DOMAIN}`
}
