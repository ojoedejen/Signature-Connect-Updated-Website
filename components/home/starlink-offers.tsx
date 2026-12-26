import { MessageCircle, Satellite } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { contacts, starlink } from '@/lib/site-data'

export default function StarlinkOffers() {
  return (
    <section id="starlink" className="section scroll-mt-4 bg-ink text-white">
      {/* TODO (TBC): Starlink billing period, installation fee and whether the
          installation fee applies to the Mini kit are not confirmed. Starlink
          speeds are intentionally omitted until the plan names are confirmed. */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:gap-14">
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-ink-soft ring-1 ring-white/15">
              <Satellite className="h-6 w-6 text-amber" aria-hidden="true" />
            </div>
            <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-amber">Starlink</p>
            <h2 className="mt-3 font-serif text-3xl font-bold text-balance sm:text-4xl lg:text-5xl">
              Satellite internet, kits and subscriptions
            </h2>
            <p className="mt-4 text-base leading-relaxed text-white/75 sm:text-lg">
              {starlink.note}
            </p>
            <Button
              asChild
              className="mt-8 min-h-[48px] rounded-xl bg-amber px-6 font-serif text-base font-bold text-ink hover:bg-amber/90"
            >
              <a
                href={contacts.installations.whatsapp.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Ask about Starlink
              </a>
            </Button>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-ink-soft p-6 sm:p-7">
              <h3 className="font-serif text-xl font-bold">Subscriptions</h3>
              <ul className="mt-5 flex flex-col gap-4">
                {starlink.subscriptions.map((subscription, index) => (
                  <li
                    key={`${subscription.price}-${index}`}
                    className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-4 last:border-0 last:pb-0"
                  >
                    <span className="text-sm text-white/75">{subscription.name}</span>
                    <span className="font-serif text-2xl font-bold text-amber">
                      NLe {subscription.price}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-xs text-white/55">
                Prices shown per subscription. Bank charges and support included.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-ink-soft p-6 sm:p-7">
              <h3 className="font-serif text-xl font-bold">Starlink kits</h3>
              <ul className="mt-5 flex flex-col gap-4">
                {starlink.kits.map((kit) => (
                  <li
                    key={kit.name}
                    className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-4 last:border-0 last:pb-0"
                  >
                    <span className="text-sm text-white/75">
                      {kit.name}
                      {kit.note && (
                        <span className="block text-xs text-white/50">{kit.note}</span>
                      )}
                    </span>
                    <span className="whitespace-nowrap font-serif text-2xl font-bold text-amber">
                      NLe {kit.price}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
