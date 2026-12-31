import React from 'react';
import MarketingLayout from '../components/MarketingLayout';
import { PricingSection } from './landing/PricingSection';
import PageCTA from '../components/PageCTA';
import { Reveal, RevealText } from '../components/motion/Reveal';

const COMPARISON_ROWS = [
  { feature: 'Price per month', free: '₹0', pro: '₹2,499 + GST', business: '₹5,999 + GST' },
  { feature: 'Automated DMs per month', free: '250', pro: '25,000', business: '75,000' },
  { feature: 'Instagram accounts', free: '1', pro: '3', business: 'Unlimited' },
  { feature: 'Team seats', free: '1', pro: '3', business: '5' },
  { feature: 'Automations', free: 'Up to 4, basic', pro: 'Unlimited', business: 'Unlimited' },
  { feature: 'Unified inbox', free: 'Yes', pro: 'Yes', business: 'Yes' },
  { feature: 'Broadcasts (eligible contacts)', free: '—', pro: 'Yes', business: 'Yes' },
  { feature: 'Knowledge Base', free: '—', pro: 'Yes', business: 'Yes' },
  { feature: 'AI persona', free: '—', pro: 'Yes', business: 'Advanced' },
  { feature: 'Lead scoring and qualification', free: '—', pro: '—', business: 'Yes' },
  { feature: 'Flazly branding', free: 'Shown', pro: 'Removed', business: 'Removed' },
];

const BILLING_FAQS = [
  {
    q: 'Do I need a card for the trial?',
    a: 'No. Paid plans include a 14-day free trial with no credit card required to start.',
  },
  {
    q: 'Can I cancel?',
    a: 'Yes, you can cancel at any time from Billing settings without cancellation fees.',
  },
  {
    q: 'Is tax included?',
    a: 'No. Paid plans are billed monthly in INR, plus applicable GST.',
  },
];

const PricingPage: React.FC = () => {
  return (
    <MarketingLayout
      title="Pricing — Flazly"
      description="Compare Flazly Free, Pro (₹2,499/mo + GST), and Business (₹5,999/mo + GST) plans for Instagram DM automation and CRM."
    >
      <section className="pt-16 pb-4 md:pt-24 px-6 text-center max-w-4xl mx-auto">
        <Reveal immediate y={8} className="mb-4">
          <span className="lp-eyebrow is-violet">Pricing</span>
        </Reveal>
        <RevealText as="h1" immediate delay={0.08} className="text-[36px] sm:text-[48px] lg:text-[54px] font-bold tracking-tight mb-4 text-balance">
          Plans that scale with your <span className="text-headline-gradient">DM volume</span>
        </RevealText>
        <Reveal as="p" immediate delay={0.18} className="text-base sm:text-lg text-[#535479] max-w-2xl mx-auto leading-relaxed">
          Start free forever with up to 250 automated DMs per month, or test Pro and Business with a 14-day trial.
        </Reveal>
      </section>

      <PricingSection />

      {/* Side-by-side plan comparison */}
      <section className="py-16 px-6 max-w-5xl mx-auto">
        <h2 className="lp-title text-2xl md:text-3xl font-bold text-center mb-8 text-[#0E0B3D]">
          Compare plans side by side
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-[#E8EBF4] bg-white shadow-sm">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E8EBF4] bg-[#F7F9FC] text-[#0E0B3D]">
                <th className="py-3.5 px-5 font-semibold">Feature</th>
                <th className="py-3.5 px-5 font-semibold">Free</th>
                <th className="py-3.5 px-5 font-semibold">Pro</th>
                <th className="py-3.5 px-5 font-semibold">Business</th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.feature} className="border-b border-[#E8EBF4]/70 last:border-b-0">
                  <td className="py-3 px-5 font-medium text-[#0E0B3D]">{row.feature}</td>
                  <td className="py-3 px-5 text-[#535479]">{row.free}</td>
                  <td className="py-3 px-5 text-[#535479]">{row.pro}</td>
                  <td className="py-3 px-5 text-[#535479]">{row.business}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Billing FAQs */}
      <section className="pb-16 px-6 max-w-3xl mx-auto">
        <h2 className="lp-title text-2xl font-bold text-center mb-8 text-[#0E0B3D]">
          Billing questions
        </h2>
        <div className="grid gap-4">
          {BILLING_FAQS.map((item) => (
            <div key={item.q} className="rounded-2xl border border-[#E8EBF4] bg-white p-5">
              <h3 className="text-base font-semibold text-[#0E0B3D] mb-1.5">{item.q}</h3>
              <p className="text-sm text-[#535479] leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      <PageCTA
        title="Start with 250 free automated DMs"
        description="No credit card required for the 14-day Pro or Business trial. Cancel anytime from Billing settings."
      />
    </MarketingLayout>
  );
};

export default PricingPage;
