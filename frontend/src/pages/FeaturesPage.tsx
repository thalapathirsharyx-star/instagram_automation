import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowRight, Bot, Database, MessageSquare, Send, Workflow } from 'lucide-react';
import MarketingLayout from '../components/MarketingLayout';
import { CapabilitiesSection } from './landing/CapabilitiesSection';
import { SocialProofSection } from './landing/SocialProofSection';
import PageCTA from '../components/PageCTA';
import Ripple from '../components/Ripple';
import { Reveal, RevealText } from '../components/motion/Reveal';

const TERRA_EASE = [0.16, 1, 0.3, 1] as const;

const FEATURE_MODULES = [
  {
    tag: '01',
    badge: 'Grounded AI',
    title: 'AI Agent & Knowledge Base',
    desc: 'Ground replies in uploaded PDFs, text files, FAQ overrides, and business facts.',
    to: '/features/ai-agent',
    icon: <Bot size={18} />,
    tabBg: '#EA7448',
    cardBg: 'bg-[#E8693C]',
    textClass: 'text-[#0A0A0A]',
  },
  {
    tag: '02',
    badge: 'Triggers + OCR',
    title: 'Automations & Comment-to-DM',
    desc: 'Trigger DMs from post/reel keywords, reply to story mentions, and moderate comments.',
    to: '/features/automations',
    icon: <Workflow size={18} />,
    tabBg: '#A6CEE3',
    cardBg: 'bg-[#9CC6DC]',
    textClass: 'text-[#0A0A0A]',
  },
  {
    tag: '03',
    badge: '1-Click Pause',
    title: 'Smart Inbox',
    desc: 'Live DM stream with one-click human takeover and Meta Human Agent reply support.',
    to: '/features/smart-inbox',
    icon: <MessageSquare size={18} />,
    tabBg: '#C0D8B8',
    cardBg: 'bg-[#B9D3B0]',
    textClass: 'text-[#0A0A0A]',
  },
  {
    tag: '04',
    badge: 'CRM Pipeline',
    title: 'Leads & Integrations',
    desc: 'Capture emails, phones, and intent, then sync to Google Sheets, HubSpot, or webhooks.',
    to: '/features/leads',
    icon: <Database size={18} />,
    tabBg: '#F4BC52',
    cardBg: 'bg-[#F2B544]',
    textClass: 'text-[#0A0A0A]',
  },
  {
    tag: '05',
    badge: 'Meta Eligible',
    title: 'Broadcasts',
    desc: 'Send follow-up campaigns to eligible lead segments within Meta’s messaging window.',
    to: '/features/broadcasts',
    icon: <Send size={18} />,
    tabBg: '#1D1D20',
    cardBg: 'bg-[#0A0A0A]',
    textClass: 'text-white',
    dark: true,
  },
];

const FeaturesPage: React.FC = () => {
  const gridRef = useRef<HTMLDivElement>(null);
  const inView = useInView(gridRef, { once: true, amount: 0.05 });
  const reduceMotion = useReducedMotion();
  const visible = Boolean(inView || reduceMotion);

  return (
    <MarketingLayout
      title="Features — Flazly | Instagram DM & Comment Automation"
      description="Explore Flazly's AI Sales Agent, Comment-to-DM workflows, Smart Inbox, Lead Capture, and Broadcasts built on the official Meta Graph API."
    >
      <section className="pt-8 pb-10 md:pt-12 px-4 sm:px-6 max-w-6xl mx-auto">
        {/* Warm Clay Hero Slab */}
        <div className="fz-hero-slab px-6 py-10 sm:px-10 md:px-12 md:py-14 mb-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <Reveal immediate y={8} className="mb-3">
                <span className="lp-eyebrow">Product Overview</span>
              </Reveal>
              <RevealText
                as="h1"
                immediate
                delay={0.08}
                className="text-[34px] sm:text-[48px] lg:text-[54px] font-bold tracking-tight text-[#0A0A0A] mb-4 text-balance leading-[1.06]"
              >
                One place for every <span className="fz-sticker">Instagram lead</span>
              </RevealText>
              <Reveal
                as="p"
                immediate
                delay={0.18}
                className="text-base sm:text-lg text-[#57564F] leading-relaxed"
              >
                Dive into each module to see how Flazly handles Knowledge Base training, Comment-to-DM triggers, human handoff, and CRM sync.
              </Reveal>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/how-it-works"
                className="lp-btn-secondary px-5 py-3 text-sm whitespace-nowrap"
              >
                How It Works
              </Link>
              <Link
                to="/signup"
                className="btn-premium-cta px-6 py-3 text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap"
              >
                Start Free Trial <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>

        {/* 5 Notched Editorial Folder Module Cards */}
        <div ref={gridRef} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURE_MODULES.map((m, idx) => (
            <motion.div
              key={m.to}
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 26, scale: 0.97 }}
              animate={visible ? { opacity: 1, y: 0, scale: 1 } : undefined}
              transition={{ duration: 0.55, delay: idx * 0.08, ease: TERRA_EASE }}
              className={idx === 4 ? 'sm:col-span-2 lg:col-span-1' : ''}
            >
              <FeatureModuleCard {...m} />
            </motion.div>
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

const FeatureModuleCard: React.FC<(typeof FEATURE_MODULES)[number]> = ({
  tag,
  badge,
  title,
  desc,
  to,
  icon,
  tabBg,
  cardBg,
  textClass,
  dark,
}) => {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const [hovered, setHovered] = useState(false);

  return (
    <Link
      ref={cardRef}
      to={to}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`group flex flex-col h-full transition-transform duration-300 hover:-translate-y-1.5 ${
        dark ? 'mockup-dark' : ''
      }`}
    >
      {/* Top folder tab */}
      <div
        className="h-3.5 w-[54%] rounded-t-[10px] ml-4"
        style={{ background: tabBg }}
        aria-hidden="true"
      />
      <div
        className={`relative overflow-hidden rounded-[22px] p-6 flex-1 flex flex-col justify-between border shadow-[0_18px_34px_-22px_rgba(10,10,10,0.3)] ${
          dark ? 'border-white/10' : 'border-black/8'
        } ${cardBg} ${textClass}`}
      >
        <Ripple parent={cardRef} className={dark ? 'bg-white/12' : 'bg-white/25'} />

        <div className="relative z-10">
          <div className="flex items-center justify-between gap-2 mb-5">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-transform duration-300 ${
                hovered ? 'scale-110 -rotate-3' : ''
              } ${dark ? 'bg-white/12 text-[#FDE351]' : 'bg-white/85 text-[#0A0A0A]'}`}
            >
              {icon}
            </div>
            <span
              className={`rounded-full px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider ${
                dark ? 'bg-white/10 text-[#FDE351]' : 'bg-white/75 text-[#0A0A0A]'
              }`}
            >
              {tag} · {badge}
            </span>
          </div>

          <h2 className={`text-xl font-bold tracking-tight mb-2 ${dark ? 'text-white' : 'text-[#0A0A0A]'}`}>
            {title}
          </h2>
          <p className={`text-sm leading-relaxed mb-5 ${dark ? 'text-white/75' : 'text-[#0A0A0A]/80'}`}>
            {desc}
          </p>
        </div>

        <span
          className={`relative z-10 text-xs font-bold inline-flex items-center gap-1.5 ${
            dark ? 'text-[#FDE351]' : 'text-[#0A0A0A]'
          }`}
        >
          Explore module <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
        </span>
      </div>
    </Link>
  );
};

export default FeaturesPage;
