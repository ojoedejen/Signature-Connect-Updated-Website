import { NextRequest, NextResponse } from 'next/server'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { packages } from '@/lib/chat-data'
import { answer, wantsPerson } from '@/lib/server/answer'
import { allowed, body, cookieOptions, digest, sameSite, token } from '@/lib/server/security'
import { query, transaction, type Chat } from '@/lib/server/db'
import { dispatch, enqueue } from '@/lib/server/alerts'

const details = z.object({
  name: z.string().trim().min(1).max(80),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d ()-]{7,24}$/)
    .refine((s) => /^\d{7,15}$/.test(s.replace(/\D/g, ''))),
  location: z.string().trim().min(1).max(160),
  package: z.string().refine((value) => packages.includes(value)),
})
const schema = z.object({
  question: z.string().trim().min(1).max(500),
  details: details.optional(),
  handoff: z.boolean().optional(),
})

export async function GET(req: NextRequest) {
  const value = req.cookies.get('conversation')?.value
  const response = { ai: !!process.env.AI_API_KEY }
  if (!value) return NextResponse.json(response)
  if (!(await allowed(req, 'transcript', 60))) return new Response(null, { status: 429 })
  const [chat] = await query<Chat>('SELECT * FROM chats WHERE owner=$1', [digest(value)])
  if (!chat) return NextResponse.json(response)
  const messages = await query('SELECT question,answer FROM messages WHERE chat=$1 ORDER BY created', [
    chat.id,
  ])
  const { name, location, phone, package: plan } = chat
  return NextResponse.json(
    { ...response, messages, details: { name, phone, location, package: plan }, alert: chat.alert },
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
  if (!(await allowed(req, 'chat', 30))) return new Response(null, { status: 429 })
  const raw = await body(req)
  if (!raw) return new Response(null, { status: 413 })
  let parsed
  try {
    parsed = schema.safeParse(JSON.parse(raw.toString()))
  } catch {
    return new Response(null, { status: 400 })
  }
  if (!parsed.success) return new Response(null, { status: 400 })
  const { question, details, handoff } = parsed.data
  const secret = req.cookies.get('conversation')?.value || token()
  const owner = digest(secret)
  const human = !!handoff || wantsPerson(question)
  // Count incoming activity immediately, even while a model response is pending.
  if (process.env.AI_API_KEY && !human && !details && req.cookies.has('conversation')) {
    await query('UPDATE chats SET last_at=$1 WHERE owner=$2 AND alert IS NULL', [Date.now(), owner])
  }
  const reply = human
    ? ''
    : details
      ? 'Your details have been saved for customer care.'
      : await answer(question)
  const result = await transaction(async (q) => {
    const now = Date.now()
    const [chat] = await q<Chat>(
      `INSERT INTO chats (id,owner,last_at) VALUES ($1,$2,$3)
      ON CONFLICT(owner) DO UPDATE SET last_at=excluded.last_at RETURNING *`,
      [randomUUID(), owner, now],
    )
    if (details && !chat.alert) {
      await q('UPDATE chats SET name=$1,phone=$2,location=$3,package=$4 WHERE id=$5', [
        details.name,
        details.phone,
        details.location,
        details.package,
        chat.id,
      ])
    }
    const needsDetails = human && !chat.phone && !details
    const response = needsDetails
      ? 'Please add your contact details to request customer care.'
      : human
        ? 'Your request is saved for customer care. You can also contact your support line directly.'
        : reply
    const request =
      question === 'Talk to Customer Care' && chat.request
        ? chat.request
        : human || !details
          ? question
          : chat.request || 'Follow up on this enquiry'
    await q('UPDATE chats SET request=$1 WHERE id=$2 AND alert IS NULL', [request, chat.id])
    await q('INSERT INTO messages(id,chat,created,question,answer) VALUES($1,$2,$3,$4,$5)', [
      randomUUID(),
      chat.id,
      now,
      question,
      response,
    ])
    if (human && !needsDetails) await enqueue(q, chat.id, 'human')
    return {
      id: chat.id,
      needsDetails,
      answer: response,
      alert: chat.alert || (human && !needsDetails ? 'human' : null),
    }
  })
  if (human && !result.needsDetails)
    await dispatch(result.id).catch(() => console.error('Alert pending', result.id))
  const res = NextResponse.json({
    question,
    answer: result.answer,
    needsDetails: result.needsDetails,
    alert: result.alert,
  })
  res.cookies.set('conversation', secret, cookieOptions(req, 86400))
  return res
}
