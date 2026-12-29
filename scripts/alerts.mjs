const { APP_URL, CRON_SECRET } = process.env
if (!CRON_SECRET || !APP_URL) throw Error('Set APP_URL and CRON_SECRET for the scheduler')
const url = new URL('/api/jobs/alerts', APP_URL)
if (url.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(url.hostname))
  throw Error('HTTPS required')
async function tick() {
  try {
    const res = await fetch(url, {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(58000),
      headers: { Authorization: 'Bearer ' + CRON_SECRET },
    })
    if (!res.ok) throw Error('Scheduler HTTP ' + res.status)
  } catch {
    console.error('Alert job failed', new Date().toISOString())
    if (process.argv.includes('--once')) process.exitCode = 1
  }
}
if (!process.argv.includes('--once')) setInterval(tick, 60000)
await tick()
