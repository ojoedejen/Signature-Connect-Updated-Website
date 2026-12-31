import { createHash, randomBytes, timingSafeEqual, scrypt } from 'node:crypto'
import { promisify } from 'node:util'
import { isIP } from 'node:net'
import { NextRequest } from 'next/server'
import { query } from './db'

export function equal(a: string, b?: string) {
  if (!b || !a) return false
  const input = Buffer.from(a)
  const expected = Buffer.from(b)
  return input.length === expected.length && timingSafeEqual(input, expected)
}

export const digest = (value: string) =>
  createHash('sha256').update(value).digest('hex')
export const token = () => randomBytes(32).toString('hex')
export const cookieOptions = (req: NextRequest, maxAge: number) => ({
  httpOnly: true,
  sameSite: 'lax' as const,
  path: '/',
  maxAge,
  secure: (process.env.APP_URL || req.url).startsWith('https:'),
})

export function sameSite(req: NextRequest) {
  const origin = req.headers.get('origin')
  if (req.headers.get('sec-fetch-site') === 'cross-site') return false
  const expected = new URL(process.env.APP_URL || req.url)
  if (process.env.APP_URL && process.env.VERCEL_ENV === 'production') {
    const allowedOrigins = (process.env.ADDITIONAL_SITE_ORIGINS || '')
      .split(',')
      .map((value) => value.trim())
    return (
      !!origin &&
      origin === 'https://' + req.headers.get('host') &&
      (origin === expected.origin || allowedOrigins.includes(origin))
    )
  }
  return (
    origin === expected.origin ||
    (!process.env.APP_URL &&
      origin === expected.protocol + '//' + req.headers.get('host'))
  )
}

export async function body(req: Request, limit = 8192) {
  const declared = Number(req.headers.get('content-length'))
  if (Number.isFinite(declared) && declared > limit) return null
  const reader = req.body?.getReader()
  const chunks: Uint8Array[] = []
  let length = 0
  if (!reader) return null
  const deadline = Date.now() + 5000
  while (true) {
    let timer: ReturnType<typeof setTimeout> | undefined
    const remaining = Math.max(0, deadline - Date.now())
    const result = await Promise.race([
      reader.read(),
      new Promise<null>((resolve) => {
        timer = setTimeout(() => resolve(null), remaining)
      }),
    ]).finally(() => clearTimeout(timer))
    if (!result) {
      void reader.cancel().catch(() => {})
      return null
    }
    const { value, done } = result
    if (done) break
    length += value.length
    if (length > limit) {
      await reader.cancel()
      return null
    }
    chunks.push(value)
  }
  return Buffer.concat(chunks)
}

export async function allowed(
  req: Request,
  scope: string,
  max: number,
  seconds = 60,
) {
  const header =
    process.env.VERCEL === '1'
      ? 'x-vercel-forwarded-for'
      : process.env.TRUSTED_IP_HEADER
  const address = header && req.headers.get(header)?.trim()
  const ip = address && isIP(address) ? address : 'global'
  return budget(scope + ':' + ip, max, seconds)
}

export async function budget(scope: string, max: number, seconds = 60) {
  const now = Date.now()
  const end = (Math.floor(now / (seconds * 1000)) + 1) * seconds * 1000
  const [row] = await query<{ total: number }>(
    `INSERT INTO rate_limits(bucket,total,expires)
    VALUES($1,1,$2) ON CONFLICT(bucket) DO UPDATE SET total=rate_limits.total+1 RETURNING total`,
    [digest(scope + ':' + end), end],
  )
  return row.total <= max
}

export async function staffValid(cookie?: string) {
  if (
    !cookie ||
    !process.env.STAFF_PASSWORD_HASH ||
    !process.env.STAFF_USERNAME
  )
    return false
  return !!(
    await query(
      'SELECT token FROM staff_sessions WHERE token=$1 AND expires>$2',
      [sessionId(cookie), Date.now()],
    )
  ).length
}

export const sessionId = (cookie: string) =>
  digest(
    cookie +
      ':' +
      process.env.STAFF_USERNAME +
      ':' +
      process.env.STAFF_PASSWORD_HASH,
  )

export async function authenticate(user: string, password: string) {
  const [salt, hash] = (process.env.STAFF_PASSWORD_HASH || '').split(':')
  if (!salt || !hash || !password || password.length > 256) return false
  const actual = (await promisify(scrypt)(password, salt, 64)) as Buffer
  return (
    equal(actual.toString('hex'), hash) &&
    equal(user, process.env.STAFF_USERNAME)
  )
}

export async function modelBudget(req: Request, owner: string) {
  const daily = Number(process.env.AI_DAILY_LIMIT || 500)
  const cap = Number.isFinite(daily)
    ? Math.min(50000, Math.max(1, Math.floor(daily)))
    : 500
  return (
    (await allowed(req, 'model', 8)) &&
    (await budget('model-owner:' + owner, 8)) &&
    (await budget('model-daily', cap, 86400))
  )
}
