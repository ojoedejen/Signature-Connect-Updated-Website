import Link from 'next/link'
import ServicePage from '@/components/service-page'
import { businessPlans, fiberPlans, payment, site } from '@/lib/site-data'

export default async function PaymentPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string }>
}) {
  const { plan } = await searchParams
  const selected = [...fiberPlans, ...businessPlans].find((item) => item.name === plan)
  return (
    <ServicePage title="Pay for your service" intro={payment.providers}>
      {selected && (
        <div className="border-b pb-5">
          <h2 className="font-serif text-2xl font-bold">
            {selected.name} · {selected.speed}
          </h2>
          <p className="mt-2">NLe {selected.price} per month</p>
        </div>
      )}
      <div>
        <p className="text-body">Dial to pay with {payment.providers}</p>
        <a
          className="block w-fit py-3 text-brand font-serif text-4xl sm:text-5xl font-bold underline-offset-8 hover:underline"
          href={payment.ussdHref}
        >
          {payment.ussd}
        </a>
        <p className="text-sm text-body">
          Tap the code to open your phone dialler. Follow the instructions on your phone to complete
          payment.
        </p>
      </div>
      <address className="not-italic border-t pt-5">{Object.values(site.address).join(', ')}</address>
      <Link className="text-brand font-semibold underline" href="/plans#pricing">
        Compare packages
      </Link>
    </ServicePage>
  )
}
