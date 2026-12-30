import { plans, packages, answers } from '../chat-data'
import { type Query } from './db'
export type Intent = 'general' | 'enquiry' | 'support' | 'upgrade' | 'booking'
export function intentOf(text: string): Intent {
  if (
    /\b(upgrad\w*|faster (plan|package|internet)|higher (speed|plan))\b/i.test(
      text,
    )
  )
    return 'upgrade'
  if (
    /\b(book|booking|schedule|appointment|sign me up|install (it|at|my)|get connected)\b/i.test(
      text,
    )
  )
    return 'booking'
  if (
    /\b(not working|no internet|offline|keeps? disconnecting|slow|issue|problem|outage|complaint|report a fault|assistance)\b/i.test(
      text,
    )
  )
    return 'support'
  if (
    /\b(interested|enquir\w*|inquir\w*|want to (join|buy|subscribe)|need (fiber|internet|starlink))\b/i.test(
      text,
    )
  )
    return 'enquiry'
  return 'general'
}
export function mentionedPackages(text: string) {
  const found: string[] = []
  let rest = text.toLowerCase()
  for (const name of packages
    .filter((p) => p !== 'Unsure')
    .sort((a, b) => b.length - a.length)) {
    const escaped = name
      .toLowerCase()
      .replace(/^nex /, '')
      .replace(/[.*+?^$()|[\]\\{}]/g, '\\$&')
    const pattern = new RegExp('\\b(?:nex\\s+)?' + escaped + '\\b', 'i')
    if (pattern.test(rest)) {
      found.push(name)
      rest = rest.replace(pattern, '')
    }
  }
  return found
}
export function localReply(question: string, previous: string) {
  const intent = intentOf(question)
  const names = mentionedPackages(question)
  const context = names.length ? names : mentionedPackages(previous)
  if (intent === 'support')
    return 'I’m sorry you’re having trouble. I can help record the issue for customer care. Choose Report an issue to share what happened and your contact details. I can’t check your live connection or confirm an outage.'
  if (intent === 'booking')
    return 'I can help request an installation or appointment. Choose Request a booking to share your details. Customer care must confirm availability, installation fees and a time; this chat does not reserve a slot.'
  if (intent === 'upgrade') {
    const options = context.length ? context : plans.map((p) => p.name)
    return (
      'Let’s look at your upgrade options.\n\n' +
      options.map((p) => answers[p]).join('\n\n') +
      '\n\nWhich package do you use now, and which are you considering? Choose Send enquiry when you want customer care to follow up. An upgrade is only a request until the team confirms it.'
    )
  }
  if (
    /\b(compare|difference|versus|vs)\b/i.test(question) &&
    context.length > 1
  )
    return (
      'Here’s a comparison of the confirmed packages.\n\n' +
      context.map((p) => answers[p]).join('\n\n')
    )
  return null
}
export function requestSummary(question: string, last: string, human: boolean) {
  if (!human) {
    if (/^(thanks|thank you|okay|ok|yes|hello|hi|hey)[!. ]*$/i.test(question))
      return last
    return question
  }
  if (/^(report an issue|request a booking)$/i.test(question)) {
    return intentOf(last) === intentOf(question) ? last : question
  }
  if (
    /^(send enquiry|talk to customer care|i need customer care|talk to a person)$/i.test(
      question,
    )
  )
    return last || 'Please contact me about internet service.'
  return question
}

export async function recordInterest(
  q: Query,
  chat: string,
  text: string,
  previous: string,
) {
  let kind = intentOf(text)
  if (
    kind === 'general' &&
    intentOf(previous) === 'upgrade' &&
    mentionedPackages(text).length
  )
    kind = 'upgrade'
  if (kind === 'general') return
  const named = mentionedPackages(text)
  const target =
    kind === 'upgrade' && /\bfrom\b/i.test(text)
      ? text.match(/\bfrom\b.+?\bto\s+(.+)/i)?.[1] || ''
      : undefined
  const names =
    target !== undefined
      ? mentionedPackages(target)
      : named.length
        ? named
        : mentionedPackages(previous)
  for (const plan of names.length ? names : ['Unsure']) {
    await q(
      'INSERT INTO chat_interests(chat,package,kind,mentions,last_at) VALUES($1,$2,$3,1,$4) ON CONFLICT(chat,package,kind) DO UPDATE SET mentions=chat_interests.mentions+1,last_at=excluded.last_at',
      [chat, plan, kind, Date.now()],
    )
  }
}
