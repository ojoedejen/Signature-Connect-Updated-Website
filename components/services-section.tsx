import Link from 'next/link'
import { ArrowRight, Cable, RadioTower, Satellite } from 'lucide-react'
import { cheapestPrice, fiberPlans, pointToPoint, starlink } from '@/lib/site-data'

export default function ServicesSection() {
  const fiberFrom = cheapestPrice(fiberPlans)
  const starlinkFrom = cheapestPrice(starlink.kits)

  const services = [
    {
      icon: Cable,
      title: 'Fiber Internet',
      description:
        'High-speed fiber connectivity for homes, offices and commercial establishments, with monthly packages and unlimited data.',
      price: `From NLe ${fiberFrom}/month`,
      route: '/plans#pricing',
    },
    {
      icon: Satellite,
      title: 'Starlink Internet',
      description:
        'Satellite connectivity that reaches sites across the country. Subscriptions include bank charges and support.',
      price: `Kits from NLe ${starlinkFrom}`,
      route: '/plans#starlink',
    },
    {
      icon: RadioTower,
      title: 'Point to Point (Microwave)',
      description:
        'Microwave links for offices and sites, with equipment and a monthly subscription priced the same as Fiber.',
      price: `Equipment NLe ${pointToPoint.equipmentPrice}`,
      route: '/plans#point-to-point',
    },
  ]

  return (
    <section className="section bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="section-head max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Services</p>
          <h2 className="mt-4 font-serif text-3xl font-bold text-ink text-balance sm:text-4xl lg:text-5xl">
            Three ways to connect
          </h2>
          <p className="mt-4 text-base leading-relaxed text-body sm:text-lg">
            High-speed internet for homes, offices and commercial establishments across Sierra Leone.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3 lg:gap-8">
          {services.map(({ icon: Icon, title, description, price, route }) => (
            <article
              key={title}
              className="flex flex-col rounded-2xl border border-border bg-surface-alt p-6 sm:p-8"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-ink">
                <Icon className="h-6 w-6 text-amber" aria-hidden="true" />
              </div>
              <h3 className="mt-6 font-serif text-2xl font-bold text-ink">{title}</h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-body sm:text-base">
                {description}
              </p>
              <p className="mt-6 font-serif text-base font-bold text-brand">{price}</p>
              <Link
                href={route}
                className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 font-serif text-sm font-bold text-brand hover:underline"
              >
                See prices
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
