import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Check } from 'lucide-react';
import { Reveal, RevealText } from '../../components/motion/Reveal';

export const PricingSection: React.FC = () => {
  const navigate = useNavigate();
  const gridRef = useRef<HTMLDivElement>(null);
  const inView = useInView(gridRef, { once: true, amount: 0.05 });
  const reduceMotion = useReducedMotion();
  const visible = Boolean(inView || reduceMotion);

  const pricingTiers = [
    {
      name: "Free",
      desc: "Explore basic automation capabilities for testing.",
      price: "₹0",
      volume: "250",
      btn: "Get Started for Free",
      popular: false,
      features: [
        "Connect 1 IG Account",
        "Basic automations (up to 4)",
        "1 team seat",
        "Unified inbox",
        "Flazly branding attached"
      ]
    },
    {
      name: "Pro",
      desc: "For scaling creators & digital businesses.",
      price: "₹2,499",
      volume: "25,000",
      btn: "Start Free 14-Day Trial",
      popular: true,
      features: [
        "Connect 3 IG Accounts",
        "Unified inbox",
        "Unlimited workflow automations",
        "Broadcast messaging (eligible contacts)",
        "3 team seats",
        "AI Persona customization",
        "Knowledge Base access",
        "White-labeled (No branding)"
      ]
    },
    {
      name: "Business",
      desc: "For high-growth enterprise operations.",
      price: "₹5,999",
      volume: "75,000",
      btn: "Start Free 14-Day Trial",
      popular: false,
      features: [
        "Unlimited IG Accounts",
        "Unified inbox",
        "Unlimited workflow automations",
        "Broadcast messaging (eligible contacts)",
        "5 team seats",
        "Advanced AI Persona customization",
        "Knowledge Base access",
        "Lead scoring & qualification",
        "White-labeled (No branding)"
      ]
    }
  ];

  return (
    <section id="pricing" className="py-24 border-t border-[#0A0A0A]/10 relative">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <Reveal as="span" y={8} className="lp-eyebrow">Pricing Plans</Reveal>
          <RevealText as="h2" className="lp-title text-3xl md:text-5xl font-bold tracking-tight text-[#0A0A0A] mt-3 mb-4 leading-tight">
            Simple, Transparent Pricing
          </RevealText>
          <Reveal as="p" delay={0.15} className="text-sm md:text-base text-[#57564F] font-medium leading-relaxed">
            Scale your lead capture volume. Paid plans include a 14-day free trial; Free is free forever.
          </Reveal>
        </div>

        {/* Pricing tiers grid */}
        <div ref={gridRef} className="grid md:grid-cols-3 gap-6 max-w-[1040px] mx-auto items-stretch text-left pt-3">
          {pricingTiers.map((tier, idx) => (
            <motion.div
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 28 }}
              animate={visible ? { opacity: 1, y: 0 } : undefined}
              transition={{ delay: idx * 0.09, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              key={idx}
              className="flex"
            >
              <div
                className={`relative rounded-[28px] p-8 flex flex-col justify-between flex-grow transition-transform duration-300 hover:-translate-y-1 ${
                  tier.popular
                    ? 'mockup-dark bg-[#0A0A0A] text-white border border-white/15 ring-2 ring-[#FDE351] shadow-2xl'
                    : 'bg-white text-[#0A0A0A] border border-[#E4DFD3] shadow-sm'
                }`}
                style={
                  tier.popular
                    ? {
                        backgroundImage:
                          'radial-gradient(85% 55% at 50% 0%, rgba(253, 227, 81, 0.16), transparent 72%)',
                      }
                    : undefined
                }
              >
                {tier.popular && (
                  <span className="absolute -top-3.5 right-6 rounded-full bg-[#FDE351] px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#0A0A0A] shadow">
                    Most Popular
                  </span>
                )}

                <div>
                  <div className="mb-6">
                    <h3
                      className={`text-xl font-bold mb-1.5 font-inter ${
                        tier.popular ? 'text-white' : 'text-[#0A0A0A]'
                      }`}
                    >
                      {tier.name}
                    </h3>
                    <p
                      className={`text-xs font-medium leading-relaxed ${
                        tier.popular ? 'text-white/70' : 'text-[#57564F]'
                      }`}
                    >
                      {tier.desc}
                    </p>
                  </div>

                  <div className="flex items-baseline gap-1 mb-1">
                    <span
                      className={`text-4xl font-bold tracking-tight ${
                        tier.popular ? 'text-white' : 'text-[#0A0A0A]'
                      }`}
                    >
                      {tier.price}
                    </span>
                    <span
                      className={`text-sm font-bold ${
                        tier.popular ? 'text-white/70' : 'text-[#57564F]'
                      }`}
                    >
                      /mo
                    </span>
                  </div>
                  <p
                    className={`text-[11px] font-medium mb-4 ${
                      tier.popular ? 'text-white/60' : 'text-[#6E6D65]'
                    }`}
                  >
                    {tier.name === 'Free' ? 'Free forever' : 'Billed monthly (+ applicable GST)'}
                  </p>

                  <div
                    className={`mb-7 pb-6 border-b ${
                      tier.popular ? 'border-white/10' : 'border-[#E4DFD3]'
                    }`}
                  >
                    <span
                      className={`text-lg font-bold tabular-nums ${
                        tier.popular ? 'text-[#FDE351]' : 'text-[#0A0A0A]'
                      }`}
                    >
                      {tier.volume}
                    </span>
                    <span
                      className={`text-[10px] uppercase font-bold tracking-wider block mt-1 ${
                        tier.popular ? 'text-white/65' : 'text-[#57564F]'
                      }`}
                    >
                      Automated DMs / Month
                    </span>
                  </div>

                  <ul className="space-y-3.5 mb-8">
                    {tier.features.map((feat, j) => (
                      <motion.li
                        key={j}
                        initial={reduceMotion ? { opacity: 1 } : { opacity: 0, x: -6 }}
                        animate={visible ? { opacity: 1, x: 0 } : undefined}
                        transition={{ delay: 0.1 + j * 0.03, duration: 0.35 }}
                        className="flex items-start gap-2.5"
                      >
                        <Check
                          size={14}
                          className={`mt-1 shrink-0 ${
                            tier.popular ? 'text-[#FDE351]' : 'text-[#0A0A0A]'
                          }`}
                        />
                        <span
                          className={`text-xs font-medium leading-relaxed font-inter ${
                            tier.popular ? 'text-white/85' : 'text-[#57564F]'
                          }`}
                        >
                          {feat}
                        </span>
                      </motion.li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => navigate('/signup')}
                  className={`w-full py-3.5 text-sm cursor-pointer ${
                    tier.popular
                      ? 'btn-premium-cta font-bold'
                      : 'rounded-2xl border border-[#0A0A0A]/15 bg-[#F4F1EA] hover:bg-[#ECE8DE] text-[#0A0A0A] font-semibold transition-colors'
                  }`}
                >
                  {tier.btn}
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Subscription Transparency Disclosure */}
        <div className="mt-10 p-5 rounded-2xl bg-white/80 border border-[#E4DFD3] text-center max-w-2xl mx-auto">
          <p className="text-xs text-[#57564F] leading-relaxed font-inter">
            <strong className="text-[#0A0A0A]">Fair Pricing & Auto-Renewal:</strong> 14-day free trial requires no credit card. Paid subscriptions renew monthly and can be cancelled at any time from your Billing settings without fees. Read our{' '}
            <a href="/refund" className="text-[#0A0A0A] font-semibold underline decoration-[#FDE351] decoration-2 underline-offset-2 hover:opacity-80">
              Refund & Cancellation Policy
            </a>.
          </p>
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
