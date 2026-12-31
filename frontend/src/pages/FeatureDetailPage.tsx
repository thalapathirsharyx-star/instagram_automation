import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Bot, CheckCircle2, Database, FileText, MessageSquare, PauseCircle, Send, ShieldCheck, Users, Workflow } from 'lucide-react';
import MarketingLayout from '../components/MarketingLayout';
import PageCTA from '../components/PageCTA';
import { ProductShowcase } from './landing/ProductShowcase';
import { Reveal, RevealText } from '../components/motion/Reveal';

const TERRA_EASE = [0.16, 1, 0.3, 1] as const;

export type FeatureSlug =
  | 'ai-agent'
  | 'automations'
  | 'smart-inbox'
  | 'leads'
  | 'broadcasts';

const FeatureNavStrip: React.FC<{ current: FeatureSlug }> = ({ current }) => {
  const links: { slug: FeatureSlug; label: string; to: string }[] = [
    { slug: 'ai-agent', label: 'AI Agent & Knowledge Base', to: '/features/ai-agent' },
    { slug: 'automations', label: 'Automations & Comment-to-DM', to: '/features/automations' },
    { slug: 'smart-inbox', label: 'Smart Inbox', to: '/features/smart-inbox' },
    { slug: 'leads', label: 'Leads & Integrations', to: '/features/leads' },
    { slug: 'broadcasts', label: 'Broadcasts', to: '/features/broadcasts' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-6 pt-8 pb-2">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/features"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#57564F] hover:text-[#0A0A0A]"
        >
          <ArrowLeft size={15} /> All features
        </Link>
        <div className="flex flex-wrap gap-2">
          {links.map((item) => (
            <Link
              key={item.slug}
              to={item.to}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                item.slug === current
                  ? 'mockup-dark bg-[#0A0A0A] text-[#FDE351]'
                  : 'border border-[#E4DFD3] bg-white text-[#57564F] hover:text-[#0A0A0A]'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

const KB_SOURCES = [
  { name: 'Product_Catalog_2026.pdf', tag: 'PDF Upload', note: 'Grounded replies quote SKU prices & variants cleanly.' },
  { name: 'Shipping & Return Policies', tag: 'FAQ Override', note: 'Pinned FAQ exact-matches return timelines first.' },
  { name: 'Store Hours & Booking Link', tag: 'Business Fact', note: 'Injects your live booking URL and availability.' },
  { name: 'Story Image Text (OCR)', tag: 'Auto-Extracted', note: 'Reads image overlays from Story replies automatically.' },
];

export const FeatureDetailPage: React.FC<{ slug: FeatureSlug }> = ({ slug }) => {
  const [selectedKb, setSelectedKb] = useState(0);
  const [selectedStage, setSelectedStage] = useState(0);
  const [inboxTakeover, setInboxTakeover] = useState(true);
  const [leadStageFilter, setLeadStageFilter] = useState<'Open' | 'With a person' | 'Marked as buyer'>('Marked as buyer');
  const [broadcastSegment, setBroadcastSegment] = useState<'Qualified Leads' | 'Story Repliers'>('Qualified Leads');

  if (slug === 'ai-agent') {
    return (
      <MarketingLayout
        title="AI Agent & Knowledge Base — Flazly"
        description="Train Flazly on your PDFs, text files, FAQ pairs, and business facts so every DM and story reply matches your brand tone."
      >
        <FeatureNavStrip current="ai-agent" />

        {/* Split Hero with Interactive Knowledge Base Sources Card */}
        <section className="py-10 px-6 max-w-6xl mx-auto grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <Reveal immediate y={8} className="mb-3">
              <span className="lp-eyebrow inline-flex items-center gap-2">
                <Bot size={14} /> AI Agent &amp; Knowledge Base
              </span>
            </Reveal>
            <RevealText as="h1" immediate delay={0.08} className="text-[34px] sm:text-[46px] font-bold tracking-tight text-[#0A0A0A] mb-4 text-balance leading-[1.06]">
              An assistant that answers from <span className="fz-sticker">your own docs</span>
            </RevealText>
            <Reveal as="p" immediate delay={0.18} className="text-base sm:text-lg text-[#57564F] leading-relaxed mb-4">
              Upload PDFs, text files, FAQ overrides, and business facts. Flazly grounds every DM and story reply in your own material—and pauses immediately when your team steps in.
            </Reveal>
            <p className="font-mono text-xs font-semibold text-[#0A0A0A] bg-[#FDE351]/60 border border-[#D8B020] rounded-xl px-3.5 py-2 w-fit mb-6">
              Included on Pro (₹2,499/mo + GST) and Business (₹5,999/mo + GST, Advanced Persona).
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/signup" className="btn-premium-cta px-7 py-3.5 text-[15px] font-bold inline-flex items-center gap-2">
                Start Free 14-Day Trial <ArrowRight size={16} />
              </Link>
              <Link to="/contact" className="lp-btn-secondary px-7 py-3.5 text-[15px]">
                Book A Demo
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-[26px] border border-[#E4DFD3] bg-[#FAF8F2] p-6 shadow-sm space-y-2.5">
            <div className="flex items-center justify-between font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#57564F] mb-1">
              <span>Knowledge Base Sources</span>
              <span className="text-emerald-700 inline-flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Synced
              </span>
            </div>
            {KB_SOURCES.map((src, idx) => {
              const active = selectedKb === idx;
              return (
                <button
                  key={src.name}
                  type="button"
                  onClick={() => setSelectedKb(idx)}
                  className={`w-full text-left flex items-center justify-between rounded-xl px-4 py-3 border transition-all cursor-pointer ${
                    active
                      ? 'bg-white border-[#0A0A0A] ring-2 ring-[#FDE351] shadow-xs'
                      : 'bg-white/75 border-[#E4DFD3] hover:bg-white'
                  }`}
                >
                  <span className="text-sm font-semibold text-[#0A0A0A] flex items-center gap-2 truncate pr-2">
                    <FileText size={15} className="shrink-0" /> {src.name}
                  </span>
                  <span className="text-[10.5px] font-bold text-[#0A0A0A] bg-[#F4F1EA] px-2.5 py-0.5 rounded-full border border-[#E4DFD3] shrink-0">
                    {src.tag}
                  </span>
                </button>
              );
            })}
            <AnimatePresence mode="wait">
              <motion.p
                key={selectedKb}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: TERRA_EASE }}
                className="text-xs text-[#57564F] bg-white rounded-xl border border-[#E4DFD3] px-3.5 py-2.5 mt-1"
              >
                {KB_SOURCES[selectedKb].note}
              </motion.p>
            </AnimatePresence>
          </div>
        </section>

        <ProductShowcase defaultTab="agent" singleTab />

        {/* 3-Column Reply Pipeline */}
        <section className="py-12 px-6 max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-[#0A0A0A] mb-6">How Flazly decides every reply</h2>
          <div className="grid md:grid-cols-3 gap-5">
            {[
              { tone: 'is-mint', step: 'Stage 1 · FAQ Fuzzy Match', body: 'Checks your pinned FAQ pairs first so pricing, sizing, or policy questions return exact answers.' },
              { tone: 'is-amber', step: 'Stage 2 · Story-Reply OCR', body: 'Reads text inside Instagram Story media so replies to "How much is this?" have full product context.' },
              { tone: 'is-violet', step: 'Stage 3 · Grounded AI & Fallback', body: 'Generates a persona-matched response from your Knowledge Base with automatic LLM provider fallback.' },
            ].map((item) => (
              <div key={item.step} className={`fz-clay-card ${item.tone} text-[#0A0A0A]`}>
                <h3 className="text-base font-bold mb-2">{item.step}</h3>
                <p className="text-sm opacity-85 leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        <PageCTA title="Train an AI assistant on your own docs" description="Upload your first PDF or FAQ during your 14-day Pro trial." />
      </MarketingLayout>
    );
  }

  if (slug === 'automations') {
    const stages = [
      { label: '01 · Trigger', val: 'Post / Reel Keyword', detail: 'Matches exact keywords in comments, story mentions, or DM opens.' },
      { label: '02 · Dedupe', val: 'Redis Idempotency', detail: 'Ensures retried Meta webhooks never send duplicate messages.' },
      { label: '03 · Action', val: 'Private DM + Reply', detail: 'Delivers private links/replies cleanly within Meta policies.' },
      { label: '04 · Escalate', val: 'Playbook & Scoring', detail: 'Routes qualified conversations into Smart Inbox and CRM.' },
    ];

    return (
      <MarketingLayout
        title="Automations & Comment-to-DM — Flazly"
        description="Trigger private DM workflows from post or reel keywords, reply to story mentions and story replies, and moderate comments in one place."
      >
        <FeatureNavStrip current="automations" />

        <section className="py-10 px-6 max-w-6xl mx-auto">
          <div className="fz-hero-slab px-6 py-10 sm:px-10 text-center mb-8">
            <Reveal immediate y={8} className="mb-3">
              <span className="lp-eyebrow inline-flex items-center gap-2">
                <Workflow size={14} /> Automations &amp; Comment-to-DM
              </span>
            </Reveal>
            <RevealText as="h1" immediate delay={0.08} className="text-[34px] sm:text-[48px] font-bold tracking-tight text-[#0A0A0A] mb-4 text-balance leading-[1.06]">
              Turn a comment into a <span className="fz-sticker">conversation</span>
            </RevealText>
            <Reveal as="p" immediate delay={0.18} className="text-base sm:text-lg text-[#57564F] max-w-2xl mx-auto mb-8 leading-relaxed">
              Match keywords on posts and reels, reply to story mentions automatically, and moderate public comments—without missing a webhook retry.
            </Reveal>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-left max-w-4xl mx-auto">
              {stages.map((s, idx) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setSelectedStage(idx)}
                  className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                    selectedStage === idx
                      ? 'mockup-dark bg-[#0A0A0A] text-white border-[#0A0A0A] ring-2 ring-[#FDE351] shadow-md'
                      : 'border-[#E4DFD3] bg-white hover:border-[#0A0A0A]/30'
                  }`}
                >
                  <span className={`font-mono text-[10.5px] font-bold uppercase tracking-wider block ${selectedStage === idx ? 'text-[#FDE351]' : 'text-[#57564F]'}`}>
                    {s.label}
                  </span>
                  <span className={`text-sm font-bold mt-1 block ${selectedStage === idx ? 'text-white' : 'text-[#0A0A0A]'}`}>
                    {s.val}
                  </span>
                </button>
              ))}
            </div>
            <p className="mt-4 text-xs font-medium text-[#57564F]">
              {stages[selectedStage].detail}
            </p>
          </div>
        </section>

        <ProductShowcase defaultTab="builder" singleTab />

        {/* Dark Comments Manager Panel */}
        <section className="py-10 px-6 max-w-6xl mx-auto">
          <div className="mockup-dark fz-dark-grid rounded-[28px] bg-[#0A0A0A] text-white p-8 sm:p-10 grid md:grid-cols-2 gap-8 items-center border border-white/10 shadow-2xl">
            <div>
              <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#FDE351]">
                Comments Manager
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold mt-2 mb-3 text-white">
                Reply, hide, or delete comments from one screen
              </h2>
              <p className="text-sm text-white/75 leading-relaxed mb-5">
                Browse your Instagram media posts, inspect comment threads, send public replies, or hide spam comments—protected by per-tenant media ownership checks.
              </p>
              <p className="font-mono text-xs text-white/55">
                Free includes up to 4 basic automations; Pro &amp; Business include unlimited workflows.
              </p>
            </div>
            <div className="grid gap-3">
              {[
                { title: 'Keyword-to-DM Triggers', desc: 'Toggle per-post or account-wide keyword rules on and off anytime.' },
                { title: 'Story Mentions & Story Replies', desc: 'Dedicated auto-reply paths for story interactions.' },
                { title: 'Playbook Sequences', desc: 'Chain welcome messages, FAQ checks, and lead qualification prompts.' },
              ].map((c) => (
                <div key={c.title} className="rounded-2xl bg-white/6 border border-white/10 p-4">
                  <h3 className="text-sm font-bold text-[#FDE351] mb-1">{c.title}</h3>
                  <p className="text-xs text-white/75">{c.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <PageCTA title="Turn your next Reel into a lead funnel" description="Set up up to 4 basic automations on Free, or unlock unlimited workflows on Pro." />
      </MarketingLayout>
    );
  }

  if (slug === 'smart-inbox') {
    return (
      <MarketingLayout
        title="Smart Inbox — Flazly"
        description="Monitor live Instagram DMs and comments in one unified inbox, pause AI autopilot in one click, and collaborate with your team."
      >
        <FeatureNavStrip current="smart-inbox" />

        <section className="py-10 px-6 max-w-6xl mx-auto grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <Reveal immediate y={8} className="mb-3">
              <span className="lp-eyebrow inline-flex items-center gap-2">
                <MessageSquare size={14} /> Smart Inbox
              </span>
            </Reveal>
            <RevealText as="h1" immediate delay={0.08} className="text-[34px] sm:text-[46px] font-bold tracking-tight text-[#0A0A0A] mb-4 text-balance leading-[1.06]">
              Step in <span className="fz-sticker">whenever</span> it matters
            </RevealText>
            <Reveal as="p" immediate delay={0.18} className="text-base sm:text-lg text-[#57564F] leading-relaxed mb-6">
              Watch live Instagram conversations stream in real time. The moment a team member replies or toggles human takeover, AI autopilot steps aside for that thread.
            </Reveal>
            <div className="flex flex-wrap gap-3">
              <Link to="/signup" className="btn-premium-cta px-7 py-3.5 text-[15px] font-bold inline-flex items-center gap-2">
                Start Free 14-Day Trial <ArrowRight size={16} />
              </Link>
              <Link to="/pricing" className="lp-btn-secondary px-7 py-3.5 text-[15px]">
                Compare Team Seats
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-[26px] border border-[#E4DFD3] bg-[#FAF8F2] p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[#E4DFD3] pb-3.5 gap-2">
              <div>
                <p className="text-sm font-bold text-[#0A0A0A]">@maya.designs</p>
                <p className="text-xs text-[#57564F]">Instagram DM · Live thread</p>
              </div>
              <button
                type="button"
                onClick={() => setInboxTakeover((t) => !t)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  inboxTakeover
                    ? 'bg-[#FDE351] border border-[#D8B020] text-[#0A0A0A]'
                    : 'mockup-dark bg-[#0A0A0A] text-white'
                }`}
              >
                <PauseCircle size={13} />
                {inboxTakeover ? 'Human Takeover Active' : 'AI Autopilot Active'}
              </button>
            </div>
            <p className="text-sm text-[#57564F] leading-relaxed">
              {inboxTakeover
                ? 'Inbound messages continue logging to the inbox and triggering real-time notifications, while automated AI replies stay suppressed until you re-enable autopilot.'
                : 'AI Autopilot is replying from your Knowledge Base. Click the pill above to pause immediately.'}
            </p>
            <div className="rounded-xl bg-white border border-[#E4DFD3] p-3.5 text-xs text-[#0A0A0A] font-medium">
              Meta <code className="font-mono font-bold bg-[#FDE351] px-1.5 py-0.5 rounded">HUMAN_AGENT</code> tag supported for manual follow-ups.
            </div>
          </div>
        </section>

        <ProductShowcase defaultTab="inbox" singleTab />

        <section className="py-10 px-6 max-w-6xl mx-auto grid md:grid-cols-2 gap-6">
          <div className="rounded-[24px] border border-[#E4DFD3] bg-white p-6">
            <h2 className="text-lg font-bold text-[#0A0A0A] flex items-center gap-2 mb-2">
              <Users size={18} /> Team Seats &amp; Role Separation
            </h2>
            <p className="text-sm text-[#57564F] leading-relaxed">
              Included on Free (1 seat), Pro (3 seats), and Business (5 seats). Owners control billing, Meta connection, and AI persona settings while support agents focus on conversations.
            </p>
          </div>
          <div className="rounded-[24px] border border-[#E4DFD3] bg-[#B9D3B0] p-6 text-[#0A0A0A]">
            <h2 className="text-lg font-bold flex items-center gap-2 mb-2">
              <ShieldCheck size={18} /> Instant Pause &amp; Resume
            </h2>
            <p className="text-sm opacity-85 leading-relaxed">
              Switch any lead between AI autopilot and manual handling in one click—no complex workflow edits required.
            </p>
          </div>
        </section>

        <PageCTA title="Keep humans in control of every conversation" description="Try the Unified Smart Inbox free forever on the Free plan." />
      </MarketingLayout>
    );
  }

  if (slug === 'leads') {
    const stages = ['Open', 'With a person', 'Marked as buyer'] as const;

    return (
      <MarketingLayout
        title="Lead Capture & Integrations — Flazly"
        description="Extract emails, phone numbers, locations, and buyer intent from natural Instagram conversations and sync them to your CRM."
      >
        <FeatureNavStrip current="leads" />

        <section className="py-10 px-6 max-w-6xl mx-auto">
          <div className="fz-hero-slab px-6 py-10 sm:px-10 text-center mb-8">
            <Reveal immediate y={8} className="mb-3">
              <span className="lp-eyebrow inline-flex items-center gap-2">
                <Database size={14} /> Lead Capture &amp; Integrations
              </span>
            </Reveal>
            <RevealText as="h1" immediate delay={0.08} className="text-[34px] sm:text-[48px] font-bold tracking-tight text-[#0A0A0A] mb-4 text-balance leading-[1.06]">
              Capture details and send them <span className="fz-sticker">where you work</span>
            </RevealText>
            <Reveal as="p" immediate delay={0.18} className="text-base sm:text-lg text-[#57564F] max-w-2xl mx-auto mb-6 leading-relaxed">
              Extract emails, phone numbers, and buyer intent from DMs, organize leads by pipeline status, and sync records to Google Sheets, HubSpot, or webhooks.
            </Reveal>

            {/* Interactive pipeline status filter */}
            <div className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-full bg-[#ECE8DE] border border-[#E4DFD3]">
              {stages.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setLeadStageFilter(s)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                    leadStageFilter === s
                      ? 'mockup-dark bg-[#0A0A0A] text-[#FDE351]'
                      : 'text-[#57564F] hover:text-[#0A0A0A]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-5 mb-4">
            {[
              { tone: 'bg-white border-[#E4DFD3]', title: '1. Entity Extraction', desc: 'Automatically saves emails, phone numbers, and context shared during DM chats.' },
              { tone: 'bg-[#F2B544] border-[#D8B020]', title: `2. Pipeline · ${leadStageFilter}`, desc: 'Filter leads by Open, With a person, or Marked as buyer—plus Business-tier lead scoring.' },
              { tone: 'bg-white border-[#E4DFD3]', title: '3. External Sync', desc: 'Connect Google Sheets, HubSpot, or webhook endpoints from Integrations & Settings.' },
            ].map((c) => (
              <div key={c.title} className={`rounded-[22px] border p-6 text-[#0A0A0A] ${c.tone}`}>
                <h2 className="text-base font-bold mb-1.5">{c.title}</h2>
                <p className="text-sm opacity-80 leading-relaxed">{c.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <ProductShowcase defaultTab="settings" singleTab />

        <PageCTA title="Stop losing Instagram leads in unorganized DMs" description="Capture contact details automatically and sync them to your CRM." />
      </MarketingLayout>
    );
  }

  // Broadcasts
  return (
    <MarketingLayout
      title="Broadcasts — Flazly"
      description="Send targeted follow-ups to eligible lead segments within Meta’s messaging rules, with audience counts and delivery tracking in-app."
    >
      <FeatureNavStrip current="broadcasts" />

      <section className="py-10 px-6 max-w-6xl mx-auto grid lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7">
          <Reveal immediate y={8} className="mb-3">
            <span className="lp-eyebrow inline-flex items-center gap-2">
              <Send size={14} /> Broadcasts
            </span>
          </Reveal>
          <RevealText as="h1" immediate delay={0.08} className="text-[34px] sm:text-[46px] font-bold tracking-tight text-[#0A0A0A] mb-4 text-balance leading-[1.06]">
            Follow up with the <span className="fz-sticker">right leads</span>
          </RevealText>
          <Reveal as="p" immediate delay={0.18} className="text-base sm:text-lg text-[#57564F] leading-relaxed mb-4">
            Filter leads by status or segment, preview eligible recipient counts before sending, and run follow-up campaigns within Meta’s messaging rules.
          </Reveal>
          <p className="font-mono text-xs font-semibold text-[#0A0A0A] bg-[#FDE351]/60 border border-[#D8B020] rounded-xl px-3.5 py-2 w-fit mb-6">
            Included on Pro (25,000 automated DMs/mo) and Business (75,000 automated DMs/mo).
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/signup" className="btn-premium-cta px-7 py-3.5 text-[15px] font-bold inline-flex items-center gap-2">
              Start Free 14-Day Trial <ArrowRight size={16} />
            </Link>
            <Link to="/pricing" className="lp-btn-secondary px-7 py-3.5 text-[15px]">
              Compare Plans
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-[26px] border border-[#E4DFD3] bg-[#FAF8F2] p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#57564F]">
            <span>Pre-Send Audience Check</span>
            <span className="text-emerald-700">Eligible Only</span>
          </div>
          <div className="flex gap-2">
            {(['Qualified Leads', 'Story Repliers'] as const).map((seg) => (
              <button
                key={seg}
                type="button"
                onClick={() => setBroadcastSegment(seg)}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                  broadcastSegment === seg
                    ? 'mockup-dark bg-[#0A0A0A] text-[#FDE351]'
                    : 'bg-white border border-[#E4DFD3] text-[#57564F]'
                }`}
              >
                {seg}
              </button>
            ))}
          </div>
          <div className="rounded-xl bg-white border border-[#E4DFD3] p-4 space-y-2.5">
            <div className="flex justify-between text-sm">
              <span className="text-[#57564F]">Segment filter</span>
              <span className="font-bold text-[#0A0A0A]">{broadcastSegment}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[#57564F]">Policy check</span>
              <span className="font-bold text-emerald-700">Meta Messaging Window</span>
            </div>
          </div>
          <p className="text-xs text-[#57564F] leading-relaxed">
            Draft, edit, preview audience counts, and send from the Broadcasts view while respecting Meta’s messaging eligibility rules.
          </p>
        </div>
      </section>

      <section className="py-8 px-6 max-w-6xl mx-auto grid md:grid-cols-3 gap-5">
        {[
          { title: 'Segment Selection', desc: 'Target specific lead segments rather than blasting every contact.' },
          { title: 'Audience Count Preview', desc: 'Verify how many contacts match your filter before triggering a send.' },
          { title: 'Meta Window Compliance', desc: 'Sends only to eligible contacts permitted under Meta’s messaging policy.' },
        ].map((item) => (
          <div key={item.title} className="rounded-[22px] border border-[#E4DFD3] bg-white p-6">
            <h2 className="text-base font-bold text-[#0A0A0A] flex items-center gap-2 mb-2">
              <CheckCircle2 size={16} className="shrink-0" /> {item.title}
            </h2>
            <p className="text-sm text-[#57564F] leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </section>

      <PageCTA title="Re-engage eligible Instagram leads in one click" description="Start a 14-day Pro trial to test segmented broadcasts." />
    </MarketingLayout>
  );
};

export default FeatureDetailPage;
