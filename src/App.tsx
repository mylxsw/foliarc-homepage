import { PreferencesProvider } from './lib/preferences'
import type { Route } from './lib/routes'
import { EntityPage } from './components/EntityPage'
import { WaitlistProvider } from './lib/waitlist'
import { Navbar } from './components/Navbar'
import { HandbookPage } from './components/HandbookPage'
import { HandbookRedeem } from './components/HandbookRedeem'
import { Hero } from './components/Hero'
import { Scenarios } from './components/Scenarios'
import { FeatureReading } from './components/FeatureReading'
import { FeatureAI } from './components/FeatureAI'
import { FeatureMindmap } from './components/FeatureMindmap'
import { FeatureStudySet } from './components/FeatureStudySet'
import { Pricing } from './components/Pricing'
import { FAQ } from './components/FAQ'
import { FinalCTA } from './components/FinalCTA'
import { Footer } from './components/Footer'

function HomePage() {
  return (
    <WaitlistProvider>
      <main id="top">
        <Hero />
        <Scenarios />
        <section id="features" className="pt-[168px] max-sm:pt-28">
          <div className="wrap grid grid-cols-[minmax(0,1fr)] gap-[168px] max-sm:gap-28">
            <FeatureAI />
            <FeatureReading />
            <FeatureStudySet />
            <FeatureMindmap />
          </div>
        </section>
        <Pricing />
        <FAQ />
        <FinalCTA />
      </main>
    </WaitlistProvider>
  )
}

export default function App({ route }: { route: Route }) {
  return (
    <PreferencesProvider language={route.language}>
      <div className={route.page === 'handbook-redeem' ? 'redeem-frame' : undefined}>
        <Navbar page={route.page} />
        {route.page === 'home' ? <HomePage />
          : route.page === 'agent-handbook' ? <WaitlistProvider><HandbookPage /></WaitlistProvider>
          : route.page === 'handbook-redeem' ? <HandbookRedeem />
          : <EntityPage {...route} />}
        <Footer page={route.page} />
      </div>
    </PreferencesProvider>
  )
}
