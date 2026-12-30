import { metaError } from './meta-error'
import { businessPlans, fiberPlans } from '../site-data'
import { query, transaction, type Chat, type Query } from './db'

export function recipients(plan: string) {
  const route =
    fiberPlans.find((p) => p.name === plan)?.route ??
    (businessPlans.some((p) => p.name === plan) || plan === 'Corporate backup'
      ? 'CORPORATE'
      : 'SALES')
  const numbers = (process.env['ROUTE_' + route] || '')
    .split(',')
    .map((n) => n.trim())
  return numbers.every((n) => /^\d{8,15}$/.test(n)) ? [...new Set(numbers)] : []
}

export async function enqueue(
  q: Query,
  id: string,
  reason: 'human' | 'silence',
) {
  const consent = await q(
    'SELECT chat FROM chat_intake WHERE chat=$1 AND confirmed=1',
    [id],
  )
  if (!consent.length) return
  const now = Date.now()
  const [chat] = await q<Chat>(
    `UPDATE chats SET alert=$1,alerted_at=$2
    WHERE id=$3 AND alert IS NULL AND phone<>''
    ${reason === 'silence' ? 'AND last_at <= $4' : ''} RETURNING *`,
    reason === 'silence' ? [reason, now, id, now - 600000] : [reason, now, id],
  )
  if (!chat) return
  const numbers = recipients(chat.package)
  for (const phone of numbers.length ? numbers : ['']) {
    await q('INSERT INTO deliveries(chat,recipient,state) VALUES($1,$2,$3)', [
      id,
      phone,
      'queued',
    ])
  }
}

type Job = Chat & { recipient: string; attempts: number }
export function template(job: Job, base: string) {
  if (process.env.WHATSAPP_TEST_TEMPLATE === 'hello_world')
    return {
      messaging_product: 'whatsapp',
      to: job.recipient,
      type: 'template',
      template: { name: 'hello_world', language: { code: 'en_US' } },
    }
  const values = [
    job.package,
    job.name,
    job.phone,
    job.request.replace(/\s+/g, ' ').trim().slice(0, 150),
    base + '/staff?chat=' + job.id,
  ]
  return {
    messaging_product: 'whatsapp',
    to: job.recipient,
    type: 'template',
    template: {
      name: 'new_enquiry',
      language: { code: process.env.WHATSAPP_TEMPLATE_LANGUAGE || 'en_US' },
      components: [
        {
          type: 'body',
          parameters: values.map((value) => ({
            type: 'text',
            text: value.replace(/\s+/g, ' ').trim(),
          })),
        },
      ],
    },
  }
}

async function send(id: string, recipient: string) {
  const [row] = await query<{ attempts: number }>(
    `UPDATE deliveries SET state='sending',attempts=attempts+1,retry_at=$1
    WHERE chat=$2 AND recipient=$3 AND state IN ('queued','retry') AND retry_at<=$4 RETURNING attempts`,
    [Date.now() + 120000, id, recipient, Date.now()],
  )
  if (!row) return
  const [chat] = await query<Chat>('SELECT * FROM chats WHERE id=$1', [id])
  const job = { ...chat, recipient, attempts: row.attempts }
  const finish = async (
    state: string,
    reason: string | null,
    messageId: string | null = null,
  ) => {
    if (reason) console.warn('WhatsApp', state, id, reason)
    await query(
      `UPDATE deliveries SET state=$1,error=$2,message_id=$3,retry_at=$4
      WHERE chat=$5 AND recipient=$6 AND state='sending'`,
      [
        state,
        reason,
        messageId,
        Date.now() + 60000 * 2 ** row.attempts,
        id,
        recipient,
      ],
    )
  }
  const {
    WHATSAPP_TOKEN: token,
    WHATSAPP_PHONE_NUMBER_ID: sender,
    APP_URL: url,
  } = process.env
  const localTest = process.env.WHATSAPP_TEST_TEMPLATE === 'hello_world'
  if (localTest) {
    let local = false
    try {
      const parsed = new URL(url || '')
      local =
        parsed.protocol === 'http:' &&
        ['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname)
    } catch {}
    if (!local)
      return finish(
        'not sent',
        'hello_world test mode requires a loopback APP_URL',
      )
    if (
      !process.env.WHATSAPP_TEST_RECIPIENT ||
      recipient !== process.env.WHATSAPP_TEST_RECIPIENT
    )
      return finish('not sent', 'Route does not match WHATSAPP_TEST_RECIPIENT')
  }
  if (
    !token ||
    !sender ||
    !recipient ||
    !url ||
    (!localTest && !/^https:\/\/[^/]+\/?$/.test(url))
  )
    return finish('not sent', 'Missing sender, route, token or HTTPS site URL')
  const version = process.env.WHATSAPP_GRAPH_VERSION || 'v25.0'
  let response: Response
  try {
    response = await fetch(
      `https://graph.facebook.com/${version}/${sender}/messages`,
      {
        method: 'POST',
        redirect: 'error',
        headers: {
          Authorization: 'Bearer ' + token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(template(job, new URL(url).origin)),
        signal: AbortSignal.timeout(8000),
      },
    )
  } catch {
    // Delivery may have succeeded before a timeout. Never blindly resend an uncertain send.
    return finish('review', 'No acknowledgement')
  }
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    const transient = response.status === 429 || response.status >= 500
    return finish(
      transient && row.attempts < 4 ? 'retry' : 'failed',
      'Meta HTTP ' +
        response.status +
        (metaError(data) ? ' ' + metaError(data) : ''),
    )
  }
  const mid = data?.messages?.[0]?.id
  if (!mid || typeof mid !== 'string')
    return finish('review', 'Missing message id')
  await finish('accepted', null, mid)
}

export async function dispatch(chat?: string) {
  const pending = await query(
    `SELECT chat,recipient FROM deliveries
    WHERE state IN ('queued','retry') AND NOT EXISTS (SELECT 1 FROM receipts r WHERE r.message_id=deliveries.message_id AND r.status IN ('delivered','read')) AND retry_at<=$1 ${chat ? 'AND chat=$2' : ''} ORDER BY retry_at LIMIT 30`,
    chat ? [Date.now(), chat] : [Date.now()],
  )
  for (let i = 0; i < pending.length; i += 5)
    await Promise.all(
      pending.slice(i, i + 5).map((job) => send(job.chat, job.recipient)),
    )
}

export async function sweep() {
  const now = Date.now()
  await transaction(async (q) => {
    await q('DELETE FROM rate_limits WHERE expires<$1', [now])
    await q('DELETE FROM chat_locks WHERE expires<$1', [now])
    await q('DELETE FROM chat_requests WHERE created<$1', [now - 86400000])
    await q('DELETE FROM staff_sessions WHERE expires<$1', [now])
    await q(
      "UPDATE deliveries SET state='review',error='Interrupted send' WHERE state='sending' AND retry_at<$1",
      [now],
    )
    const stale = await q(
      "SELECT id FROM chats WHERE alert IS NULL AND phone<>'' AND last_at<=$1 ORDER BY last_at LIMIT 50",
      [now - 600000],
    )
    for (const chat of stale) await enqueue(q, chat.id, 'silence')
    // Retry confirmed delivery failures only. A read or delivered receipt takes precedence.
    await q(`UPDATE deliveries SET state=CASE WHEN attempts<4 THEN 'retry' ELSE 'failed' END,
        error=COALESCE(error,'Delivery failed')
      WHERE state='accepted' AND message_id IN (SELECT message_id FROM receipts WHERE status='failed')
        AND message_id NOT IN (SELECT message_id FROM receipts WHERE status IN ('read','delivered'))`)
  })
  await dispatch()
}
