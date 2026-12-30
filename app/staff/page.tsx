import { cookies } from 'next/headers'
import Link from 'next/link'
import { staffValid } from '@/lib/server/security'
import { query, type Chat } from '@/lib/server/db'
import { packages, type Exchange } from '@/lib/chat-data'
import { telHref } from '@/lib/site-data'

export const metadata = {
  title: 'Customer care | Signature Connect',
  robots: { index: false, follow: false },
}

async function Conversation({ id }: { id: string }) {
  const [chat] = await query<Chat>('SELECT * FROM chats WHERE id=$1', [id])
  if (!chat) return <p>Conversation unavailable.</p>
  const messages = await query<Exchange>(
    'SELECT question,answer FROM messages WHERE chat=$1 ORDER BY created',
    [id],
  )
  const alerts = await query(
    `SELECT recipient, state, error, attempts,
    (SELECT status FROM receipts WHERE message_id=d.message_id ORDER BY
      CASE status WHEN 'read' THEN 4 WHEN 'delivered' THEN 3 WHEN 'failed' THEN 2 ELSE 1 END DESC LIMIT 1) AS receipt
    FROM deliveries d WHERE chat=$1`,
    [id],
  )
  const phone = chat.phone.replace(/\D/g, '')
  const related = phone
    ? await query(
        `SELECT id,name,package FROM chats WHERE REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(phone,'+',''),' ',''),'-',''),'(',''),')','')=$1 AND id<>$2 ORDER BY last_at DESC LIMIT 20`,
        [phone, id],
      )
    : []
  const interests = await query(
    'SELECT package,kind,mentions,last_at FROM chat_interests WHERE chat=$1 ORDER BY last_at DESC',
    [id],
  )
  return (
    <div className="bg-card rounded-2xl p-5 space-y-4 break-words">
      <h2 className="text-2xl font-serif font-bold">
        {chat.name || 'Visitor'} · {chat.package}
      </h2>
      <p>
        <a className="text-brand underline" href={telHref(chat.phone)}>
          {chat.phone}
        </a>{' '}
        {chat.location}
      </p>
      <p>
        {chat.alert === 'human'
          ? 'Customer requested a person'
          : chat.alert === 'silence'
            ? 'Follow-up after inactivity'
            : 'No alert triggered'}
      </p>
      <p className="text-sm text-body">
        This is the full saved conversation, including messages added after the
        WhatsApp alert. Upgrade and booking enquiries are requests, not
        confirmed service changes.
      </p>
      {interests.map((i) => (
        <p key={i.package + i.kind} className="text-sm">
          <b>{i.kind}</b> · {i.package} · {i.mentions} mention(s)
        </p>
      ))}
      {!!related.length && (
        <div>
          <h3 className="font-semibold">
            Other conversations using this phone number
          </h3>
          <p className="text-sm text-body">
            A matching supplied number does not verify identity.
          </p>
          <ul>
            {related.map((c) => (
              <li key={c.id}>
                <Link
                  className="text-brand underline"
                  href={'/staff?chat=' + c.id}
                >
                  {c.name || 'Visitor'} · {c.package}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      {alerts.map((a) => (
        <p key={a.recipient} className="text-sm">
          WhatsApp{' '}
          {a.recipient && <a href={telHref(a.recipient)}>+{a.recipient}</a>} ·{' '}
          {a.receipt || a.state} · {a.attempts} attempt
          {Number(a.attempts) === 1 ? '' : 's'} {a.error}
        </p>
      ))}
      {messages.map((m, i) => (
        <div key={i} className="border-t pt-4 whitespace-pre-wrap">
          <p className="font-semibold">{m.question}</p>
          <p className="mt-2 text-body">{m.answer}</p>
        </div>
      ))}
    </div>
  )
}

export default async function Staff({
  searchParams,
}: {
  searchParams: Promise<{
    chat?: string
    plan?: string
    page?: string
    error?: string
  }>
}) {
  const params = await searchParams
  const id = typeof params.chat === 'string' ? params.chat : ''
  if (!(await staffValid((await cookies()).get('staff')?.value))) {
    return (
      <main className="min-h-screen grid place-items-center p-5">
        <form
          action="/api/staff"
          method="post"
          className="rounded-3xl p-7 max-w-md w-full bg-white space-y-5"
        >
          <p className="text-brand font-bold">Signature Connect</p>
          <h1 className="text-3xl font-serif font-bold">Staff sign in</h1>
          <input type="hidden" name="chat" value={id} />
          <label className="block">
            Username
            <input
              name="username"
              required
              autoComplete="username"
              className="field"
            />
          </label>
          <label className="block">
            Password
            <input
              type="password"
              name="password"
              required
              autoComplete="current-password"
              className="field"
            />
          </label>
          {params.error && (
            <p role="alert">
              {params.error === 'limit'
                ? 'Please try again in five minutes.'
                : 'Sign in failed.'}
            </p>
          )}
          <button className="action w-full">Sign in</button>
        </form>
      </main>
    )
  }
  const filter =
    params.plan && packages.includes(params.plan) ? params.plan : ''
  const page = Math.max(
    1,
    Math.min(1000000, parseInt(params.page || '1', 10) || 1),
  )
  const upgradeLeads = await query(
    `SELECT i.chat,i.package,i.mentions,i.last_at,c.name,c.phone FROM chat_interests i JOIN chats c ON c.id=i.chat WHERE i.kind='upgrade' ORDER BY i.last_at DESC LIMIT 100`,
  )
  const counts = await query(
    'SELECT package,COUNT(*) AS total FROM chats GROUP BY package',
  )
  const rows = await query<Chat>(
    `SELECT * FROM chats ${filter ? 'WHERE package=$1' : ''} ORDER BY last_at DESC LIMIT 31 OFFSET ${(page - 1) * 30}`,
    filter ? [filter] : [],
  )
  const href = '/staff?plan=' + encodeURIComponent(filter) + '&page='
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex justify-between items-center gap-4">
        <h1 className="text-3xl font-serif font-bold">Customer care</h1>
        <form method="post" action="/api/staff">
          <button name="action" value="logout" className="action">
            Sign out
          </button>
        </form>
      </div>
      <section
        aria-labelledby="upgrades-title"
        className="my-6 rounded-2xl bg-white p-5"
      >
        <h2 id="upgrades-title" className="text-xl font-bold">
          Upgrade interests
        </h2>
        <p className="text-sm text-body">
          Explicit interest only. These are enquiries, not completed upgrades.
          Contact details are supplied by visitors and are not
          identity-verified.
        </p>
        {!upgradeLeads.length ? (
          <p>No upgrade interests yet.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {upgradeLeads.map((i) => (
              <li key={i.chat + i.package}>
                <Link
                  className="text-brand underline"
                  href={'/staff?chat=' + i.chat}
                >
                  {i.name || 'Visitor'} · {i.package}
                </Link>{' '}
                · {i.mentions} mention(s){' '}
                {i.phone && <a href={telHref(i.phone)}>{i.phone}</a>}
              </li>
            ))}
          </ul>
        )}
      </section>
      <nav
        aria-label="Package counts"
        className="flex flex-wrap gap-3 my-8 text-sm"
      >
        {['', ...packages].map((name) => (
          <Link
            key={name}
            className={
              'rounded-lg p-3 ' +
              (filter === name ? 'bg-brand text-white' : 'bg-white')
            }
            href={'/staff?plan=' + encodeURIComponent(name)}
          >
            {name || 'All'} (
            {name
              ? counts.find((c) => c.package === name)?.total || 0
              : counts.reduce((n, c) => n + Number(c.total), 0)}
            )
          </Link>
        ))}
      </nav>
      <div className="grid gap-6 items-start md:grid-cols-[1fr_1.4fr]">
        <div
          className={
            'space-y-2 min-w-0 ' + (id ? 'order-last md:order-first' : '')
          }
        >
          {!rows.length && <p>No conversations yet.</p>}
          {rows.slice(0, 30).map((c) => (
            <Link
              key={c.id}
              href={href + page + '&chat=' + c.id}
              className={
                'block bg-white p-4 rounded-xl break-words ' +
                (id === c.id ? 'ring-2 ring-brand' : '')
              }
            >
              <b>{c.name || 'Visitor'}</b> · {c.package}
              <p className="text-sm mt-2 text-body">
                {new Date(Number(c.last_at)).toLocaleString('en-GB', {
                  timeZone: 'Africa/Freetown',
                })}
                {c.alert === 'human'
                  ? ' · Human requested'
                  : c.alert
                    ? ' · Follow-up'
                    : ''}
              </p>
            </Link>
          ))}
          <div className="flex gap-5 text-brand">
            {page > 1 && <Link href={href + (page - 1)}>Previous</Link>}
            {rows.length > 30 && <Link href={href + (page + 1)}>Next</Link>}
          </div>
        </div>
        {id && <Conversation id={id} />}
      </div>
    </main>
  )
}
