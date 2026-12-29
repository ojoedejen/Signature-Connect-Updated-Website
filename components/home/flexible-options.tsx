import { CirclePause, Gift, MapPin, Wallet } from 'lucide-react'
import { flexibleOptions, payment, site } from '@/lib/site-data'

const optionIcons = [Gift, Wallet, CirclePause]

export default function FlexibleOptions() {
  return (
    <section id="flexible-options" className="section scroll-mt-4 bg-surface-alt">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="section-head max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
            Flexible options
          </p>
          <h2 className="mt-4 font-serif text-3xl font-bold text-ink text-balance sm:text-4xl lg:text-5xl">
            Pay your way, pause when you need
          </h2>
        </div>

        <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
          <div className="flex flex-col gap-6">
            {flexibleOptions.map((option, index) => {
              const Icon = optionIcons[index] ?? Wallet
              return (
                <article
                  key={option.title}
                  className="flex flex-1 items-start gap-4 rounded-2xl border border-border bg-card p-6 sm:gap-5 sm:p-7"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-ink">
                    <Icon className="h-6 w-6 text-lilac" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl font-bold text-ink sm:text-2xl">
                      {option.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-body sm:text-base">
                      {option.description}
                    </p>
                  </div>
                </article>
              )
            })}
          </div>

          <div className="rounded-2xl bg-ink p-6 text-white sm:p-8">
            <h3 className="font-serif text-2xl font-bold">Pay and find us</h3>
            <p className="mt-2 text-sm text-white/70">
              Dial to pay with {payment.providers}.
            </p>
            <a
              href={payment.ussdHref}
              className="mt-3 inline-flex min-h-[48px] items-center font-serif text-4xl font-bold tracking-wide text-lilac hover:underline sm:text-5xl"
            >
              {payment.ussd}
            </a>

            <div className="mt-8 border-t border-white/20 pt-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-white/70">
                  Head office
                </p>
                <address className="mt-2 flex items-start gap-2 not-italic text-sm leading-relaxed text-white/80">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-lilac" aria-hidden="true" />
                  <span>
                    {site.address.line1}
                    <br />
                    {site.address.line2}
                    <br />
                    {site.address.line3}
                  </span>
                </address>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=92+Regent+Road%2C+Hill+Station%2C+Freetown%2C+Sierra+Leone"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex min-h-[44px] items-center text-sm font-semibold text-lilac underline-offset-4 hover:underline"
                >
                  Open in Google Maps
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
