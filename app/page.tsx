import { SiteHeader } from '@/components/marketing/site-header'
import { Hero } from '@/components/marketing/hero'
import { Features, HowItWorks } from '@/components/marketing/features'
import { Integrations, Pricing } from '@/components/marketing/pricing'
import { FAQ, CTA, SiteFooter } from '@/components/marketing/faq-cta-footer'

export default function HomePage() {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <Features />
        <HowItWorks />
        <Integrations />
        <Pricing />
        <FAQ />
        <CTA />
      </main>
      <SiteFooter />
    </div>
  )
}
