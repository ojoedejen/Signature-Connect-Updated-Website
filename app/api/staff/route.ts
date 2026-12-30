import { guarded } from '@/lib/server/api'
import { NextRequest, NextResponse } from 'next/server'
import {
  allowed,
  authenticate,
  body,
  cookieOptions,
  sameSite,
  sessionId,
  token,
} from '@/lib/server/security'
import { query } from '@/lib/server/db'

export const POST = guarded(async (req: NextRequest) => {
  if (!sameSite(req)) return new Response(null, { status: 403 })
  const raw = await body(req)
  if (!raw) return new Response(null, { status: 400 })
  const input = new URLSearchParams(raw.toString())
  const prev = req.cookies.get('staff')?.value
  const redirect = (path: string) =>
    NextResponse.redirect(new URL(path, process.env.APP_URL || req.url), 303)
  if (input.get('action') === 'logout') {
    if (prev)
      await query('DELETE FROM staff_sessions WHERE token=$1', [
        sessionId(prev),
      ])
    const response = redirect('/staff')
    response.cookies.delete('staff')
    return response
  }
  if (!(await allowed(req, 'login', 6, 300)))
    return redirect('/staff?error=limit')
  const chat = input.get('chat') || ''
  const target = /^[a-f0-9-]{36}$/.test(chat) ? 'chat=' + chat : ''
  if (
    !(await authenticate(
      input.get('username') || '',
      input.get('password') || '',
    ))
  )
    return redirect('/staff?error=login&' + target)
  const secret = token()
  if (prev)
    await query('DELETE FROM staff_sessions WHERE token=$1', [sessionId(prev)])
  await query('INSERT INTO staff_sessions(token,expires) VALUES($1,$2)', [
    sessionId(secret),
    Date.now() + 28800000,
  ])
  const response = redirect('/staff?' + target)
  response.cookies.set('staff', secret, cookieOptions(req, 28800))
  return response
})
