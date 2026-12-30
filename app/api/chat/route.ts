import { NextRequest, NextResponse } from 'next/server'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { answer, wantsPerson } from '@/lib/server/answer'
import {
  allowed,
  budget,
  modelBudget,
  body,
  cookieOptions,
  digest,
  sameSite,
  token,
} from '@/lib/server/security'
import { query, transaction, type Chat } from '@/lib/server/db'
import { dispatch, enqueue } from '@/lib/server/alerts'
import { intake, type Intake } from '@/lib/server/intake'
import { alertStatus } from '@/lib/server/alert-status'
import {
  recordInterest,
  requestSummary,
  mentionedPackages,
  intentOf,
} from '@/lib/server/intents'
import { guarded, limited } from '@/lib/server/api'

const maxAge = 30 * 86400
const cookieValue = (req: NextRequest) => {
  const value = req.cookies.get('conversation')?.value || ''
  return /^[a-f0-9]{64}$/.test(value) ? value : token()
}
export const GET = guarded(async (req: NextRequest) => {
  const secret = cookieValue(req),
    owner = digest(secret)
  const info = {
    ai:
      process.env.AI_PROVIDER === 'gemini'
        ? !!(process.env.GEMINI_API_KEY && process.env.GEMINI_MODEL)
        : !!process.env.AI_API_KEY,
    testMode: process.env.WHATSAPP_TEST_TEMPLATE === 'hello_world',
  }
  if (!req.cookies.get('conversation')?.value) {
    const response = NextResponse.json(info)
    response.cookies.set('conversation', secret, cookieOptions(req, maxAge))
    return response
  }
  if (!(await allowed(req, 'transcript', 60))) return limited()
  const [chat] = await query<Chat>('SELECT * FROM chats WHERE owner=$1', [
    owner,
  ])
  if (!chat) return NextResponse.json(info)
  const messages = await query(
    'SELECT question,answer FROM messages WHERE chat=$1 ORDER BY created LIMIT 200',
    [chat.id],
  )
  const [flow] = await query<Intake>(
    'SELECT * FROM chat_intake WHERE chat=$1',
    [chat.id],
  )
  return NextResponse.json({
    ...info,
    messages,
    step: flow?.step || '',
    alert: chat.alert,
    status: await alertStatus(chat.id),
  })
})
export const DELETE = guarded(async (req: NextRequest) => {
  if (!sameSite(req)) return new Response(null, { status: 403 })
  if (!(await allowed(req, 'chat-reset', 6))) return limited()
  const res = NextResponse.json({ ok: true })
  res.cookies.set('conversation', token(), cookieOptions(req, maxAge))
  return res
})
export const POST = guarded(async (req: NextRequest) => {
  if (!sameSite(req)) return new Response(null, { status: 403 })
  if (!req.headers.get('content-type')?.startsWith('application/json'))
    return new Response(null, { status: 415 })
  const raw = await body(req)
  if (!raw) return new Response(null, { status: 413 })
  let input
  try {
    input = z
      .object({
        question: z
          .string()
          .trim()
          .min(1)
          .max(500)
          .refine((s) => !/\u0000/.test(s)),
        requestId: z.string().uuid().optional(),
      })
      .parse(JSON.parse(raw.toString()))
  } catch {
    return new Response(null, { status: 400 })
  }
  if (!(await allowed(req, 'chat', 30))) return limited()
  const { question } = input,
    requestId = input.requestId || randomUUID()
  const secret = cookieValue(req),
    owner = digest(secret),
    lock = token()
  const respond = (data: unknown) => {
    const res = NextResponse.json(data)
    res.cookies.set('conversation', secret, cookieOptions(req, maxAge))
    return res
  }
  const cached = await query(
    'SELECT response FROM chat_requests WHERE owner=$1 AND request_id=$2',
    [owner, requestId],
  )
  if (cached.length) return respond(JSON.parse(cached[0].response))
  const acquired = await query(
    'INSERT INTO chat_locks(owner,token,expires) VALUES($1,$2,$3) ON CONFLICT(owner) DO UPDATE SET token=excluded.token,expires=excluded.expires WHERE chat_locks.expires<$4 RETURNING token',
    [owner, lock, Date.now() + 60000, Date.now()],
  )
  if (!acquired.length)
    return NextResponse.json(
      { error: 'Please wait for your previous message to finish.' },
      { status: 409, headers: { 'Retry-After': '2' } },
    )
  try {
    const retry = await query(
      'SELECT response FROM chat_requests WHERE owner=$1 AND request_id=$2',
      [owner, requestId],
    )
    if (retry.length) return respond(JSON.parse(retry[0].response))
    const human = wantsPerson(question)
    if (
      /^(confirm request|yes|confirm|send it)$/i.test(question) &&
      !(await budget('handoff:' + owner, 3, 3600))
    )
      return limited()
    const result = await transaction(async (q) => {
      const now = Date.now()
      const [chat] = await q<Chat>(
        'INSERT INTO chats(id,owner,last_at) VALUES($1,$2,$3) ON CONFLICT(owner) DO UPDATE SET last_at=excluded.last_at RETURNING *',
        [randomUUID(), owner, now],
      )
      const [count] = await q(
        'SELECT COUNT(*) AS total FROM messages WHERE chat=$1',
        [chat.id],
      )
      if (Number(count.total) >= 200) return null
      const recent = await q<{ question: string }>(
        'SELECT question FROM messages WHERE chat=$1 ORDER BY created DESC LIMIT 20',
        [chat.id],
      )
      const topic =
        recent.find((m) => mentionedPackages(m.question).length)?.question ||
        chat.request
      const intent =
        recent.map((m) => intentOf(m.question)).find((k) => k !== 'general') ||
        'general'
      const previous = [intent, ...mentionedPackages(topic)].join(' ')
      const [flow] = await q<Intake>(
        'SELECT * FROM chat_intake WHERE chat=$1',
        [chat.id],
      )
      if (!flow?.step) {
        if (
          (!human || mentionedPackages(question).length) &&
          question !== 'Confirm request'
        ) {
          await recordInterest(q, chat.id, question, previous)
        }
        if (!chat.alert && question !== 'Confirm request') {
          const request = requestSummary(question, chat.request, human)
          await q('UPDATE chats SET request=$1 WHERE id=$2', [request, chat.id])
          chat.request = request
        }
      }
      const response = await intake(q, chat, question, human)
      if (response.send) await enqueue(q, chat.id, 'human')
      const messageId = randomUUID()
      await q(
        'INSERT INTO messages(id,chat,created,question,answer) VALUES($1,$2,$3,$4,$5)',
        [
          messageId,
          chat.id,
          now,
          question,
          response.reply || 'Your message is saved.',
        ],
      )
      const pending = {
        question,
        answer:
          response.reply ||
          'Your message is saved. Reopen chat to see the latest reply.',
        step: response.step,
        status: response.send
          ? 'Your request is saved and the alert is pending.'
          : null,
        alert: chat.alert || response.send,
      }
      await q(
        'INSERT INTO chat_requests(owner,request_id,response,created) VALUES($1,$2,$3,$4)',
        [owner, requestId, JSON.stringify(pending), now],
      )
      return {
        ...response,
        id: chat.id,
        alert: chat.alert,
        prior: previous,
        messageId,
      }
    })
    if (!result)
      return NextResponse.json(
        {
          error:
            'This conversation has reached its message limit. Start a new chat or contact customer care directly.',
        },
        { status: 429 },
      )
    let reply = result.reply
    if (result.send)
      await dispatch(result.id).catch(() =>
        console.warn('Alert remains queued', result.id),
      )
    const status = await alertStatus(result.id)
    if (
      result.send ||
      ((human || question === 'Confirm request') && result.alert)
    )
      reply = status
    if (reply === null)
      reply = await answer(question, result.prior, () =>
        modelBudget(req, owner),
      )
    const data = {
      question,
      answer: reply || 'Your message is saved.',
      step: result.step,
      status,
      alert: result.alert || result.send,
    }
    await transaction(async (q) => {
      await q('UPDATE messages SET answer=$1 WHERE id=$2', [
        data.answer,
        result.messageId,
      ])
      await q(
        'UPDATE chat_requests SET response=$1 WHERE owner=$2 AND request_id=$3',
        [JSON.stringify(data), owner, requestId],
      )
    })
    return respond(data)
  } finally {
    await query('DELETE FROM chat_locks WHERE owner=$1 AND token=$2', [
      owner,
      lock,
    ])
  }
})
