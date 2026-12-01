// ─────────────────────────────────────────────────────────────
// Gmail auto-import: platforms email earning reports; GigTrack
// finds and parses them client-side (read-only Gmail scope).
// No server, no storage — parsed rows go straight to the app.
// ─────────────────────────────────────────────────────────────

const GSI_SRC = 'https://accounts.google.com/gsi/client'
const API = 'https://gmail.googleapis.com/gmail/v1/users/me'
export const GMAIL_SCOPE = 'https://www.googleapis.com/auth/gmail.readonly'

// Set in .env.local as VITE_GOOGLE_CLIENT_ID (see README for 5-min setup)
export const googleClientId = import.meta.env?.VITE_GOOGLE_CLIENT_ID || ''

const PLATFORMS = ['swiggy', 'uber', 'zomato', 'blinkit', 'zepto', 'ola', 'rapido', 'bigbasket', 'meesho']

// Loose inbox search — strict filtering happens per-message below
const SEARCH_Q =
  '{swiggy uber zomato blinkit zepto ola rapido bigbasket meesho} {earning earnings payout payment summary statement} newer_than:2y'

const MAX_SCAN = 20
const MAX_IMPORT = 15

// ── Google Identity Services (popup sign-in) ──────────────────

let gsiPromise = null
function loadGsi() {
  if (typeof window === 'undefined') return Promise.reject(new Error('no-window'))
  if (window.google?.accounts?.oauth2) return Promise.resolve()
  if (gsiPromise) return gsiPromise
  gsiPromise = new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = GSI_SRC
    s.async = true
    s.onload = () => resolve()
    s.onerror = () => reject(new Error('offline: could not load Google sign-in'))
    document.head.appendChild(s)
  })
  return gsiPromise
}

// Preload on module load so the click gesture stays instant
if (googleClientId) loadGsi().catch(() => {})

/** Opens the Google consent popup and returns an access token. Must run from a click. */
export async function requestGmailToken() {
  if (!googleClientId) throw new Error('missing-client-id')
  await loadGsi()
  return new Promise((resolve, reject) => {
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: googleClientId,
      scope: GMAIL_SCOPE,
      callback: (res) => {
        if (res.access_token) resolve(res.access_token)
        else reject(new Error(res.error || 'access-denied'))
      },
      error_callback: (err) => {
        reject(new Error(err?.type === 'popup_closed' ? 'popup-closed' : err?.type || 'oauth-error'))
      },
    })
    // prompt:'' → silently reuses consent on later syncs (no popup after first time)
    client.requestAccessToken({ prompt: '' })
  })
}

// ── Gmail API helpers ────────────────────────────────────────

async function gmailGet(path, token) {
  const res = await fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${token}` } })
  if (res.status === 401) throw new Error('token-expired')
  if (!res.ok) throw new Error(`gmail-api-${res.status}`)
  return res.json()
}

function b64urlDecode(data) {
  const bin = atob(data.replace(/-/g, '+').replace(/_/g, '/'))
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0))
  return new TextDecoder('utf-8').decode(bytes)
}

function stripHtml(html) {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, ' ')
}

function collectParts(payload, out = []) {
  if (!payload) return out
  if (payload.body?.data) out.push({ mime: (payload.mimeType || '').toLowerCase(), data: payload.body.data })
  payload.parts?.forEach((p) => collectParts(p, out))
  return out
}

function decodeBody(msg) {
  const parts = collectParts(msg.payload)
  const plain = parts.find((p) => p.mime.includes('plain'))
  const html = parts.find((p) => p.mime.includes('html'))
  try {
    if (plain) return b64urlDecode(plain.data)
    if (html) return stripHtml(b64urlDecode(html.data))
  } catch {
    /* fall through to snippet */
  }
  return msg.snippet || ''
}

// ── Money parsing ────────────────────────────────────────────

function allAmounts(text) {
  const out = []
  const re = /(₹|rs\.?\s*)\s*([\d,]+(?:\.\d{1,2})?)/gi
  let m
  while ((m = re.exec(text))) {
    const n = parseFloat(m[2].replace(/,/g, ''))
    if (Number.isFinite(n) && n > 0 && n < 1e7) out.push(n)
  }
  return out
}

function pickAmount(text) {
  // 1) Prefer an amount next to payout keywords (total / you received / credited…)
  const kw = /(?:total|you (?:earned|received|have earned)|your payout|payout|amount credited|net pay|credited)[^₹\n]{0,60}(?:₹|rs\.?\s*)\s*([\d,]+(?:\.\d{1,2})?)/i
  const m = text.match(kw)
  if (m) {
    const n = parseFloat(m[1].replace(/,/g, ''))
    if (Number.isFinite(n) && n > 0) return Math.round(n)
  }
  // 2) Fallback: the largest rupee amount in the email (payout totals are biggest)
  const amounts = allAmounts(text)
  if (!amounts.length) return null
  return Math.round(Math.max(...amounts))
}

/**
 * Turn one Gmail message into an earning row (or null if it isn't one).
 * Pure function — also used by the unit test.
 */
export function parseEarningEmail({ from = '', subject = '', body = '', internalDate }) {
  const hay = `${from} ${subject}`.toLowerCase()
  const platform = PLATFORMS.find((p) => hay.includes(p))
  if (!platform) return null // platform must be visible in sender/subject — not just body

  const amount = pickAmount(body)
  if (!amount) return null

  const date = internalDate
    ? new Date(Number(internalDate)).toISOString().slice(0, 10)
    : new Date().toISOString().slice(0, 10)

  return {
    id: `gmail-${internalDate}-${platform}-${amount}`,
    date,
    platform: platform.charAt(0).toUpperCase() + platform.slice(1),
    description: (subject || `${platform} earning report`).slice(0, 80),
    amount,
    source: 'gmail',
  }
}

// ── Main sync ────────────────────────────────────────────────

/**
 * Scan the inbox for platform earning emails and parse new ones.
 * @param {{token: string, seenIds?: string[]}} opts
 * @returns {Promise<{rows: Array, seenIds: string[], scanned: number}>}
 */
export async function syncGmailEarnings({ token, seenIds = [] }) {
  const list = await gmailGet(
    `/messages?maxResults=${MAX_SCAN}&q=${encodeURIComponent(SEARCH_Q)}`,
    token
  )
  const messages = list.messages || []
  const fresh = messages.filter((m) => !seenIds.includes(m.id)).slice(0, MAX_IMPORT)

  const rows = []
  const newSeen = [...seenIds]

  for (const item of fresh) {
    try {
      const msg = await gmailGet(`/messages/${item.id}?format=full`, token)
      const headers = Object.fromEntries(
        (msg.payload?.headers || []).map((h) => [h.name.toLowerCase(), h.value])
      )
      const row = parseEarningEmail({
        from: headers.from || '',
        subject: headers.subject || '',
        body: decodeBody(msg),
        internalDate: msg.internalDate,
      })
      if (row) {
        row.id = `gmail-${msg.id}` // stable id per message → no duplicates ever
        rows.push(row)
      }
      newSeen.push(msg.id)
    } catch {
      /* skip individual message errors, keep syncing */
    }
  }

  return { rows, seenIds: newSeen, scanned: messages.length }
}

/** Friendly UI error messages */
export function gmailErrorMessage(code) {
  switch (code) {
    case 'missing-client-id':
      return 'Auto-sync needs a free Google Client ID (5-min setup — see README). CSV import works meanwhile.'
    case 'popup-closed':
      return 'Sign-in popup was closed. Click again to connect.'
    case 'token-expired':
      return 'Google sign-in expired — click Sync again.'
    case 'access-denied':
      return 'Read-only permission was declined, so we can\'t scan for earning emails.'
    case 'offline: could not load Google sign-in':
      return 'Could not load Google sign-in — check your internet connection.'
    default:
      return `Sync failed (${code}). You can retry or use CSV import.`
  }
}
