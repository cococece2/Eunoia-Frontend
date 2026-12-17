import { supabase } from './supabase'

// Base URL of the Render backend, e.g. https://eunora-backend.onrender.com
// Set VITE_API_URL in .env.local for local dev, and as a build variable in Cloudflare.
const rawUrl = import.meta.env.VITE_API_URL as string | undefined

// null until the URL is configured. Callers should check this, like `supabase`.
export const API_URL = rawUrl ? rawUrl.replace(/\/+$/, '') : null

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

/**
 * Calls the backend and returns the parsed JSON response.
 * Sends the signed-in user's Supabase access token so the backend can tell who is calling.
 * Plain objects passed as `body` are sent as JSON.
 */
export async function apiFetch<T = unknown>(
  path: string,
  init: Omit<RequestInit, 'body'> & { body?: unknown } = {},
): Promise<T> {
  if (!API_URL) throw new ApiError('The backend is not connected yet', 0)

  const headers = new Headers(init.headers)
  let body = init.body as BodyInit | null | undefined
  if (init.body !== undefined && !(init.body instanceof FormData) && typeof init.body !== 'string') {
    headers.set('Content-Type', 'application/json')
    body = JSON.stringify(init.body)
  }

  const token = supabase ? (await supabase.auth.getSession()).data.session?.access_token : undefined
  if (token) headers.set('Authorization', `Bearer ${token}`)

  let res: Response
  try {
    res = await fetch(`${API_URL}${path.startsWith('/') ? path : `/${path}`}`, { ...init, headers, body })
  } catch {
    throw new ApiError("Couldn't reach the server. Please try again in a moment.", 0)
  }

  const data = res.headers.get('content-type')?.includes('application/json') ? await res.json() : await res.text()
  if (!res.ok) {
    const message = typeof data === 'object' && data && 'error' in data ? String(data.error) : `Request failed (${res.status})`
    throw new ApiError(message, res.status)
  }
  return data as T
}

/** True if the backend answers its health check. Render's free plan can take up to a minute to wake. */
export async function checkBackend(): Promise<boolean> {
  try {
    const data = await apiFetch<{ ok?: boolean }>('/health')
    return data?.ok === true
  } catch {
    return false
  }
}
