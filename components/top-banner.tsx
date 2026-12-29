import { Sparkles } from 'lucide-react'
import { contacts, site, telHref } from '@/lib/site-data'

export default function TopBanner() {
  const festive = site.season.festive

  return (
    <div className={festive ? 'bg-crimson text-white' : 'bg-brand text-white'}>
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-x-4 gap-y-1 px-3 py-2 text-center text-xs font-semibold sm:flex-row sm:text-sm">
        {festive && (
          <span className="inline-flex items-center gap-1.5 font-serif uppercase tracking-[0.14em]">
            <Sparkles className="h-3.5 w-3.5 text-lilac" aria-hidden="true" />
            {site.season.greeting}
          </span>
        )}
        {festive && <span className="hidden h-3 w-px bg-white/40 sm:block" aria-hidden="true" />}
        <span className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
          <a
            href={contacts.installations.whatsapp.href}
            target="_blank"
            rel="noopener noreferrer"
            className="underline-offset-4 hover:underline"
          >
            WhatsApp {contacts.installations.whatsapp.phone}
          </a>
          <span aria-hidden="true">&middot;</span>
          <a
            href={telHref(contacts.installations.phones[0])}
            className="underline-offset-4 hover:underline"
          >
            Call {contacts.installations.phones[0]}
          </a>
        </span>
      </div>
    </div>
  )
}
