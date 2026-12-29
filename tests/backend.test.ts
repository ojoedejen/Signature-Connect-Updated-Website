import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { createHmac, randomBytes } from 'node:crypto'
import { NextRequest } from 'next/server'
import { Client } from 'pg'
import { POST as chat, GET as transcript } from '../app/api/chat/route'
import { POST as cron } from '../app/api/jobs/alerts/route'
import { GET as verify, POST as receive } from '../app/api/whatsapp/route'
import { query } from '../lib/server/db'
import { answer } from '../lib/server/answer'
import { recipients, sweep } from '../lib/server/alerts'
import { plans, answers } from '../lib/chat-data'
import { contacts, starlink, payment, pointToPoint } from '../lib/site-data'

const origin = 'https://example.test'
const details = { name: 'QA\nCustomer', location: 'Test town', phone: '00000000', package: 'Nex Family' }
const sends: {
  to: string
  template: { name: string; components: { parameters: { text: string }[] }[] }
}[] = []
let failure = ''
let model = '{"keys":["Pay"]}'
const originalFetch = global.fetch
const fixture = () => randomBytes(24).toString('hex')

before(async () => {
  delete process.env.DATABASE_URL
  delete process.env.WHATSAPP_TOKEN
  delete process.env.AI_API_KEY
  Object.assign(process.env, {
    APP_URL: origin,
    SQLITE_PATH: ':memory:',
    CRON_SECRET: fixture(),
    WHATSAPP_APP_SECRET: fixture(),
    WHATSAPP_VERIFY_TOKEN: fixture(),
    WHATSAPP_PHONE_NUMBER_ID: '123',
    ROUTE_FAMILY: '23233313104',
    ROUTE_ACCESS: '23273055365',
    ROUTE_PLUS: '23233233620',
    ROUTE_CORPORATE: '23272568290,23278313104',
    ROUTE_SALES: '23272568290,23278313104',
  })
  if (process.env.TEST_PG === '1') {
    const name = 'qa_' + randomBytes(5).toString('hex')
    const admin = new Client({ connectionString: 'postgres://qa@127.0.0.1:56219/postgres' })
    await admin.connect()
    await admin.query('CREATE DATABASE ' + name)
    await admin.end()
    process.env.DATABASE_URL = 'postgres://qa@127.0.0.1:56219/' + name
  }
  global.fetch = async (url, options) => {
    if (String(url).startsWith('https://api.openai.com/'))
      return Response.json({ choices: [{ message: { content: model } }] })
    assert.match(String(url), /^https:\/\/graph.facebook.com\//)
    sends.push(JSON.parse(String(options?.body)))
    if (failure === 'timeout') throw Error('timeout')
    if (failure === 'busy') {
      failure = ''
      return Response.json({ error: {} }, { status: 429 })
    }
    return Response.json({ messages: [{ id: 'mock-' + sends.length }] })
  }
})
after(() => {
  global.fetch = originalFetch
})

async function post(question: string, profile?: typeof details, cookie = '', handoff = false) {
  const response = await chat(
    new NextRequest(origin + '/api/chat', {
      method: 'POST',
      headers: { origin, cookie },
      body: JSON.stringify({ question, details: profile, handoff }),
    }),
  )
  return { status: response.status, cookie: response.headers.get('set-cookie')?.split(';')[0] || '' }
}

test('approved catalogue, support and routes', () => {
  assert.deepEqual(
    plans.map((p) => [p.name, p.speed, p.price]),
    [
      ['Nex Access', '25 Mbps', '700'],
      ['Nex Family', '35 Mbps', '900'],
      ['Nex Plus', '80 Mbps', '1,250'],
      ['Nex Business Lite', '100 Mbps', '3,500'],
      ['Nex Business', '200 Mbps', '6,500'],
      ['Nex Business Plus', '250 Mbps', '9,600'],
    ],
  )
  const corporate = ['23272568290', '23278313104']
  assert.deepEqual(
    plans.map((p) => recipients(p.name)),
    [['23273055365'], ['23233313104'], ['23233233620'], corporate, corporate, corporate],
  )
  assert.deepEqual(
    contacts.packageSupport.map((p) => p.phone.replace(/\D/g, '')),
    ['23273055365', '23233313104', '23233233620'],
  )
  assert.deepEqual(
    contacts.corporateSupport.map((n) => n.replace(/\D/g, '')),
    corporate,
  )
  assert.equal(contacts.installations.whatsapp.href, 'https://wa.me/23276340991')
  assert.equal(contacts.installations.email, 'info@signature-connect.com')
  assert.equal(payment.ussd, '*715*901#')
  assert.deepEqual(
    starlink.subscriptions.map((p) => p.price),
    ['1,500', '1,000'],
  )
  assert.deepEqual(
    starlink.kits.map((p) => p.price),
    ['12,500', '8,000'],
  )
  assert.equal(pointToPoint.equipmentPrice, '4,500')
  assert.doesNotMatch(answers.Starlink, /Mbps/)
  process.env.ROUTE_SALES = '00000001'
  for (const name of ['Starlink', 'Point to Point', 'Unsure', 'other'])
    assert.deepEqual(recipients(name), ['00000001'])
  assert.deepEqual(recipients('Corporate backup'), corporate)
  process.env.ROUTE_SALES = corporate.join(',')
})

test('no keys, invalid input, transcript isolation and human request', async () => {
  assert.equal((await post('Help', { ...details, phone: 'x' })).status, 400)
  const chat = await post('Talk to Customer Care', details)
  assert.equal(chat.status, 200)
  const read = async (cookie: string) =>
    (await transcript(new NextRequest(origin + '/api/chat', { headers: { cookie } }))).json()
  assert.equal((await read(chat.cookie)).details.phone, details.phone)
  assert.equal((await read('')).messages, undefined)
  assert.equal((await query('SELECT state FROM deliveries'))[0].state, 'not sent')
  assert.equal(sends.length, 0)
})

test('10 minutes of silence, concurrent sweeps and single-line template', async () => {
  process.env.WHATSAPP_TOKEN = fixture()
  await post('Packages')
  const { cookie } = await post('Save my details', details)
  await post('How do I\npay?', undefined, cookie)
  await query('UPDATE chats SET last_at=$1 WHERE alert IS NULL', [Date.now() - 590000])
  await sweep()
  assert.equal(sends.length, 0)
  await query('UPDATE chats SET last_at=$1 WHERE alert IS NULL', [Date.now() - 600001])
  await Promise.all([sweep(), sweep()])
  assert.equal(sends.length, 1)
  const [first] = sends
  assert.equal(first.to, '23233313104')
  assert.equal(first.template.name, 'new_enquiry')
  const values = first.template.components[0].parameters.map((p) => p.text)
  assert.deepEqual(values.slice(0, 4), ['Nex Family', 'QA Customer', '00000000', 'How do I pay?'])
  assert.match(values[4], /^https:\/\/example.test\/staff\?chat=/)
  await post('Speak to an agent', undefined, cookie)
  assert.equal(sends.length, 1)
})

test('one corporate event with independent retries and duplicate suppression', async () => {
  failure = 'busy'
  const { cookie } = await post('Talk to Customer Care', { ...details, package: 'Nex Business Plus' })
  assert.equal(sends.length, 3)
  assert.deepEqual(
    sends
      .slice(1)
      .map((s) => s.to)
      .sort(),
    ['23272568290', '23278313104'],
  )
  await post('Talk to Customer Care', undefined, cookie)
  assert.equal(sends.length, 3)
  await query("UPDATE deliveries SET retry_at=0 WHERE state='retry'")
  await sweep()
  assert.equal(sends.length, 4)
  assert.equal(sends[1].to, sends[3].to)
  failure = 'timeout'
  await post('human', details)
  failure = ''
  await sweep()
  assert.equal(sends.length, 5)
  assert.equal((await query("SELECT * FROM deliveries WHERE state='review'")).length, 1)
})

test('scheduled job authorization, webhook verification, signature and receipt replay', async () => {
  assert.equal((await cron(new Request(origin))).status, 401)
  assert.equal(
    (
      await cron(
        new Request(origin, { headers: { authorization: 'Bearer ' + process.env.CRON_SECRET } }),
      )
    ).status,
    200,
  )
  const challenge = origin + '/?hub.mode=subscribe&hub.challenge=145&hub.verify_token='
  assert.equal(verify(new NextRequest(challenge + 'wrong')).status, 403)
  assert.equal(
    await verify(new NextRequest(challenge + process.env.WHATSAPP_VERIFY_TOKEN)).text(),
    '145',
  )
  const raw = JSON.stringify({
    entry: [{ changes: [{ value: { statuses: [{ id: 'mock-1', status: 'delivered' }] } }] }],
  })
  const sig =
    'sha256=' + createHmac('sha256', process.env.WHATSAPP_APP_SECRET!).update(raw).digest('hex')
  const call = (body: string) =>
    receive(new NextRequest(origin, { method: 'POST', body, headers: { 'X-Hub-Signature-256': sig } }))
  assert.equal((await call(raw + ' ')).status, 403)
  assert.equal((await call(raw)).status, 200)
  assert.equal((await call(raw)).status, 200)
  assert.equal((await query('SELECT * FROM receipts')).length, 1)
})

test('failed delivery receipts retry once and late duplicate receipts are ignored', async () => {
  const initial = sends.length
  const raw = JSON.stringify({
    entry: [{ changes: [{ value: { statuses: [{ id: 'mock-4', status: 'failed' }] } }] }],
  })
  const sig =
    'sha256=' + createHmac('sha256', process.env.WHATSAPP_APP_SECRET!).update(raw).digest('hex')
  const report = () =>
    receive(
      new NextRequest(origin, { method: 'POST', body: raw, headers: { 'X-Hub-Signature-256': sig } }),
    )
  await report()
  await query('UPDATE deliveries SET retry_at=0 WHERE message_id=$1', ['mock-4'])
  await sweep()
  assert.equal(sends.length, initial + 1)
  await report()
  await sweep()
  assert.equal(sends.length, initial + 1)
})

test('AI only selects confirmed text and unknown topics fall back', async () => {
  assert.equal(await answer('How much for Nex Plus?'), answers['Nex Plus'])
  process.env.AI_API_KEY = fixture()
  assert.equal(await answer('How do I settle a bill?'), answers.Pay)
  model = '{"keys":["not a real response"]}'
  assert.equal(await answer('Who won a match?'), answers.Unknown)
})

test('origin and rate limits', async () => {
  assert.equal((await chat(new NextRequest(origin, { method: 'POST' }))).status, 403)
  for (let i = 0; i < 31; i++) await post('Pay')
  assert.equal((await post('Pay')).status, 429)
})
