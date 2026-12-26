import Link from 'next/link'
import { Check, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PhoneLink } from '@/components/phone-link'
import { businessPlans, contacts, fiberPlans, type FiberPlan } from '@/lib/site-data'
import { cn } from '@/lib/utils'

function PlanCard({ plan }: { plan: FiberPlan }) {
  const popular = Boolean(plan.popular)

  return (
    <article
      className={cn(
        'relative flex flex-col rounded-2xl border p-6 sm:p-7',
        popular
          ? 'border-ink bg-ink text-white'
          : 'border-border bg-card text-ink',
      )}
    >
      <div>
        <span
          className={cn(
            'inline-flex rounded-full px-3 py-1 font-serif text-xs font-bold uppercase tracking-wider',
            popular ? 'bg-amber text-ink' : 'bg-secondary text-ink',
          )}
        >
          {plan.badge}
        </span>
      </div>

      <h3 className="mt-5 font-serif text-2xl font-bold">{plan.name}</h3>
      <p
        className={cn(
          'mt-1.5 inline-flex items-center gap-1.5 text-sm font-medium',
          popular ? 'text-white/75' : 'text-muted-foreground',
        )}
      >
        <Zap className={cn('h-4 w-4', popular ? 'text-amber' : 'text-brand')} aria-hidden="true" />
        {plan.speed}
      </p>

      <p className="mt-5 flex items-baseline gap-1.5">
        <span className={cn('text-sm font-semibold', popular ? 'text-amber' : 'text-ink')}>NLe</span>
        <span
          className={cn(
            'font-serif text-4xl font-bold sm:text-5xl',
            popular ? 'text-white' : 'text-brand',
          )}
        >
          {plan.price}
        </span>
        <span className={cn('text-sm', popular ? 'text-white/70' : 'text-muted-foreground')}>
          /month
        </span>
      </p>

      <ul className="mt-6 flex flex-1 flex-col gap-2.5">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5 text-sm leading-snug">
            <Check
              className={cn('mt-0.5 h-4 w-4 shrink-0', popular ? 'text-amber' : 'text-brand')}
              aria-hidden="true"
            />
            <span className={popular ? 'text-white/80' : 'text-body'}>{feature}</span>
          </li>
        ))}
      </ul>

      {plan.support && (
        <div
          className={cn(
            'mt-6 border-t pt-4',
            popular ? 'border-white/15' : 'border-border',
          )}
        >
          <p
            className={cn(
              'text-xs font-semibold uppercase tracking-wider',
              popular ? 'text-white/60' : 'text-muted-foreground',
            )}
          >
            Package support
          </p>
          <PhoneLink
            phone={plan.support}
            className={cn(
              'mt-1 font-serif text-base font-bold',
              popular ? 'text-amber' : 'text-brand',
            )}
          />
        </div>
      )}

      <Button
        asChild
        className={cn(
          'mt-6 min-h-[44px] w-full rounded-xl font-serif text-base font-bold',
          popular
            ? 'bg-amber text-ink hover:bg-amber/90'
            : 'bg-brand text-white hover:bg-brand-hover',
        )}
      >
        <Link
          href={`/payment?plan=${encodeURIComponent(plan.name)}&price=${encodeURIComponent(plan.price)}&speed=${encodeURIComponent(plan.speed)}`}
        >
          Get started
        </Link>
      </Button>
    </article>
  )
}

export default function FiberPricing() {
  return (
    <section id="pricing" className="section scroll-mt-4 bg-surface-alt">
      {/* TODO (TBC): installation fee is not confirmed — do not add a price or
          an installation charge to these cards until WEBSITE_UPDATE.md is updated. */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="section-head max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Fiber packages</p>
          <h2 className="mt-4 font-serif text-3xl font-bold text-ink text-balance sm:text-4xl lg:text-5xl">
            Fiber for your home and business
          </h2>
          <p className="mt-4 text-base leading-relaxed text-body sm:text-lg">
            Monthly fiber packages with unlimited data. Each home package has its own support line.
          </p>
        </div>

        <h3 className="font-serif text-2xl font-bold text-ink">Home packages</h3>
        <div className="mt-6 grid gap-6 md:grid-cols-3 lg:gap-8">
          {fiberPlans.map((plan) => (
            <PlanCard key={plan.name} plan={plan} />
          ))}
        </div>

        <div className="mt-16 border-t border-border pt-12">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
            <h3 className="font-serif text-2xl font-bold text-ink">Business packages</h3>
            <p className="text-sm text-muted-foreground">
              For dedicated packages, request a quote.
            </p>
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-3 lg:gap-8">
            {businessPlans.map((plan) => (
              <PlanCard key={plan.name} plan={plan} />
            ))}
          </div>

          <div className="mt-8 flex flex-col items-center gap-x-6 gap-y-2 rounded-2xl border border-border bg-card p-5 text-center sm:flex-row sm:justify-center">
            <span className="font-serif text-sm font-bold text-ink">Corporate support</span>
            <span className="flex flex-wrap justify-center gap-x-6 gap-y-2">
              {contacts.corporateSupport.map((phone) => (
                <PhoneLink key={phone} phone={phone} className="text-sm font-semibold text-brand" />
              ))}
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
