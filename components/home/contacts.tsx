import { Building2, Headset, Mail, MapPin, MessageCircle } from 'lucide-react'
import { PhoneLink } from '@/components/phone-link'
import { contacts, site } from '@/lib/site-data'

export default function ContactsSection() {
  const { installations, packageSupport, corporateSupport } = contacts

  return (
    <section id="contacts" className="section scroll-mt-4 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="section-head max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Contacts</p>
          <h2 className="mt-4 font-serif text-3xl font-bold text-ink text-balance sm:text-4xl lg:text-5xl">
            Talk to Signature Connect
          </h2>
          <p className="mt-4 text-base leading-relaxed text-body sm:text-lg">
            New installations and enquiries, package support and corporate support.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3 lg:gap-8">
          <article className="flex flex-col rounded-2xl bg-ink p-6 text-white sm:p-8">
            <h3 className="font-serif text-2xl font-bold">{installations.title}</h3>
            <p className="mt-2 text-sm text-white/65">
              Message us on WhatsApp for new installations and enquiries.
            </p>

            <a
              href={installations.whatsapp.href}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-lilac px-4 font-serif text-base font-bold text-ink transition-colors hover:bg-lilac/90"
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              {installations.whatsapp.phone}
            </a>
            <p className="mt-2 text-center text-xs font-semibold uppercase tracking-wider text-lilac">
              {installations.whatsapp.label}
            </p>

            <div className="mt-6 flex flex-col gap-3 border-t border-white/15 pt-5">
              {installations.phones.map((phone) => (
                <PhoneLink
                  key={phone}
                  phone={phone}
                  className="font-serif text-lg font-semibold text-white hover:text-lilac"
                />
              ))}
              <a
                href={`mailto:${installations.email}`}
                className="inline-flex items-center gap-2 break-all text-sm text-white/80 underline-offset-4 hover:text-lilac hover:underline"
              >
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                {installations.email}
              </a>
            </div>
          </article>

          <article className="rounded-2xl border border-border bg-surface-alt p-6 sm:p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-ink">
              <Headset className="h-6 w-6 text-lilac" aria-hidden="true" />
            </div>
            <h3 className="mt-5 font-serif text-2xl font-bold text-ink">Package support</h3>
            <ul className="mt-5 flex flex-col">
              {packageSupport.map((item) => (
                <li
                  key={item.plan}
                  className="flex items-center justify-between gap-4 border-b border-border py-3 last:border-0"
                >
                  <span className="text-sm font-medium text-body">{item.plan}</span>
                  <PhoneLink
                    phone={item.phone}
                    className="font-serif text-base font-bold text-brand"
                  />
                </li>
              ))}
            </ul>
          </article>

          <article className="rounded-2xl border border-border bg-surface-alt p-6 sm:p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-ink">
              <Building2 className="h-6 w-6 text-lilac" aria-hidden="true" />
            </div>
            <h3 className="mt-5 font-serif text-2xl font-bold text-ink">Corporate support</h3>
            <ul className="mt-5 flex flex-col gap-3">
              {corporateSupport.map((phone) => (
                <li key={phone}>
                  <PhoneLink phone={phone} className="font-serif text-lg font-bold text-brand" />
                </li>
              ))}
            </ul>
            <div className="mt-6 flex items-start gap-2 border-t border-border pt-5 text-sm text-body">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
              <address className="not-italic leading-relaxed">
                {site.address.line1}
                <br />
                {site.address.line2}
                <br />
                {site.address.line3}
              </address>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
