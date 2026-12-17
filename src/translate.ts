// Machine translation helper.
//
// It uses the free MyMemory service (no account or key needed) and works in the browser.
// Anonymous use is limited to roughly 5,000 characters a day per visitor's network address, which is plenty for
// tapping "Translate" on a few chat messages. The admin page uses it too, for letter drafts that an admin reviews.
//
// If you later want better quality or higher limits, only this one file needs to change:
// keep the `translateText(text, to)` function and swap what is inside it.

export type Lang = 'en' | 'ja' | 'es' | 'fr' | 'zh' | 'ko'

const CODE: Record<Lang, string> = { en: 'en', ja: 'ja', es: 'es', fr: 'fr', zh: 'zh-CN', ko: 'ko' }
export const LANG_NAMES: Record<Lang, string> = {
  en: 'English', ja: '日本語 (Japanese)', es: 'Español (Spanish)', fr: 'Français (French)', zh: '简体中文 (Chinese)', ko: '한국어 (Korean)',
}

const cache = new Map<string, string>()

// MyMemory allows about 10x more text per day when it knows a contact email. The admin page sets this
// to the signed-in admin's email so that translating whole letters does not hit the daily limit.
let contactEmail = ''
export function setTranslateEmail(email?: string) { contactEmail = email ?? '' }

/** Cut long text into pieces of at most ~400 characters, at sentence or line breaks, because the service limits each request. */
function chunks(text: string, max = 400): string[] {
  const parts = text.match(/[^.!?。！？\n]+[.!?。！？]*\s*|\n+/g) ?? [text]
  const out: string[] = []
  let cur = ''
  for (const p of parts) {
    if ((cur + p).length > max && cur) { out.push(cur); cur = '' }
    if (p.length > max) {
      for (let i = 0; i < p.length; i += max) out.push(p.slice(i, i + max))
    } else cur += p
  }
  if (cur) out.push(cur)
  return out
}

async function one(piece: string, from: string, to: string): Promise<string> {
  if (!piece.trim()) return piece
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(piece)}&langpair=${encodeURIComponent(from + '|' + to)}${contactEmail ? `&de=${encodeURIComponent(contactEmail)}` : ''}`
  const res = await fetch(url)
  if (!res.ok) throw new Error('Translation service is busy')
  const data = await res.json()
  if (data?.responseStatus && Number(data.responseStatus) !== 200) throw new Error(String(data.responseDetails || 'Translation failed'))
  const out = String(data?.responseData?.translatedText ?? '')
  if (!out || /MYMEMORY WARNING|INVALID/i.test(out)) throw new Error('Translation limit reached for today')
  // The service sometimes returns HTML entities
  const el = document.createElement('textarea')
  el.innerHTML = out
  return el.value
}

/** Translate `text` into `to`. `from` can be a language or 'auto' to let the service detect it. */
export async function translateText(text: string, to: Lang, from: Lang | 'auto' = 'auto'): Promise<string> {
  const src = from === 'auto' ? 'Autodetect' : CODE[from]
  const key = `${src}|${CODE[to]}|${text}`
  const hit = cache.get(key)
  if (hit !== undefined) return hit
  const done: string[] = []
  for (const p of chunks(text)) done.push(await one(p, src, CODE[to]))
  const result = done.join('').trim()
  cache.set(key, result)
  return result
}
