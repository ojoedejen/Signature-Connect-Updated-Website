import Link from 'next/link'
import ServicePage from '@/components/service-page'

export default function NetworkStatusPage() {
  return (
    <ServicePage
      title="Network status"
      intro="Live network information is currently unavailable on this page."
    >
      <h2 className="font-serif text-2xl font-bold">Having trouble connecting?</h2>
      <p>
        Contact your package support team to check for an outage or report a problem at your location.
      </p>
      <Link className="inline-block text-brand font-semibold underline" href="/support">
        Find your support number
      </Link>
    </ServicePage>
  )
}
