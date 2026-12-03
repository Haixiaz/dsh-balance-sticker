import { readFileSync, writeFileSync, renameSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const ROUTE_PATH = '/dsh-balance-sticker/snapshot.json'
const PREFS_PATH = '/dsh-balance-sticker/prefs.json'
const BALANCE_URL = 'https://api.deepseek.com/user/balance'
const BALANCE_TTL_MS = 25_000
const FETCH_TIMEOUT_MS = 9_000
const ACCOUNT_TIMEOUT_MS = 6_000
const LEDGER_NAME = 'balance-sticker-usage.json'
const PREFS_NAME = 'balance-sticker-prefs.json'
const PREFS_LIMIT_BYTES = 4096
const COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/

// DeepSeek peak pricing (Beijing time, Monday–Friday, excluding Chinese public holidays):
// 09:00–12:00 and 14:00–18:00. Every other instant — weekends, holidays and every night —
// bills at the standard (off-peak) price. Rules verified against the official pricing notes
// and mirrored from the installed whale widget so both surfaces agree.
const PEAK_HOURS = [
  [9, 12],
  [14, 18],
]
const WEEKEND_VALLEY_FROM_SEC = Math.floor(Date.UTC(2026, 7, 22, 16, 0, 0) / 1000) // Beijing 2026-08-23 00:00
const HOLIDAY_VALLEY = {
  '2026-01-01': 1,
  '2026-01-02': 1,
  '2026-01-03': 1,
  '2026-02-15': 1,
  '2026-02-16': 1,
  '2026-02-17': 1,
  '2026-02-18': 1,
  '2026-02-19': 1,
  '2026-02-20': 1,
  '2026-02-21': 1,
  '2026-02-22': 1,
  '2026-02-23': 1,
  '2026-04-04': 1,
  '2026-04-05': 1,
  '2026-04-06': 1,
  '2026-05-01': 1,
  '2026-05-02': 1,
  '2026-05-03': 1,
  '2026-05-04': 1,
  '2026-05-05': 1,
  '2026-06-19': 1,
  '2026-06-20': 1,
  '2026-06-21': 1,
  '2026-09-25': 1,
  '2026-09-26': 1,
  '2026-09-27': 1,
  '2026-10-01': 1,
  '2026-10-02': 1,
  '2026-10-03': 1,
  '2026-10-04': 1,
  '2026-10-05': 1,
  '2026-10-06': 1,
  '2026-10-07': 1,
}
const HOLIDAY_VALLEY_FROM_SEC = Math.floor(Date.UTC(2026, 8, 18, 16, 0, 0) / 1000) // Beijing 2026-09-19 00:00

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
}

function round2(value) {
  const number = Number(value)
  if (!isFinite(number)) return 0
  return Math.round(number * 100) / 100
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout after ' + ms + 'ms')), ms)
    Promise.resolve(promise).then(
      (value) => {
        clearTimeout(timer)
        resolve(value)
      },
      (error) => {
        clearTimeout(timer)
        reject(error)
      },
    )
  })
}

function errorMessage(error) {
  if (error && typeof error.message === 'string' && error.message) return error.message
  return String(error)
}

function dshHome() {
  const configured = process.env.DSH_HOME
  if (typeof configured === 'string' && configured.trim()) return configured.trim()
  return join(homedir(), '.dsh')
}

function ledgerPath() {
  return join(dshHome(), LEDGER_NAME)
}

function loadLedger() {
  try {
    const parsed = JSON.parse(readFileSync(ledgerPath(), 'utf8'))
    if (!parsed || typeof parsed !== 'object') throw new Error('invalid ledger')
    return {
      date: typeof parsed.date === 'string' ? parsed.date : '',
      lastBalance: isFinite(Number(parsed.lastBalance)) ? Number(parsed.lastBalance) : null,
      used: isFinite(Number(parsed.used)) ? Number(parsed.used) : 0,
    }
  } catch (error) {
    return { date: '', lastBalance: null, used: 0 }
  }
}

function saveLedger(ledger) {
  try {
    const path = ledgerPath()
    const temporary = path + '.tmp'
    writeFileSync(temporary, JSON.stringify(ledger))
    renameSync(temporary, path)
  } catch (error) {
    // A read-only home must not break the sticker: the in-memory ledger still works.
  }
}

function prefsPath() {
  return join(dshHome(), PREFS_NAME)
}

function clampPrefNumber(value, min, max) {
  const number = Number(value)
  if (!isFinite(number)) return null
  return Math.min(max, Math.max(min, Math.round(number)))
}

// The client owns the tile geometry; the Host only stores a sanitised copy so a
// restart restores the exact spot, size and accent colours.
function sanitizePrefs(raw) {
  const source = raw && typeof raw === 'object' ? raw : {}
  const prefs = {}
  const x = clampPrefNumber(source.x, -8000, 16000)
  const y = clampPrefNumber(source.y, -8000, 16000)
  const w = clampPrefNumber(source.w, 160, 560)
  const h = clampPrefNumber(source.h, 56, 320)
  if (x !== null) prefs.x = x
  if (y !== null) prefs.y = y
  if (w !== null) prefs.w = w
  if (h !== null) prefs.h = h
  if (typeof source.peakColor === 'string' && COLOR_PATTERN.test(source.peakColor)) {
    prefs.peakColor = source.peakColor.toLowerCase()
  }
  if (typeof source.offColor === 'string' && COLOR_PATTERN.test(source.offColor)) {
    prefs.offColor = source.offColor.toLowerCase()
  }
  if (source.offLabel === 'standard' || source.offLabel === 'valley') prefs.offLabel = source.offLabel
  if (source.edgeHide === false) prefs.edgeHide = false
  if (
    source.dock === 'left' ||
    source.dock === 'right' ||
    source.dock === 'top' ||
    source.dock === 'bottom'
  ) {
    prefs.dock = source.dock
  }
  if (source.moonLock === true) prefs.moonLock = true
  const ripple = clampPrefNumber(source.ripple, 0, 100)
  if (ripple !== null) prefs.ripple = ripple
  const whaleScale = clampPrefNumber(source.whaleScale, 1, 1.5)
  if (whaleScale !== null) prefs.whaleScale = whaleScale
  const lockPhase = clampPrefNumber(source.moonPhase, 0, 1)
  if (lockPhase !== null) prefs.moonPhase = lockPhase
  const lockTilt = clampPrefNumber(source.moonTilt, 0, 360)
  if (lockTilt !== null) prefs.moonTilt = lockTilt
  if (source.whaleTone === 'blue' || source.whaleTone === 'white' || source.whaleTone === 'custom') {
    prefs.whaleTone = source.whaleTone
  }
  if (typeof source.whaleColor === 'string' && COLOR_PATTERN.test(source.whaleColor)) {
    prefs.whaleColor = source.whaleColor.toLowerCase()
  }
  return prefs
}

function loadPrefs() {
  try {
    const parsed = JSON.parse(readFileSync(prefsPath(), 'utf8'))
    return sanitizePrefs(parsed)
  } catch (error) {
    return {}
  }
}

function savePrefs(prefs) {
  try {
    const path = prefsPath()
    const temporary = path + '.tmp'
    writeFileSync(temporary, JSON.stringify(prefs))
    renameSync(temporary, path)
    return true
  } catch (error) {
    return false
  }
}

function readBody(request, limit) {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    request.on('data', (chunk) => {
      size += chunk.length
      if (size > limit) {
        reject(new Error('body too large'))
        return
      }
      chunks.push(chunk)
    })
    request.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    request.on('error', reject)
  })
}

function beijingView(timeMs) {
  const shifted = new Date(Number(timeMs) + 8 * 3600 * 1000)
  return {
    key: shifted.toISOString().slice(0, 10),
    dow: shifted.getUTCDay(),
    hour: shifted.getUTCHours(),
  }
}

function isHolidayValley(timeMs) {
  try {
    return Boolean(HOLIDAY_VALLEY[beijingView(timeMs).key])
  } catch (error) {
    return false
  }
}

function isPeakTime(timeSec) {
  const seconds = Number(timeSec)
  if (!isFinite(seconds)) return false
  const timeMs = seconds * 1000
  const view = beijingView(timeMs)
  if (seconds >= WEEKEND_VALLEY_FROM_SEC && (view.dow === 0 || view.dow === 6)) return false
  if (seconds >= HOLIDAY_VALLEY_FROM_SEC && isHolidayValley(timeMs)) return false
  for (const [start, end] of PEAK_HOURS) {
    if (view.hour >= start && view.hour < end) return true
  }
  return false
}

function nextPeakChangeAt(timeSec) {
  const seconds = Number(timeSec)
  if (!isFinite(seconds)) return null
  const current = isPeakTime(seconds)
  const dayZero = Math.floor((seconds + 8 * 3600) / 86400) * 86400
  for (let day = 0; day <= 12; day++) {
    for (const edge of [0, 9, 12, 14, 18]) {
      const candidate = dayZero + day * 86400 + edge * 3600 - 8 * 3600
      if (candidate <= seconds + 1) continue
      if (isPeakTime(candidate) !== current) return candidate
    }
  }
  return null
}

function currentPeakStartAt(timeSec) {
  const seconds = Number(timeSec)
  if (!isFinite(seconds)) return null
  const current = isPeakTime(seconds)
  const dayZero = Math.floor((seconds + 8 * 3600) / 86400) * 86400
  let runStart = null
  for (let day = -12; day <= 0; day++) {
    for (const edge of [0, 9, 12, 14, 18]) {
      const candidate = dayZero + day * 86400 + edge * 3600 - 8 * 3600
      if (candidate > seconds) continue
      if (isPeakTime(candidate) === current) {
        if (runStart === null) runStart = candidate
      } else {
        runStart = null
      }
    }
  }
  return runStart
}

function peakState(nowSec) {
  const startSec = currentPeakStartAt(nowSec)
  const endSec = nextPeakChangeAt(nowSec)
  const nextStartSec = endSec === null ? null : endSec
  const nextEndSec = nextStartSec === null ? null : nextPeakChangeAt(nextStartSec)
  return {
    peak: isPeakTime(nowSec),
    startSec,
    endSec,
    nowSec,
    next: nextStartSec === null || nextEndSec === null
      ? null
      : {
          peak: isPeakTime(nextStartSec),
          startSec: nextStartSec,
          endSec: nextEndSec,
        },
  }
}

function pickWalletCurrency(wallets) {
  const usable = wallets.filter(
    (wallet) => wallet && (wallet.currency === 'CNY' || wallet.currency === 'USD') && isFinite(Number(wallet.balance)),
  )
  if (usable.length === 0) return null
  const positive = usable.filter((wallet) => Number(wallet.balance) > 0)
  if (positive.length > 0) return positive.some((wallet) => wallet.currency === 'CNY') ? 'CNY' : positive[0].currency
  if (usable.some((wallet) => wallet.currency === 'CNY')) return 'CNY'
  return usable[0].currency
}

function sumWallets(wallets, currency) {
  let total = 0
  for (const wallet of wallets) {
    if (!wallet || wallet.currency !== currency) continue
    const value = Number(wallet.balance)
    if (isFinite(value)) total += value
  }
  return round2(total)
}

function writeJson(response, status, body) {
  try {
    response.writeHead(status, JSON_HEADERS)
    response.end(JSON.stringify(body))
  } catch (error) {
    // The socket may already be gone; nothing left to answer.
  }
}

export const inject = ['webServer']

export function apply(ctx) {
  const optional = (name) => {
    try {
      return ctx.get(name)
    } catch (error) {
      return undefined
    }
  }

  let cache = null
  let lastKnown = null
  let inflight = null
  let ledger = loadLedger()

  const touchLedger = (total) => {
    const amount = Number(total)
    if (!isFinite(amount)) return ledger.used
    const today = beijingView(Date.now()).key
    if (ledger.date !== today) {
      ledger = { date: today, lastBalance: amount, used: 0 }
      saveLedger(ledger)
      return ledger.used
    }
    if (isFinite(ledger.lastBalance) && ledger.lastBalance > amount) {
      ledger.used = round2(ledger.used + (ledger.lastBalance - amount))
    }
    ledger.lastBalance = amount
    saveLedger(ledger)
    return ledger.used
  }

  const resolveApiKey = async () => {
    const credentials = optional('credentials')
    if (!credentials || typeof credentials.resolve !== 'function') return undefined
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const resolved = await credentials.resolve('DEEPSEEK_API_KEY')
        if (!resolved || typeof resolved.value !== 'string' || !resolved.value) return undefined
        return resolved.value
      } catch (error) {
        if (attempt === 0) await sleep(700)
      }
    }
    return undefined
  }

  const readAccountBalance = async () => {
    const account = optional('deepseekAccount')
    if (!account || typeof account.getState !== 'function' || typeof account.getBalance !== 'function') {
      return { ok: false, code: 'SIGNED_OUT' }
    }
    try {
      const state = await account.getState()
      if (!state || state.status !== 'credential-stored') return { ok: false, code: 'SIGNED_OUT' }
      const result = await account.getBalance({
        version: process.env.DSH_CLIENT_VERSION || process.env.DSH_VERSION || '1.0.0',
        locale: process.env.DSH_LOCALE || 'zh_CN',
        timezoneOffsetSeconds: -new Date().getTimezoneOffset() * 60,
      })
      if (!result) return { ok: false, code: 'SIGNED_OUT' }
      if (result.status !== 'ready') return { ok: false, code: 'BALANCE_FAILED' }
      const wallets = Array.isArray(result.value) ? result.value : []
      const bonusWallets = Array.isArray(result.bonusWallets) ? result.bonusWallets : []
      const currency = pickWalletCurrency(wallets) || pickWalletCurrency(bonusWallets)
      if (!currency) return { ok: false, code: 'BALANCE_EMPTY' }
      const recharge = sumWallets(wallets, currency)
      const bonus = sumWallets(bonusWallets, currency)
      return {
        ok: true,
        source: 'account',
        currency,
        total: round2(recharge + bonus),
        recharge,
        bonus,
      }
    } catch (error) {
      return { ok: false, code: 'NETWORK', message: errorMessage(error) }
    }
  }

  const fetchApiKeyBalance = async (key) => {
    let lastError = null
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await fetch(BALANCE_URL, {
          method: 'GET',
          headers: { Authorization: 'Bearer ' + key, Accept: 'application/json' },
          signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        })
        if (!response.ok) {
          if (response.status >= 500) throw new Error('HTTP ' + response.status)
          const code = response.status === 401 || response.status === 403 ? 'BAD_KEY' : 'HTTP'
          return { ok: false, code, message: 'HTTP ' + response.status }
        }
        const data = await response.json()
        const infos = Array.isArray(data && data.balance_infos)
          ? data.balance_infos.filter((info) => info && isFinite(Number(info.total_balance)))
          : []
        if (infos.length === 0) return { ok: false, code: 'SHAPE', message: 'balance_infos missing' }
        const info =
          infos.find((entry) => entry.currency === 'CNY' && Number(entry.total_balance) > 0) ||
          infos.find((entry) => Number(entry.total_balance) > 0) ||
          infos.find((entry) => entry.currency === 'CNY') ||
          infos[0]
        return {
          ok: true,
          source: 'apikey',
          currency: typeof info.currency === 'string' ? info.currency : 'CNY',
          total: round2(info.total_balance),
          recharge: round2(info.topped_up_balance),
          bonus: round2(info.granted_balance),
        }
      } catch (error) {
        lastError = error
        if (attempt === 0) await sleep(400)
      }
    }
    return { ok: false, code: 'NETWORK', message: errorMessage(lastError) }
  }

  const readBalanceValue = async () => {
    let fallback = null
    let accountResult
    try {
      accountResult = await withTimeout(readAccountBalance(), ACCOUNT_TIMEOUT_MS)
    } catch (error) {
      accountResult = { ok: false, code: 'NETWORK', message: errorMessage(error) }
    }
    if (accountResult && accountResult.ok) return accountResult
    if (accountResult && accountResult.code && accountResult.code !== 'SIGNED_OUT') fallback = accountResult

    const key = await resolveApiKey()
    if (key) {
      const apiResult = await fetchApiKeyBalance(key)
      if (apiResult.ok) return apiResult
      return apiResult
    }
    if (fallback) return fallback
    return { ok: false, code: 'SIGNED_OUT' }
  }

  const buildSnapshot = async (force) => {
    const nowMs = Date.now()
    const nowSec = Math.floor(nowMs / 1000)
    const peak = peakState(nowSec)
    const base = { peak, updatedAt: nowMs }

    if (!force && cache && nowMs - cache.at < BALANCE_TTL_MS) {
      return { ok: true, code: 'OK', stale: false, ...cache.value, ...base }
    }

    let value
    if (inflight) {
      value = await inflight
    } else {
      inflight = readBalanceValue()
      try {
        value = await inflight
      } finally {
        inflight = null
      }
    }

    if (value && value.ok) {
      lastKnown = value
      cache = {
        at: Date.now(),
        value: {
          source: value.source,
          currency: value.currency,
          total: value.total,
          recharge: value.recharge,
          bonus: value.bonus,
          todayUsed: touchLedger(value.total),
        },
      }
      return { ok: true, code: 'OK', stale: false, ...cache.value, ...base }
    }

    if (lastKnown) {
      const stale = {
        source: lastKnown.source,
        currency: lastKnown.currency,
        total: lastKnown.total,
        recharge: lastKnown.recharge,
        bonus: lastKnown.bonus,
        todayUsed: ledger.used,
      }
      return { ok: true, code: 'STALE', stale: true, ...stale, ...base }
    }

    return { ok: false, code: (value && value.code) || 'ERROR', message: (value && value.message) || '', ...base }
  }

  const handler = async (request, response) => {
    try {
      const rejection = fence(request)
      if (rejection) {
        writeJson(response, rejection, { ok: false, code: 'FORBIDDEN', message: 'route rejected' })
        return
      }
      if (request.method !== 'GET') {
        writeJson(response, 405, { ok: false, code: 'METHOD', message: 'GET only' })
        return
      }
      const force = /(?:^|[?&])force=1(?:&|$)/.test(String(request.url || ''))
      const payload = await buildSnapshot(force)
      writeJson(response, 200, payload)
    } catch (error) {
      writeJson(response, 500, { ok: false, code: 'INTERNAL', message: errorMessage(error) })
    }
  }

  const prefsHandler = async (request, response) => {
    try {
      const rejection = fence(request)
      if (rejection) {
        writeJson(response, rejection, { ok: false, code: 'FORBIDDEN', message: 'route rejected' })
        return
      }
      if (request.method === 'GET') {
        writeJson(response, 200, { ok: true, prefs: loadPrefs() })
        return
      }
      if (request.method !== 'PUT') {
        writeJson(response, 405, { ok: false, code: 'METHOD', message: 'GET or PUT only' })
        return
      }
      let body
      try {
        body = await readBody(request, PREFS_LIMIT_BYTES)
      } catch (error) {
        writeJson(response, 413, { ok: false, code: 'BODY', message: errorMessage(error) })
        return
      }
      let parsed
      try {
        parsed = JSON.parse(body || '{}')
      } catch (error) {
        writeJson(response, 400, { ok: false, code: 'JSON', message: 'invalid body' })
        return
      }
      const prefs = sanitizePrefs(parsed)
      const saved = savePrefs(prefs)
      writeJson(response, saved ? 200 : 500, { ok: saved, prefs })
    } catch (error) {
      writeJson(response, 500, { ok: false, code: 'INTERNAL', message: errorMessage(error) })
    }
  }

  const fence = (request) => {
    const connection = optional('connection')
    if (!connection || typeof connection.requestRejection !== 'function') return undefined
    return connection.requestRejection({ headers: request.headers })
  }

  ctx.effect(() => ctx.webServer.register({ kind: 'exact', path: ROUTE_PATH, handler }), 'balance sticker: snapshot route')
  ctx.effect(() => ctx.webServer.register({ kind: 'exact', path: PREFS_PATH, handler: prefsHandler }), 'balance sticker: prefs route')
}
