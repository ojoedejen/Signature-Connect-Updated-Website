'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { MessagesSquare, Send, X } from 'lucide-react'
import { actions, packages, type Exchange } from '@/lib/chat-data'
import { contacts, payment, telHref } from '@/lib/site-data'

function Reply({ text }: { text: string }) {
  return (
    <p className="chat-answer">
      {text
        .split(/(\+232 \d{2} \d{6}|\*715\*901#|[\w.-]+@[\w.-]+\.com)/)
        .map((part, i) => {
          if (i % 2 === 0) return part
          const wa = contacts.installations.whatsapp
          const href =
            part === wa.phone
              ? wa.href
              : part === payment.ussd
                ? payment.ussdHref
                : part.includes('@')
                  ? 'mailto:' + part
                  : telHref(part)
          return (
            <a
              key={i}
              className="text-brand font-semibold underline"
              href={href}
            >
              {part}
            </a>
          )
        })}
    </p>
  )
}

export default function Chat() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [text, setText] = useState('')
  const [messages, setMessages] = useState<Exchange[]>([])
  const [step, setStep] = useState('')
  const [status, setStatus] = useState('')
  const [testMode, setTestMode] = useState(false)
  const [ai, setAi] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const log = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const node = dialog.current
    node?.showModal()
    const controller = new AbortController()
    fetch('/api/chat', { signal: controller.signal, cache: 'no-store' })
      .then(async (r) => {
        if (!r.ok) throw Error()
        const data = await r.json()
        if (controller.signal.aborted) return
        setMessages(data.messages || [])
        setStep(data.step || '')
        setStatus(data.status || '')
        setTestMode(!!data.testMode)
        setAi(data.ai)
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setError('Could not load the conversation. Please try again.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false)
      })
    return () => {
      controller.abort()
      node?.close()
    }
  }, [open])
  useEffect(() => {
    if (log.current) {
      const latest = log.current.lastElementChild
      log.current.scrollTop = latest
        ? log.current.scrollHeight - latest.clientHeight - 32
        : 0
    }
  }, [messages, step])

  if (pathname.startsWith('/staff')) return null
  function close() {
    const node = dialog.current
    if (!node) return
    node.classList.add('leaving')
    setTimeout(
      () => {
        node.classList.remove('leaving')
        setOpen(false)
        trigger.current?.focus()
      },
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 150,
    )
  }
  async function send(question: string) {
    if (busy || !question.trim()) return
    setBusy(true)
    setError('')
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      })
      if (!res.ok) {
        setError(
          res.status === 429
            ? 'Please wait a minute and try again.'
            : res.status === 400
              ? 'Check your phone number and details.'
              : 'Unable to save. Please try again.',
        )
        return
      }
      const data = await res.json()
      setMessages((old) => [
        ...old,
        { question: data.question, answer: data.answer },
      ])
      setText('')
      setStep(data.step || '')
      setStatus(data.status || '')
    } catch {
      setError('Connection interrupted. Reopen chat to check your message.')
    } finally {
      setBusy(false)
    }
  }

  async function reset() {
    setBusy(true)
    try {
      const r = await fetch('/api/chat', { method: 'DELETE' })
      if (!r.ok) throw Error()
      setMessages([])
      setStep('')
      setStatus('')
      setText('')
      setError('')
    } catch {
      setError('Could not start a new chat.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button
        ref={trigger}
        className="chat-launch"
        aria-label="Open chat"
        aria-haspopup="dialog"
        onClick={() => {
          setBusy(true)
          setError('')
          setOpen(true)
        }}
      >
        <MessagesSquare size={25} />
      </button>
      <dialog
        className="chat-dialog"
        aria-labelledby="chat-title"
        ref={dialog}
        onCancel={(e) => {
          e.preventDefault()
          close()
        }}
        onClick={(e) => {
          if (e.target === dialog.current) close()
        }}
      >
        <div className="flex flex-col max-h-[min(44rem,92dvh)]">
          <div className="bg-ink text-white px-4 py-3 flex items-center gap-3">
            <MessagesSquare className="text-lilac" />
            <h2
              id="chat-title"
              className="font-serif font-semibold text-xl flex-1"
            >
              Signature Connect
            </h2>
            <button className="p-2" aria-label="Close chat" onClick={close}>
              <X />
            </button>
          </div>
          <p className="text-xs text-body px-4 py-3 border-b">
            This chat is saved and shared with customer care.
            {testMode && ' Local test mode sends a hello_world greeting only.'}
            {ai
              ? ' An AI model helps match typed questions to our service information.'
              : ''}
          </p>
          <>
            <div
              className="chat-log"
              role="log"
              ref={log}
              aria-label="Conversation"
            >
              <p className="chat-answer">
                Hi! Welcome to Signature Connect. I can help with packages,
                prices, payments and getting in touch with customer care. What
                would you like to know?
              </p>
              {messages.map((m, i) => (
                <div key={i}>
                  <p className="ml-auto w-fit max-w-[90%] rounded-2xl bg-brand text-white px-4 py-3 mb-3">
                    {m.question}
                  </p>
                  <Reply text={m.answer} />
                </div>
              ))}
            </div>
            <div className="p-3 border-t space-y-3 overflow-y-auto">
              {status && (
                <p role="status" className="text-xs text-body">
                  {status}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                {(step === 'package'
                  ? packages
                  : step === 'confirm'
                    ? [
                        'Confirm request',
                        'Change name',
                        'Change phone',
                        'Change location',
                        'Change package',
                        'Cancel',
                      ]
                    : step
                      ? ['Cancel']
                      : actions
                ).map((action) => (
                  <button
                    className="chat-choice"
                    disabled={busy}
                    key={action}
                    onClick={() => void send(action)}
                  >
                    {action}
                  </button>
                ))}
              </div>
              <form
                className="flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault()
                  void send(text)
                }}
              >
                <input
                  aria-label="Message"
                  className="field min-w-0"
                  placeholder="Ask a question"
                  required
                  maxLength={500}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
                <button
                  className="action"
                  aria-label="Send message"
                  disabled={busy}
                >
                  <Send size={19} />
                </button>
              </form>
              <div className="flex justify-between gap-2 text-brand text-sm font-semibold">
                {!!messages.length && (
                  <button disabled={busy} onClick={reset}>
                    New chat
                  </button>
                )}
              </div>
            </div>
          </>
          {error && (
            <p role="alert" className="p-3 text-sm font-bold text-ink">
              {error}
            </p>
          )}
        </div>
      </dialog>
    </>
  )
}
