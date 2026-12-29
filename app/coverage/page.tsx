import ServicePage from '@/components/service-page'
import CoverageRequest from './request'

export default function CoveragePage() {
  return (
    <ServicePage
      title="Check coverage"
      intro="Ask our team about Fiber, Starlink or Point to Point at your location."
    >
      <CoverageRequest />
    </ServicePage>
  )
}
