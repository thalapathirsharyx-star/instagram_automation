import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bot, Database, MessageSquare, Send, Workflow } from 'lucide-react';
import MarketingLayout from '../components/MarketingLayout';
import { CapabilitiesSection } from './landing/CapabilitiesSection';
import { SocialProofSection } from './landing/SocialProofSection';
import PageCTA from '../components/PageCTA';
import { Reveal, RevealText } from '../components/motion/Reveal';

const FEATURE_MODULES = [
  {
    title: 'AI Agent & Knowledge Base',
    desc: 'Ground replies in uploaded PDFs, text files, FAQ overrides, and business facts.',
    to: '/features/ai-agent',
    icon: <Bot size={20} />,
  },
  {
    title: 'Automations & Comment-to-DM',
    desc: 'Trigger DMs from post/reel keywords, reply to story mentions, and moderate comments.',
    to: '/features/automations',
    icon: <Workflow size={20} />,
  },
  {
    title: 'Smart Inbox',
    desc: 'Live DM stream with one-click human takeover and Meta Human Agent reply support.',
    to: '/features/smart-inbox',
    icon: <MessageSquare size={20} />,
  },
  {
    title: 'Leads & Integrations',
    desc: 'Capture emails, phones, and intent, then sync to Google Sheets, HubSpot, or webhooks.',
    to: '/features/leads',
    icon: <Database size={20} />,
  },
  {
    title: 'Broadcasts',
    desc: 'Send follow-up campaigns to eligible lead segments within Meta’s messaging window.',
    to: '/features/broadcasts',
    icon: <Send size={20} />,
  },
];

const FeaturesPage: React.FC = () => {
  return (
    <MarketingLayout
      title="Features — Flazly | Instagram DM & Comment Automation"
      description="Explore Flazly's AI Sales Agent, Comment-to-DM workflows, Smart Inbox, Lead Capture, and Broadcasts built on the official Meta Graph API."
    >
      <section className="pt-16 pb-10 md:pt-24 px-6 max-w-6xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <Reveal immediate y={8} className="mb-4">
            <span className="lp-eyebrow">Product Overview</span>
          </Reveal>
          <RevealText as="h1" immediate delay={0.08} className="text-[36px] sm:text-[48px] lg:text-[54px] font-bold tracking-tight mb-4 text-balance">
            One place for every <span className="text-headline-gradient">Instagram lead</span>
          </RevealText>
          <Reveal as="p" immediate delay={0.18} className="text-base sm:text-lg text-[#535479] leading-relaxed">
            Dive into each module to see how Flazly handles Knowledge Base training, Comment-to-DM triggers, human handoff, and CRM sync.
          </Reveal>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURE_MODULES.map((m) => (
            <Link
              key={m.to}
              to={m.to}
              className="group rounded-2xl border border-[#E8EBF4] bg-white p-6 flex flex-col justify-between hover:border-[#1463FF] transition-colors shadow-sm"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#1463FF]/10 text-[#1463FF] flex items-center justify-center mb-4">
                  {m.icon}
                </div>
                <h2 className="text-lg font-semibold text-[#0E0B3D] mb-2">{m.title}</h2>
                <p className="text-sm text-[#535479] leading-relaxed mb-4">{m.desc}</p>
              </div>
              <span className="text-sm font-semibold text-[#1463FF] inline-flex items-center gap-1.5 group-hover:gap-2 transition-all">
                Explore module <ArrowRight size={14} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <CapabilitiesSection />
      <SocialProofSection />

      <PageCTA
        title="Ready to automate your Instagram DMs?"
        description="Start with 250 free automated DMs per month or test Pro free for 14 days."
      />
    </MarketingLayout>
  );
};

export default FeaturesPage;
