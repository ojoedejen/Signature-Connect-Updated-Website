import { NextRequest, NextResponse } from 'next/server'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { answer, wantsPerson } from '@/lib/server/answer'
import {
  allowed,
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

export async function GET(req: NextRequest) {
  const value = req.cookies.get('conversation')?.value
  const info = {
    ai: !!(process.env.AI_API_KEY || process.env.GEMINI_API_KEY),
    testMode: process.env.WHATSAPP_TEST_TEMPLATE === 'hello_world',
  }
  if (!value) return NextResponse.json(info)
  if (!(await allowed(req, 'transcript', 60)))
    return new Response(null, { status: 429 })
  const [chat] = await query<Chat>('SELECT * FROM chats WHERE owner=$1', [
    digest(value),
  ])
  if (!chat) return NextResponse.json(info)
  const messages = await query(
    'SELECT question,answer FROM messages WHERE chat=$1 ORDER BY created',
    [chat.id],
  )
  const [flow] = await query<Intake>(
    'SELECT * FROM chat_intake WHERE chat=$1',
    [chat.id],
  )
  return NextResponse.json(
    {
      ...info,
      messages,
      step: flow?.step || '',
      alert: chat.alert,
      status: await alertStatus(chat.id),
    },
    { headers: { 'Cache-Control': 'private, no-store' } },
  )
}
export async function DELETE(req: NextRequest) {
  if (!sameSite(req)) return new Response(null, { status: 403 })
  const res = NextResponse.json({ ok: true })
  res.cookies.delete('conversation')
  return res
}
export async function POST(req: NextRequest) {
  if (!sameSite(req)) return new Response(null, { status: 403 })
  if (!(await allowed(req, 'chat', 30)))
    return new Response(null, { status: 429 })
  const raw = await body(req)
  if (!raw) return new Response(null, { status: 413 })
  let question: string
  try {
    question = z
      .object({ question: z.string().trim().min(1).max(500) })
      .parse(JSON.parse(raw.toString())).question
  } catch {
    return new Response(null, { status: 400 })
  }
  const secret = req.cookies.get('conversation')?.value || token(),
    owner = digest(secret)
  const human = wantsPerson(question)
  const result = await transaction(async (q) => {
    const now = Date.now()
    const [chat] = await q<Chat>(
      `INSERT INTO chats(id,owner,last_at) VALUES($1,$2,$3)
   ON CONFLICT(owner) DO UPDATE SET last_at=excluded.last_at RETURNING *`,
      [randomUUID(), owner, now],
    )
    const previous = chat.request
    const [flow] = await q<Intake>('SELECT * FROM chat_intake WHERE chat=$1', [
      chat.id,
    ])
    if (!flow?.step && !chat.alert && question !== 'Confirm request') {
      const request = human
        ? chat.request || 'Please contact me about internet service.'
        : question
      await q('UPDATE chats SET request=$1 WHERE id=$2', [request, chat.id])
      chat.request = request
    }
    const response = await intake(q, chat, question, human)
    if (response.send) await enqueue(q, chat.id, 'human')
    return { ...response, id: chat.id, alert: chat.alert, prior: previous }
  })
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
  if (reply === null) reply = await answer(question, result.prior)
  await query(
    'INSERT INTO messages(id,chat,created,question,answer) VALUES($1,$2,$3,$4,$5)',
    [
      randomUUID(),
      result.id,
      Date.now(),
      question,
      reply || 'Your request is saved.',
    ],
  )
  const res = NextResponse.json({
    question,
    answer: reply,
    step: result.step,
    status,
    alert: result.alert || result.send,
  })
  res.cookies.set('conversation', secret, cookieOptions(req, 86400))
  return res
}
