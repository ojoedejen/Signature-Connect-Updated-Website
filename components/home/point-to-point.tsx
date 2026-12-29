import { ArrowRight, RadioTower } from 'lucide-react'
import { pointToPoint } from '@/lib/site-data'

export default function PointToPoint() {
  return (
    <section id="point-to-point" className="section scroll-mt-4 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 rounded-3xl border border-border bg-surface-alt p-6 sm:p-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12">
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-ink">
              <RadioTower className="h-6 w-6 text-lilac" aria-hidden="true" />
            </div>
            <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-brand">
              Point to Point &middot; {pointToPoint.technology}
            </p>
            <h2 className="mt-3 font-serif text-3xl font-bold text-ink text-balance sm:text-4xl">
              Microwave links for offices and sites
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-body sm:text-lg">
              A Point to Point microwave link connects your office or site quickly, without waiting
              for fiber to be trenched. Equipment is supplied, and the monthly subscription is
              priced the same as Fiber.
            </p>
          </div>

          <div className="rounded-2xl bg-ink p-6 text-white sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/70">
              Equipment
            </p>
            <p className="mt-1 font-serif text-3xl font-bold text-lilac sm:text-5xl">
              NLe {pointToPoint.equipmentPrice}
            </p>
            <div className="mt-5 border-t border-white/15 pt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-white/70">
                Subscription
              </p>
              <p className="mt-1 font-serif text-xl font-bold">{pointToPoint.subscription}</p>
            </div>
            <a
              href="#pricing"
              className="mt-6 inline-flex min-h-[44px] items-center gap-1.5 font-serif text-sm font-bold text-lilac hover:underline"
            >
              See Fiber packages
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
