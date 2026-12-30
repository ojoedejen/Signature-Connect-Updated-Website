import { packages } from '../chat-data'
import { type Query, type Chat } from './db'
export type Intake = { step: string; confirmed: number; picked: number }
export const prompts: Record<string, string> = {
  name: 'I can help you reach customer care. What name should the team use?',
  phone: 'Thanks. What phone number can customer care reach you on?',
  location:
    'Got it. Where do you need service? A town or neighbourhood is enough.',
  request: 'What would you like customer care to help with?',
  package: 'Which package are you interested in? You can choose Unsure.',
}
export function next(chat: Chat, picked: number) {
  return !chat.name
    ? 'name'
    : !chat.phone
      ? 'phone'
      : !chat.location
        ? 'location'
        : !picked
          ? 'package'
          : 'confirm'
}
export function summary(chat: Chat) {
  return [
    'Please confirm your request before I notify customer care.',
    'Name — ' + chat.name,
    'Phone — ' + chat.phone,
    'Location — ' + chat.location,
    'Package — ' + chat.package,
    'Request — ' + chat.request,
    'The team will receive a short alert and a secure link to this full conversation. Booking and upgrade requests require staff confirmation.',
    'Choose Confirm request to continue, or choose a detail to change.',
  ].join('\n')
}
export function resolvePackage(text: string) {
  const q = text
    .trim()
    .toLowerCase()
    .replace(/^nex\s+/, '')
  return (
    packages.find((p) => p.toLowerCase().replace(/^nex\s+/, '') === q) ||
    (/not sure|don.t know|undecided/.test(q) ? 'Unsure' : undefined)
  )
}
export async function intake(
  q: Query,
  chat: Chat,
  question: string,
  human: boolean,
) {
  let [flow] = await q<Intake>(
    'SELECT step,confirmed,picked FROM chat_intake WHERE chat=$1',
    [chat.id],
  )
  if (!flow) {
    flow = { step: '', confirmed: 0, picked: chat.phone ? 1 : 0 }
    await q(
      'INSERT INTO chat_intake(chat,step,confirmed,picked) VALUES($1,$2,$3,$4)',
      [chat.id, '', 0, flow.picked],
    )
  }
  if (chat.alert) return { reply: null, step: '', send: false }
  let step = flow.step,
    reply: string | null = null,
    send = false
  if (/^cancel$/i.test(question)) {
    step = ''
    reply =
      'No problem. I have not sent a request. Your details are saved in this chat if you want to continue later.'
  } else if (step === 'confirm') {
    if (/^(confirm request|yes|confirm|send it)$/i.test(question)) {
      await q('UPDATE chat_intake SET confirmed=1 WHERE chat=$1', [chat.id])
      step = ''
      send = true
      reply = ''
    } else if (
      /^change (name|phone|location|package|request)$/i.test(question)
    ) {
      step = question.split(' ')[1].toLowerCase()
      reply = 'What should I change your ' + step + ' to?'
    } else {
      reply = summary(chat)
    }
  } else if (step && prompts[step] && !human) {
    const value = question
      .replace(/^(my name is|i am|i'm|my number is|i live in|i am in)\s+/i, '')
      .trim()
    const valid =
      step === 'phone'
        ? /^\+?[\d ()-]{7,24}$/.test(value) &&
          /^\d{7,15}$/.test(value.replace(/\D/g, ''))
        : step === 'package'
          ? !!resolvePackage(value)
          : value.length > 0 &&
            value.length <=
              (step === 'name' ? 80 : step === 'request' ? 500 : 160)
    if (!valid)
      reply =
        step === 'phone'
          ? 'That number doesn’t look complete. Please include your country code and phone number.'
          : step === 'package'
            ? 'Please choose a listed package, or Unsure.'
            : 'Please use a shorter ' + step + '.'
    else {
      const stored = step === 'package' ? resolvePackage(value)! : value
      await q('UPDATE chats SET ' + step + '=$1 WHERE id=$2', [stored, chat.id])
      Object.assign(chat, { [step]: stored })
      if (step === 'package') flow.picked = 1
      step = next(chat, flow.picked)
      reply = step === 'confirm' ? summary(chat) : prompts[step]
    }
  } else if (human) {
    step = next(chat, flow.picked)
    reply = step === 'confirm' ? summary(chat) : prompts[step]
  }
  await q('UPDATE chat_intake SET step=$1,picked=$2 WHERE chat=$3', [
    step,
    flow.picked,
    chat.id,
  ])
  return { reply, step, send }
}
