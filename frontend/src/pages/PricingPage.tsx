import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import MarketingLayout from '../components/MarketingLayout';
import { PricingSection } from './landing/PricingSection';
import PageCTA from '../components/PageCTA';
import { Reveal, RevealText } from '../components/motion/Reveal';

const TERRA_EASE = [0.16, 1, 0.3, 1] as const;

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
  const [highlightTier, setHighlightTier] = useState<'free' | 'pro' | 'business'>('pro');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <MarketingLayout
      title="Pricing — Flazly"
      description="Compare Flazly Free, Pro (₹2,499/mo + GST), and Business (₹5,999/mo + GST) plans for Instagram DM automation and CRM."
    >
      <section className="pt-8 pb-2 md:pt-12 px-4 sm:px-6 max-w-6xl mx-auto">
        <div className="fz-hero-slab px-6 py-10 sm:px-10 text-center">
          <Reveal immediate y={8} className="mb-3">
            <span className="lp-eyebrow">Pricing</span>
          </Reveal>
          <RevealText
            as="h1"
            immediate
            delay={0.08}
            className="text-[36px] sm:text-[48px] lg:text-[54px] font-bold tracking-tight text-[#0A0A0A] mb-4 text-balance leading-[1.06]"
          >
            Plans that scale with your <span className="fz-sticker">DM volume</span>
          </RevealText>
          <Reveal as="p" immediate delay={0.18} className="text-base sm:text-lg text-[#57564F] max-w-2xl mx-auto leading-relaxed">
            Start free forever with up to 250 automated DMs per month, or test Pro and Business with a 14-day trial.
          </Reveal>
        </div>
      </section>

      <PricingSection />

      {/* Interactive Plan Comparison Table */}
      <section className="py-14 px-6 max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="lp-eyebrow block mb-1">Full Breakdown</span>
            <h2 className="lp-title text-2xl md:text-4xl font-bold text-[#0A0A0A]">
              Compare plans side by side
            </h2>
          </div>

          <div className="inline-flex p-1 rounded-full bg-[#ECE8DE] border border-[#E4DFD3] w-fit">
            {(['free', 'pro', 'business'] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setHighlightTier(tier)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold capitalize cursor-pointer transition-colors ${
                  highlightTier === tier
                    ? 'mockup-dark bg-[#0A0A0A] text-[#FDE351]'
                    : 'text-[#57564F] hover:text-[#0A0A0A]'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto rounded-[24px] border border-[#E4DFD3] bg-white shadow-xs">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E4DFD3] bg-[#FAF8F2] text-[#0A0A0A]">
                <th className="py-4 px-5 font-bold">Feature</th>
                <th className={`py-4 px-5 font-bold transition-colors ${highlightTier === 'free' ? 'bg-[#FDE351]/35' : ''}`}>Free</th>
                <th className={`py-4 px-5 font-bold transition-colors ${highlightTier === 'pro' ? 'bg-[#FDE351]/45' : ''}`}>Pro</th>
                <th className={`py-4 px-5 font-bold transition-colors ${highlightTier === 'business' ? 'bg-[#FDE351]/35' : ''}`}>Business</th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.feature} className="border-b border-[#E4DFD3]/70 last:border-b-0">
                  <td className="py-3.5 px-5 font-semibold text-[#0A0A0A]">{row.feature}</td>
                  <td className={`py-3.5 px-5 text-[#57564F] transition-colors ${highlightTier === 'free' ? 'bg-[#FDE351]/15 font-semibold text-[#0A0A0A]' : ''}`}>
                    {row.free}
                  </td>
                  <td className={`py-3.5 px-5 text-[#57564F] transition-colors ${highlightTier === 'pro' ? 'bg-[#FDE351]/20 font-semibold text-[#0A0A0A]' : ''}`}>
                    {row.pro}
                  </td>
                  <td className={`py-3.5 px-5 text-[#57564F] transition-colors ${highlightTier === 'business' ? 'bg-[#FDE351]/15 font-semibold text-[#0A0A0A]' : ''}`}>
                    {row.business}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Billing FAQs (Terra Animated Accordion) */}
      <section className="pb-14 px-6 max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <span className="lp-eyebrow block mb-1">Questions</span>
          <h2 className="lp-title text-2xl md:text-3xl font-bold text-[#0A0A0A]">
            Billing questions
          </h2>
        </div>

        <div className="space-y-3">
          {BILLING_FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className={`rounded-[20px] border transition-colors px-6 py-5 ${
                  isOpen ? 'bg-white border-[#0A0A0A]/15 shadow-xs' : 'bg-white/85 border-[#E4DFD3]'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 cursor-pointer text-left"
                >
                  <span className="text-base font-bold text-[#0A0A0A]">{item.q}</span>
                  <span
                    className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                      isOpen ? 'bg-[#FDE351] border-[#D8B020] text-[#0A0A0A]' : 'bg-[#F4F1EA] border-[#E4DFD3] text-[#0A0A0A]'
                    }`}
                  >
                    <motion.span
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ duration: 0.25, ease: TERRA_EASE }}
                      className="inline-flex"
                    >
                      <Plus size={15} />
                    </motion.span>
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: TERRA_EASE }}
                      className="overflow-hidden"
                    >
                      <p className="pt-3 pr-8 text-sm text-[#57564F] leading-relaxed">{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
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
