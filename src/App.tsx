import { WaitlistProvider } from './lib/waitlist'
import { Navbar } from './components/Navbar'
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

export default function App() {
  return (
    <WaitlistProvider>
      <Navbar />
      <main id="top">
        <Hero />
        <Scenarios />
        <section id="features" className="pt-[168px] max-sm:pt-28">
          <div className="wrap grid grid-cols-[minmax(0,1fr)] gap-[168px] max-sm:gap-28">
            <FeatureReading />
            <FeatureAI />
            <FeatureMindmap />
            <FeatureStudySet />
          </div>
        </section>
        <Pricing />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
    </WaitlistProvider>
  )
}
