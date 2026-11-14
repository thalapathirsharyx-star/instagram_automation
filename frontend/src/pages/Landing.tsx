import React from 'react';
import { MotionConfig } from 'framer-motion';
import Navbar from '../components/Navbar';
import { SmoothScroll } from '../components/motion/SmoothScroll';
import { HeroWash } from '../components/motion/HeroWash';
import Footer from '../components/Footer';

// Modular Landing Sections
import { HeroSection } from './landing/HeroSection';
import { ProductShowcase } from './landing/ProductShowcase';
import { TrustStrip } from './landing/TrustStrip';
import { WorkflowSimulation } from './landing/WorkflowSimulation';
import { ProblemSection } from './landing/ProblemSection';
import { HowItWorksSection } from './landing/HowItWorksSection';
import { BenefitsSection } from './landing/BenefitsSection';
import { CapabilitiesSection } from './landing/CapabilitiesSection';
import { UseCasesSection } from './landing/UseCasesSection';
import { SocialProofSection } from './landing/SocialProofSection';
import { SecuritySection } from './landing/SecuritySection';
import { ROICalculatorSection } from './landing/ROICalculatorSection';
import { PricingSection } from './landing/PricingSection';
import { FAQSection } from './landing/FAQSection';
import { FinalCTASection } from './landing/FinalCTASection';

const Landing: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
    <SmoothScroll>
    <div className="landing-page font-inter selection:bg-[#1463FF]/15 selection:text-[#0E0B3D] min-h-screen relative overflow-x-clip">
      {/* Skip to Main Content Link for Keyboard Accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[999999] focus:px-4 focus:py-2 focus:bg-sky-500 focus:text-slate-950 focus:font-bold focus:rounded-lg focus:shadow-xl focus:outline-none"
      >
        Skip to main content
      </a>

      {/* The reference's soft, tilted blue slab behind the product preview. */}
      <HeroWash />

      {/* Main Navbar */}
      <Navbar />

      <main id="main-content" tabIndex={-1} className="relative z-[1] pt-[72px] outline-none">
        {/* Phase 2: Streamlined Above-the-Fold Hero */}
        <HeroSection />

        {/* Dedicated Product Showcase Section */}
        <ProductShowcase />

        {/* Trust Badges Strip */}
        <TrustStrip />

        {/* Live DM-to-CRM Pipeline Simulation with off-screen pause */}
        <section className="py-20 max-w-6xl mx-auto px-6 relative z-10">
          <WorkflowSimulation />
        </section>

        {/* Phase 3: Problem / Cost of Manual DM Management */}
        <ProblemSection />

        {/* Phase 4: How It Works & Integrations Flow */}
        <HowItWorksSection />

        {/* Business Outcomes & Central AI Engine Dial */}
        <BenefitsSection />

        {/* Core Platform Capabilities Deep-Dive */}
        <CapabilitiesSection />

        {/* Tailored Solutions / Target Personas */}
        <UseCasesSection />

        {/* Social Proof & Customer Reviews */}
        <SocialProofSection />

        {/* Enterprise Security & Meta Compliance */}
        <SecuritySection />

        {/* Interactive ROI Calculator */}
        <ROICalculatorSection />

        {/* Pricing Plans */}
        <PricingSection />

        {/* Frequently Asked Questions Accordion */}
        <FAQSection />

        {/* High-Converting Final Call to Action */}
        <FinalCTASection />
      </main>

      {/* Global Footer */}
      <Footer />
    </div>
    </SmoothScroll>
    </MotionConfig>
  );
};

export default Landing;
