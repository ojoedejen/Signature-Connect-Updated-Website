import TopBanner from '@/components/top-banner'
import Header from '@/components/header'
import Hero from '@/components/home/hero'
import TrustIndicators from '@/components/trust-indicators'
import ServicesOverview from '@/components/home/services-overview'
import FiberPricing from '@/components/home/fiber-pricing'
import StarlinkOffers from '@/components/home/starlink-offers'
import PointToPoint from '@/components/home/point-to-point'
import FlexibleOptions from '@/components/home/flexible-options'
import CorporateBackup from '@/components/home/corporate-backup'
import ContactsSection from '@/components/home/contacts'
import FaqSection from '@/components/faq-section'
import Footer from '@/components/footer'
import { site } from '@/lib/site-data'

export default function Home() {
  return (
    <div className={site.season.festive ? 'festive min-h-screen' : 'min-h-screen'}>
      <TopBanner />
      <Header />
      <main>
        <Hero />
        <TrustIndicators />
        <ServicesOverview />
        <FiberPricing />
        <StarlinkOffers />
        <PointToPoint />
        <FlexibleOptions />
        <CorporateBackup />
        <ContactsSection />
        <FaqSection />
      </main>
      <Footer />
    </div>
  )
}
