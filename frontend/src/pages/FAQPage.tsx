import React from 'react';
import { Link } from 'react-router-dom';
import MarketingLayout from '../components/MarketingLayout';
import PageCTA from '../components/PageCTA';
import { Reveal, RevealText } from '../components/motion/Reveal';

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

const FAQPage: React.FC = () => {
  return (
    <MarketingLayout
      title="FAQ — Flazly"
      description="Answers to common questions about connecting Instagram, AI Knowledge Base, Smart Inbox, pricing plans, Meta messaging windows, and data deletion."
    >
      <section className="pt-16 pb-10 md:pt-24 px-6 text-center max-w-4xl mx-auto">
        <Reveal immediate y={8} className="mb-4">
          <span className="lp-eyebrow">Frequently Asked Questions</span>
        </Reveal>
        <RevealText as="h1" immediate delay={0.08} className="text-[36px] sm:text-[48px] font-bold tracking-tight mb-4">
          Everything you need to know
        </RevealText>
        <Reveal as="p" immediate delay={0.18} className="text-base sm:text-lg text-[#535479] max-w-2xl mx-auto">
          Grouped answers on onboarding, AI replies, plans, and Meta compliance. Still stuck?{' '}
          <Link to="/contact" className="text-[#1463FF] font-semibold hover:underline">Contact us</Link>.
        </Reveal>
      </section>

      <section className="pb-16 px-6 max-w-4xl mx-auto space-y-10">
        {FAQ_GROUPS.map((section) => (
          <div key={section.group}>
            <h2 className="lp-title text-xl font-bold text-[#0E0B3D] mb-4">{section.group}</h2>
            <div className="grid gap-4">
              {section.items.map((item) => (
                <div key={item.q} className="rounded-2xl border border-[#E8EBF4] bg-white p-6">
                  <h3 className="text-base font-semibold text-[#0E0B3D] mb-2">{item.q}</h3>
                  <p className="text-sm text-[#535479] leading-relaxed">{item.a}</p>
                </div>
              ))}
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
