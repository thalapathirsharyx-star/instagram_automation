import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import MarketingLayout from '../components/MarketingLayout';
import PageCTA from '../components/PageCTA';
import { Reveal, RevealText } from '../components/motion/Reveal';

const TERRA_EASE = [0.16, 1, 0.3, 1] as const;

const FAQ_GROUPS = [
  {
    group: 'Getting started',
    items: [
      {
        q: 'How does Flazly connect to Instagram?',
        a: 'Sign in with Facebook using our Meta OAuth setup and select the Facebook Page linked to your Instagram Professional account. We never ask for or store your Instagram password.',
      },
      {
        q: 'Which Instagram account types are supported?',
        a: 'You need an Instagram Professional account (Business or Creator) linked to a Facebook Page, with "Allow access to messages" turned on in Instagram Settings → Privacy → Messages.',
      },
    ],
  },
  {
    group: 'AI and inbox',
    items: [
      {
        q: 'Can Flazly AI answer custom questions?',
        a: 'Yes. Upload PDFs, text files, FAQ pairs, or business facts to your Knowledge Base so Flazly replies in your brand tone using your own information.',
      },
      {
        q: 'Can I manually take over conversations?',
        a: 'Yes. In the Unified Smart Inbox, you or your team can pause AI autopilot with one click, send manual replies, and reactivate autopilot whenever you are ready.',
      },
      {
        q: 'Can I collect customer contact information?',
        a: 'Yes. Flazly extracts contact details such as emails and phone numbers shared during DM conversations and saves them to your Leads list.',
      },
      {
        q: 'How does Meta’s messaging window work?',
        a: 'Standard automated replies operate within Meta’s 24-hour customer service window after a user messages you. Flazly also supports Meta-approved Human Agent replies where applicable.',
      },
    ],
  },
  {
    group: 'Plans',
    items: [
      {
        q: 'Can I use multiple Instagram accounts?',
        a: 'Yes. Free supports 1 Instagram account, Pro supports up to 3 accounts, and Business supports unlimited connected Instagram accounts.',
      },
      {
        q: 'Do I need a credit card for the 14-day trial?',
        a: 'No. Paid plans include a 14-day free trial without requiring a credit card, and Free is free forever up to 250 automated DMs per month.',
      },
    ],
  },
  {
    group: 'Security',
    items: [
      {
        q: 'Will Instagram ban my account?',
        a: 'Flazly is a Meta-approved app that operates through the official Meta Graph API and OAuth, with approved permissions for Instagram Messaging, Comment Management, and Human Agent replies. Meta’s own account and messaging policies still apply.',
      },
      {
        q: 'How do I disconnect or delete my data?',
        a: 'You can revoke Meta access anytime from Instagram Connection settings or your Facebook Business Integrations, and view full instructions on our Data Deletion page.',
      },
    ],
  },
];

const CATEGORIES = ['All', ...FAQ_GROUPS.map((g) => g.group)] as const;

const FAQPage: React.FC = () => {
  const [selectedCat, setSelectedCat] = useState<string>('All');
  const [openKey, setOpenKey] = useState<string | null>(FAQ_GROUPS[0].items[0].q);

  const visibleGroups =
    selectedCat === 'All' ? FAQ_GROUPS : FAQ_GROUPS.filter((g) => g.group === selectedCat);

  return (
    <MarketingLayout
      title="FAQ — Flazly"
      description="Answers to common questions about connecting Instagram, AI Knowledge Base, Smart Inbox, pricing plans, Meta messaging windows, and data deletion."
    >
      <section className="pt-8 pb-8 md:pt-12 px-4 sm:px-6 max-w-6xl mx-auto">
        <div className="fz-hero-slab px-6 py-10 sm:px-10 text-center">
          <Reveal immediate y={8} className="mb-3">
            <span className="lp-eyebrow">Frequently Asked Questions</span>
          </Reveal>
          <RevealText as="h1" immediate delay={0.08} className="text-[36px] sm:text-[48px] font-bold tracking-tight text-[#0A0A0A] mb-4 leading-[1.06]">
            Everything you need to <span className="fz-sticker">know</span>
          </RevealText>
          <Reveal as="p" immediate delay={0.18} className="text-base sm:text-lg text-[#57564F] max-w-2xl mx-auto mb-6">
            Grouped answers on onboarding, AI replies, plans, and Meta compliance. Still stuck?{' '}
            <Link to="/contact" className="text-[#0A0A0A] font-bold underline decoration-[#FDE351] decoration-2 underline-offset-4 hover:opacity-80">
              Contact us
            </Link>.
          </Reveal>

          {/* Interactive Category Filter Pills */}
          <div className="inline-flex flex-wrap justify-center gap-1.5 p-1.5 rounded-2xl sm:rounded-full bg-[#ECE8DE] border border-[#E4DFD3]">
            {CATEGORIES.map((cat) => {
              const active = selectedCat === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCat(cat)}
                  className={`relative px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                    active ? 'mockup-dark text-[#FDE351]' : 'text-[#57564F] hover:text-[#0A0A0A]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="faq-cat-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-full bg-[#0A0A0A] -z-10"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="pb-16 px-6 max-w-4xl mx-auto space-y-10">
        {visibleGroups.map((section) => (
          <div key={section.group}>
            <div className="flex items-center gap-3 mb-4">
              <span className="w-4 h-px bg-[#0A0A0A]/45" aria-hidden="true" />
              <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-[#57564F]">
                {section.group}
              </h2>
            </div>

            <div className="space-y-3">
              {section.items.map((item) => {
                const isOpen = openKey === item.q;
                return (
                  <div
                    key={item.q}
                    className={`rounded-[20px] border transition-colors px-6 py-5 ${
                      isOpen ? 'bg-white border-[#0A0A0A]/15 shadow-xs' : 'bg-white/85 border-[#E4DFD3] hover:bg-white'
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenKey(isOpen ? null : item.q)}
                      className="w-full flex items-center justify-between gap-4 cursor-pointer text-left"
                    >
                      <span className="text-base sm:text-lg font-bold text-[#0A0A0A] tracking-tight">
                        {item.q}
                      </span>
                      <span
                        className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                          isOpen
                            ? 'bg-[#FDE351] border-[#D8B020] text-[#0A0A0A]'
                            : 'bg-[#F4F1EA] border-[#E4DFD3] text-[#0A0A0A]'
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
          </div>
        ))}
      </section>

      <PageCTA
        title="Still have questions?"
        description="Check our Help Center setup checklist or talk directly with our team."
        primaryLabel="Help Center"
        primaryTo="/help"
        secondaryLabel="Contact Us"
        secondaryTo="/contact"
      />
    </MarketingLayout>
  );
};

export default FAQPage;
