import { test } from 'node:test'
import assert from 'node:assert/strict'
import { NextRequest } from 'next/server'
import { query } from '../lib/server/db'
import { POST } from '../app/api/chat/route'
test('serverless chat fails safely when durable storage is not configured', async () => {
  process.env.VERCEL = '1'
  process.env.APP_URL = 'https://example.test'
  delete process.env.DATABASE_URL
  const response = await POST(
    new NextRequest('https://example.test/api/chat', {
      method: 'POST',
      headers: {
        origin: 'https://example.test',
        'content-type': 'application/json',
      },
      body: JSON.stringify({ question: 'hello' }),
    }),
  )
  assert.equal(response.status, 503)
  assert.equal(response.headers.get('cache-control'), 'no-store')
  assert.match(await response.text(), /not confirmed saved/)
})

test('failed database connections can recover without retaining a failed pool', async () => {
  process.env.DATABASE_URL = 'postgres://qa@127.0.0.1:1/unavailable'
  await assert.rejects(query('SELECT 1'))
  await assert.rejects(query('SELECT 1'))
  delete process.env.DATABASE_URL
  await assert.rejects(
    query('SELECT 1'),
    /Production database is not configured/,
  )
})
