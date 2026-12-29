import { equal } from '@/lib/server/security'
import { sweep } from '@/lib/server/alerts'

export const maxDuration = 60
export async function POST(req: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret || !equal(req.headers.get('authorization') || '', 'Bearer ' + secret))
    return new Response(null, { status: 401 })
  await sweep()
  return Response.json({ ok: true })
}
