import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { Pool } from 'pg'

type Value = string | number | null
export type Query = <T = Record<string, string>>(
  sql: string,
  values?: Value[],
) => Promise<T[]>

const schema = [
  `CREATE TABLE IF NOT EXISTS chats (
    id TEXT PRIMARY KEY, owner TEXT UNIQUE NOT NULL, name TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL DEFAULT '', location TEXT NOT NULL DEFAULT '',
    package TEXT NOT NULL DEFAULT 'Unsure', last_at BIGINT NOT NULL,
    request TEXT NOT NULL DEFAULT '', alert TEXT, alerted_at BIGINT
  )`,
  'CREATE TABLE IF NOT EXISTS chat_intake (chat TEXT PRIMARY KEY REFERENCES chats(id), step TEXT NOT NULL, confirmed INTEGER NOT NULL DEFAULT 0, picked INTEGER NOT NULL DEFAULT 0)',
  'CREATE TABLE IF NOT EXISTS chat_interests (chat TEXT NOT NULL REFERENCES chats(id), package TEXT NOT NULL, kind TEXT NOT NULL, mentions INTEGER NOT NULL DEFAULT 1, last_at BIGINT NOT NULL, PRIMARY KEY(chat,package,kind))',
  'CREATE TABLE IF NOT EXISTS chat_locks (owner TEXT PRIMARY KEY, token TEXT NOT NULL, expires BIGINT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS chat_requests (owner TEXT NOT NULL, request_id TEXT NOT NULL, response TEXT NOT NULL, created BIGINT NOT NULL, PRIMARY KEY(owner,request_id))',
  `CREATE INDEX IF NOT EXISTS pending_chat ON chats(last_at) WHERE alert IS NULL AND phone <> ''`,
  `CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY, chat TEXT NOT NULL REFERENCES chats(id), created BIGINT NOT NULL,
    question TEXT NOT NULL, answer TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS transcript ON messages(chat,created)`,
  `CREATE TABLE IF NOT EXISTS deliveries (
    chat TEXT NOT NULL REFERENCES chats(id), recipient TEXT NOT NULL, state TEXT NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0, retry_at BIGINT NOT NULL DEFAULT 0,
    message_id TEXT UNIQUE, error TEXT, PRIMARY KEY(chat,recipient)
  )`,
  `CREATE TABLE IF NOT EXISTS receipts (
    message_id TEXT NOT NULL, status TEXT NOT NULL, received BIGINT NOT NULL,
    PRIMARY KEY(message_id,status)
  )`,
  `CREATE TABLE IF NOT EXISTS staff_sessions (token TEXT PRIMARY KEY, expires BIGINT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS rate_limits (bucket TEXT PRIMARY KEY, total INTEGER NOT NULL, expires BIGINT NOT NULL)`,
]

// Share connections across Next route modules and development reloads.
type Store = {
  pool?: Pool
  sqlite?: DatabaseSync
  ready?: Promise<void>
  tail: Promise<void>
}
const root = globalThis as typeof globalThis & { signatureDB?: Store }
const db = (root.signatureDB ??= { tail: Promise.resolve() } as Store)

function localQuery(conn: DatabaseSync): Query {
  return async <T>(sql: string, values: Value[] = []) => {
    const stmt = conn.prepare(sql.replace(/\$\d+/g, '?'))
    return stmt.all(...values) as T[]
  }
}

async function setup() {
  if (process.env.DATABASE_URL) {
    db.pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 5,
      connectionTimeoutMillis: 5000,
      statement_timeout: 8000,
      idle_in_transaction_session_timeout: 10000,
    })
    db.pool.on('error', () => console.error('Database connection interrupted'))
    const client = await db.pool.connect()
    try {
      await client.query('BEGIN')
      await client.query('SELECT pg_advisory_xact_lock(7429841)')
      for (const sql of schema) await client.query(sql)
      await client.query('COMMIT')
    } catch (error) {
      await client.query('ROLLBACK')
      throw error
    } finally {
      client.release()
    }
  } else {
    if (process.env.VERCEL === '1')
      throw Error('Production database is not configured')
    const path = process.env.SQLITE_PATH || '.data/signature.sqlite'
    mkdirSync(dirname(path), { recursive: true })
    db.sqlite = new DatabaseSync(path)
    db.sqlite.exec(
      'PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;',
    )
    for (const sql of schema) db.sqlite.exec(sql)
  }
}

export async function transaction<T>(
  work: (query: Query) => Promise<T>,
): Promise<T> {
  await (db.ready ??= setup().catch(async (error) => {
    const failed = db.pool
    db.pool = undefined
    if (failed) await failed.end().catch(() => {})
    db.ready = undefined
    throw error
  }))
  if (db.pool) {
    const client = await db.pool.connect()
    try {
      await client.query('BEGIN')
      const result = await work(
        async (sql, values) => (await client.query(sql, values)).rows,
      )
      await client.query('COMMIT')
      return result
    } catch (err) {
      await client.query('ROLLBACK')
      throw err
    } finally {
      client.release()
    }
  }
  // Keep each async transaction exclusive on the one local SQLite connection.
  const result = db.tail.then(async () => {
    const conn = db.sqlite!
    conn.exec('BEGIN IMMEDIATE')
    try {
      const value = await work(localQuery(conn))
      conn.exec('COMMIT')
      return value
    } catch (err) {
      conn.exec('ROLLBACK')
      throw err
    }
  })
  db.tail = result.then(
    () => {},
    () => {},
  )
  return result
}

export const query: Query = (sql, values) => transaction((q) => q(sql, values))

export type Chat = {
  id: string
  name: string
  phone: string
  location: string
  package: string
  last_at: number
  request: string
  alert: string | null
}
