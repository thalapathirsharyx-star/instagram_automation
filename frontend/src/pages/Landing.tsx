import React from 'react';
import { Link } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import Navbar from '../components/Navbar';
import { SmoothScroll } from '../components/motion/SmoothScroll';
import { HeroWash } from '../components/motion/HeroWash';
import Footer from '../components/Footer';

// Focused Home sections (detailed deep-dives live on their dedicated pages)
import { HeroSection } from './landing/HeroSection';
import { ProductShowcase } from './landing/ProductShowcase';
import { TrustStrip } from './landing/TrustStrip';
import { ProblemSection } from './landing/ProblemSection';
import { BenefitsSection } from './landing/BenefitsSection';
import { UseCasesSection } from './landing/UseCasesSection';
import { FinalCTASection } from './landing/FinalCTASection';

const HOME_STEPS = [
  { step: '01', title: 'Connect via Meta OAuth', body: 'Authorize your Instagram Professional account and linked Facebook Page in under a minute—no password sharing.' },
  { step: '02', title: 'Train & set triggers', body: 'Upload PDFs, FAQs, or business facts and configure keyword triggers for posts, reels, DMs, and story replies.' },
  { step: '03', title: 'Qualify & hand off', body: 'Flazly captures contact details into your CRM and pauses immediately whenever a team member steps into the inbox.' },
];

const HOME_FAQS = [
  {
    q: 'Will Instagram ban my account?',
    a: 'Flazly is a Meta-approved app using the official Meta Graph API and OAuth with approved permissions. Meta’s own account and messaging policies still apply.',
  },
  {
    q: 'Can I manually take over conversations?',
    a: 'Yes. Pause AI autopilot with one click in the Smart Inbox, reply manually, and resume whenever you are ready.',
  },
  {
    q: 'How does Flazly answer product questions?',
    a: 'Upload PDFs, text documents, FAQs, or facts to your Knowledge Base so replies match your own business information.',
  },
  {
    q: 'Do I need a credit card for the trial?',
    a: 'No. Paid plans include a 14-day free trial with no card required, and Free is free forever up to 250 automated DMs/month.',
  },
];

const Landing: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll>
        <div className="landing-page font-inter selection:bg-[#1463FF]/15 selection:text-[#0E0B3D] min-h-screen relative overflow-x-clip">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[999999] focus:px-4 focus:py-2 focus:bg-sky-500 focus:text-slate-950 focus:font-bold focus:rounded-lg focus:shadow-xl focus:outline-none"
          >
            Skip to main content
          </a>

          <HeroWash />
          <Navbar />

          <main id="main-content" tabIndex={-1} className="relative z-[1] pt-[72px] outline-none">
            <HeroSection />
            <ProductShowcase />
            <TrustStrip />
            <ProblemSection />
            <BenefitsSection />

            {/* Concise 3-step summary linking to /how-it-works */}
            <section className="py-16 px-6 max-w-6xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                  <span className="lp-eyebrow">How It Works</span>
                  <h2 className="lp-title text-3xl md:text-4xl font-bold mt-2 text-[#0E0B3D]">
                    From first DM to qualified lead in three steps
                  </h2>
                </div>
                <Link to="/how-it-works" className="text-sm font-semibold text-[#1463FF] inline-flex items-center gap-1.5 hover:underline shrink-0">
                  Full walkthrough <ArrowRight size={15} />
                </Link>
              </div>
              <div className="grid md:grid-cols-3 gap-6">
                {HOME_STEPS.map((s) => (
                  <div key={s.step} className="rounded-2xl border border-[#E8EBF4] bg-white p-6">
                    <span className="text-xs font-bold text-[#1463FF] tracking-widest">{s.step}</span>
                    <h3 className="text-lg font-semibold text-[#0E0B3D] mt-2 mb-2">{s.title}</h3>
                    <p className="text-sm text-[#535479] leading-relaxed">{s.body}</p>
                  </div>
                ))}
              </div>
            </section>

            <UseCasesSection />

            {/* Compact Pricing Teaser linking to /pricing */}
            <section className="py-16 px-6 max-w-6xl mx-auto">
              <div className="rounded-2xl border border-[#E8EBF4] bg-[#F7F9FC] p-8 sm:p-10">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                  <div>
                    <span className="lp-eyebrow is-violet">Pricing</span>
                    <h2 className="lp-title text-2xl md:text-4xl font-bold mt-2 text-[#0E0B3D]">
                      Start free, scale as your DMs grow
                    </h2>
                  </div>
                  <Link to="/pricing" className="text-sm font-semibold text-[#1463FF] inline-flex items-center gap-1.5 hover:underline shrink-0">
                    Compare all plans <ArrowRight size={15} />
                  </Link>
                </div>
                <div className="grid md:grid-cols-3 gap-5">
                  {[
                    { name: 'Free', price: '₹0', note: 'Free forever · 250 DMs/mo', items: ['1 IG account', 'Up to 4 automations', 'Unified inbox'] },
                    { name: 'Pro', price: '₹2,499', note: '+ GST/mo · 25,000 DMs/mo', items: ['3 IG accounts', 'Knowledge Base & AI Persona', 'Broadcasts & 3 seats'] },
                    { name: 'Business', price: '₹5,999', note: '+ GST/mo · 75,000 DMs/mo', items: ['Unlimited IG accounts', 'Lead scoring & qualification', 'Advanced AI & 5 seats'] },
                  ].map((p) => (
                    <div key={p.name} className="rounded-2xl border border-[#E8EBF4] bg-white p-6 flex flex-col justify-between">
                      <div>
                        <div className="flex items-baseline justify-between mb-1">
                          <h3 className="text-lg font-bold text-[#0E0B3D]">{p.name}</h3>
                          <span className="text-2xl font-bold text-[#0E0B3D]">{p.price}</span>
                        </div>
                        <p className="text-xs text-[#535479] mb-4">{p.note}</p>
                        <ul className="space-y-2 mb-5">
                          {p.items.map((it) => (
                            <li key={it} className="text-sm text-[#535479] flex items-center gap-2">
                              <Check size={14} className="text-[#1463FF] shrink-0" /> {it}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <Link to="/pricing" className="text-sm font-semibold text-[#1463FF] hover:underline">
                        View plan details →
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Top 4 FAQs linking to /faq */}
            <section className="py-12 px-6 max-w-5xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <span className="lp-eyebrow">FAQ</span>
                  <h2 className="lp-title text-2xl md:text-3xl font-bold mt-2 text-[#0E0B3D]">
                    Common questions
                  </h2>
                </div>
                <Link to="/faq" className="text-sm font-semibold text-[#1463FF] inline-flex items-center gap-1.5 hover:underline shrink-0">
                  All FAQs <ArrowRight size={15} />
                </Link>
              </div>
              <div className="grid md:grid-cols-2 gap-5">
                {HOME_FAQS.map((f) => (
                  <div key={f.q} className="rounded-2xl border border-[#E8EBF4] bg-white p-6">
                    <h3 className="text-base font-semibold text-[#0E0B3D] mb-2">{f.q}</h3>
                    <p className="text-sm text-[#535479] leading-relaxed">{f.a}</p>
                  </div>
                ))}
              </div>
            </section>

            <FinalCTASection />
          </main>

          <Footer />
        </div>
      </SmoothScroll>
    </MotionConfig>
  );
};

export default Landing;
