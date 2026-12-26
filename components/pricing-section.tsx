import FiberPricing from '@/components/home/fiber-pricing'
import StarlinkOffers from '@/components/home/starlink-offers'
import PointToPoint from '@/components/home/point-to-point'

// Common pricing block for the /plans page. The homepage renders the same
// three sections in its own order.
export default function PricingSection() {
  return (
    <>
      <FiberPricing />
      <StarlinkOffers />
      <PointToPoint />
    </>
  )
}
