import { guarded } from '@/lib/server/api'
import { metaError } from '@/lib/server/meta-error'
import { createHmac } from 'node:crypto'
import { NextRequest } from 'next/server'
import { z } from 'zod'
import { body, equal } from '@/lib/server/security'
import { transaction } from '@/lib/server/db'

export function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams
  if (
    params.get('hub.mode') !== 'subscribe' ||
    !params.has('hub.challenge') ||
    !equal(
      params.get('hub.verify_token') || '',
      process.env.WHATSAPP_VERIFY_TOKEN,
    )
  )
    return new Response(null, { status: 403 })
  return new Response(params.get('hub.challenge'), {
    headers: { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' },
  })
}

const payload = z.object({
  entry: z.array(
    z.object({
      changes: z.array(
        z.object({
          value: z.object({
            statuses: z
              .array(
                z.object({
                  id: z.string().max(512),
                  status: z.string().max(40),
                  errors: z
                    .array(
                      z.object({
                        code: z.number().optional(),
                        title: z.string().optional(),
                        message: z.string().optional(),
                        error_data: z
                          .object({ details: z.string().optional() })
                          .optional(),
                      }),
                    )
                    .optional(),
                }),
              )
              .optional(),
          }),
        }),
      ),
    }),
  ),
})

export const POST = guarded(async (req: NextRequest) => {
  const key = process.env.WHATSAPP_APP_SECRET
  if (!key) return new Response(null, { status: 403 })
  const raw = await body(req, 1048576)
  if (!raw) return new Response(null, { status: 413 })
  const signature =
    'sha256=' + createHmac('sha256', key).update(raw).digest('hex')
  if (!equal(req.headers.get('X-Hub-Signature-256') || '', signature))
    return new Response(null, { status: 403 })
  let data
  try {
    data = payload.parse(JSON.parse(raw.toString()))
  } catch {
    return new Response(null, { status: 400 })
  }
  await transaction(async (q) => {
    for (const entry of data.entry)
      for (const { value } of entry.changes)
        for (const receipt of value.statuses || []) {
          const known = await q(
            'SELECT message_id FROM deliveries WHERE message_id=$1',
            [receipt.id],
          )
          if (!known.length) continue
          if (receipt.status === 'failed' && receipt.errors?.length) {
            await q('UPDATE deliveries SET error=$1 WHERE message_id=$2', [
              metaError({ error: receipt.errors[0] }),
              receipt.id,
            ])
          }
          if (
            ['sent', 'delivered', 'read', 'failed'].includes(receipt.status)
          ) {
            await q(
              'INSERT INTO receipts(message_id,status,received) VALUES($1,$2,$3) ON CONFLICT DO NOTHING',
              [receipt.id, receipt.status, Date.now()],
            )
          }
        }
  })
  return new Response('OK')
})
