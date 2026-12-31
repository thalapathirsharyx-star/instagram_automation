import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Bot, CheckCircle2, Database, FileText, MessageSquare, Send, ShieldCheck, Users, Workflow } from 'lucide-react';
import MarketingLayout from '../components/MarketingLayout';
import PageCTA from '../components/PageCTA';
import { ProductShowcase } from './landing/ProductShowcase';
import { Reveal, RevealText } from '../components/motion/Reveal';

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
    <div className="max-w-6xl mx-auto px-6 pt-10 pb-2">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/features"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#535479] hover:text-[#0E0B3D]"
        >
          <ArrowLeft size={15} /> All features
        </Link>
        <div className="flex flex-wrap gap-2">
          {links.map((item) => (
            <Link
              key={item.slug}
              to={item.to}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                item.slug === current
                  ? 'bg-[#1463FF] !text-white'
                  : 'border border-[#E8EBF4] bg-white text-[#535479] hover:text-[#0E0B3D]'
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

export const FeatureDetailPage: React.FC<{ slug: FeatureSlug }> = ({ slug }) => {
  if (slug === 'ai-agent') {
    return (
      <MarketingLayout
        title="AI Agent & Knowledge Base — Flazly"
        description="Train Flazly on your PDFs, text files, FAQ pairs, and business facts so every DM and story reply matches your brand tone."
      >
        <FeatureNavStrip current="ai-agent" />

        {/* Split Hero with live Knowledge Base sources panel */}
        <section className="py-12 px-6 max-w-6xl mx-auto grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <Reveal immediate y={8} className="mb-4">
              <span className="lp-eyebrow inline-flex items-center gap-2">
                <Bot size={15} /> AI Agent &amp; Knowledge Base
              </span>
            </Reveal>
            <RevealText as="h1" immediate delay={0.08} className="text-[34px] sm:text-[46px] font-bold tracking-tight mb-4 text-balance">
              An assistant that answers from your own documents
            </RevealText>
            <Reveal as="p" immediate delay={0.18} className="text-base sm:text-lg text-[#535479] leading-relaxed mb-4">
              Upload PDFs, text files, FAQ overrides, and business facts. Flazly grounds every DM and story reply in your own material—and pauses immediately when your team steps in.
            </Reveal>
            <p className="text-xs font-semibold text-[#1463FF] mb-6">
              Included on Pro (₹2,499/mo + GST) and Business (₹5,999/mo + GST, Advanced Persona).
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/signup" className="btn-premium-cta px-7 py-3 text-[15px] inline-flex items-center gap-2">
                Start Free 14-Day Trial <ArrowRight size={16} />
              </Link>
              <Link to="/contact" className="lp-btn-secondary px-7 py-3 text-[15px]">
                Book A Demo
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-[#E8EBF4] bg-white p-6 shadow-sm space-y-3">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#535479]">
              <span>Knowledge Base Sources</span>
              <span className="text-emerald-600">Synced</span>
            </div>
            {[
              { name: 'Product_Catalog_2026.pdf', tag: 'PDF Upload' },
              { name: 'Shipping & Return Policies', tag: 'FAQ Override' },
              { name: 'Store Hours & Booking Link', tag: 'Business Fact' },
              { name: 'Story Image Text (OCR)', tag: 'Auto-Extracted' },
            ].map((src) => (
              <div key={src.name} className="flex items-center justify-between rounded-xl bg-[#F7F9FC] border border-[#E8EBF4] px-4 py-3">
                <span className="text-sm font-medium text-[#0E0B3D] flex items-center gap-2">
                  <FileText size={15} className="text-[#1463FF] shrink-0" /> {src.name}
                </span>
                <span className="text-[11px] font-semibold text-[#535479] bg-white px-2.5 py-0.5 rounded-full border border-[#E8EBF4]">
                  {src.tag}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Interactive AI Agent Dashboard Preview */}
        <ProductShowcase defaultTab="agent" singleTab />

        {/* 3-Column Reply Pipeline */}
        <section className="py-10 px-6 max-w-6xl mx-auto">
          <h2 className="text-xl font-bold text-[#0E0B3D] mb-5">How Flazly decides every reply</h2>
          <div className="grid md:grid-cols-3 gap-5">
            {[
              { step: 'Stage 1 · FAQ Fuzzy Match', body: 'Checks your pinned FAQ pairs first so pricing, sizing, or policy questions return exact answers.' },
              { step: 'Stage 2 · Story-Reply OCR', body: 'Reads text inside Instagram Story media so replies to "How much is this?" have full product context.' },
              { step: 'Stage 3 · Grounded AI & Fallback', body: 'Generates a persona-matched response from your Knowledge Base with automatic LLM provider fallback.' },
            ].map((item) => (
              <div key={item.step} className="rounded-2xl border border-[#E8EBF4] bg-white p-6">
                <h3 className="text-base font-semibold text-[#0E0B3D] mb-2">{item.step}</h3>
                <p className="text-sm text-[#535479] leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        <PageCTA title="Train an AI assistant on your own docs" description="Upload your first PDF or FAQ during your 14-day Pro trial." />
      </MarketingLayout>
    );
  }

  if (slug === 'automations') {
    return (
      <MarketingLayout
        title="Automations & Comment-to-DM — Flazly"
        description="Trigger private DM workflows from post or reel keywords, reply to story mentions and story replies, and moderate comments in one place."
      >
        <FeatureNavStrip current="automations" />

        {/* Centered Hero + Horizontal 4-stage Pipeline Bar */}
        <section className="py-12 px-6 max-w-5xl mx-auto text-center">
          <Reveal immediate y={8} className="mb-4">
            <span className="lp-eyebrow inline-flex items-center gap-2">
              <Workflow size={15} /> Automations &amp; Comment-to-DM
            </span>
          </Reveal>
          <RevealText as="h1" immediate delay={0.08} className="text-[34px] sm:text-[48px] font-bold tracking-tight mb-4 text-balance">
            Turn a comment into a conversation
          </RevealText>
          <Reveal as="p" immediate delay={0.18} className="text-base sm:text-lg text-[#535479] max-w-2xl mx-auto mb-8 leading-relaxed">
            Match keywords on posts and reels, reply to story mentions automatically, and moderate public comments—without missing a webhook retry.
          </Reveal>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-left max-w-4xl mx-auto">
            {[
              { label: '01 · Trigger', val: 'Post / Reel Keyword' },
              { label: '02 · Dedupe', val: 'Redis Idempotency' },
              { label: '03 · Action', val: 'Private DM + Reply' },
              { label: '04 · Escalate', val: 'Playbook & Scoring' },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-[#E8EBF4] bg-white p-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#1463FF] block">{s.label}</span>
                <span className="text-sm font-semibold text-[#0E0B3D] mt-1 block">{s.val}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Interactive Automation Builder Mockup */}
        <ProductShowcase defaultTab="builder" singleTab />

        {/* Dark-accent Comment Moderation & Ownership Panel */}
        <section className="py-10 px-6 max-w-6xl mx-auto">
          <div className="mockup-dark rounded-2xl bg-[#0B1020] text-white p-8 sm:p-10 grid md:grid-cols-2 gap-8 items-center">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#38BDF8]">Comments Manager</span>
              <h2 className="text-2xl sm:text-3xl font-bold mt-2 mb-3">Reply, hide, or delete comments from one screen</h2>
              <p className="text-sm text-zinc-300 leading-relaxed mb-5">
                Browse your Instagram media posts, inspect comment threads, send public replies, or hide spam comments—protected by per-tenant media ownership checks.
              </p>
              <p className="text-xs text-zinc-400">
                Free includes up to 4 basic automations; Pro &amp; Business include unlimited workflows.
              </p>
            </div>
            <div className="grid gap-3">
              {[
                { title: 'Keyword-to-DM Triggers', desc: 'Toggle per-post or account-wide keyword rules on and off anytime.' },
                { title: 'Story Mentions & Story Replies', desc: 'Dedicated auto-reply paths for story interactions.' },
                { title: 'Playbook Sequences', desc: 'Chain welcome messages, FAQ checks, and lead qualification prompts.' },
              ].map((c) => (
                <div key={c.title} className="rounded-xl bg-white/5 border border-white/10 p-4">
                  <h3 className="text-sm font-semibold text-white mb-1">{c.title}</h3>
                  <p className="text-xs text-zinc-300">{c.desc}</p>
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

        {/* Split Hero with Autopilot <-> Human Takeover Card */}
        <section className="py-12 px-6 max-w-6xl mx-auto grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <Reveal immediate y={8} className="mb-4">
              <span className="lp-eyebrow inline-flex items-center gap-2">
                <MessageSquare size={15} /> Smart Inbox
              </span>
            </Reveal>
            <RevealText as="h1" immediate delay={0.08} className="text-[34px] sm:text-[46px] font-bold tracking-tight mb-4 text-balance">
              Step in whenever it matters
            </RevealText>
            <Reveal as="p" immediate delay={0.18} className="text-base sm:text-lg text-[#535479] leading-relaxed mb-6">
              Watch live Instagram conversations stream in real time. The moment a team member replies or toggles human takeover, AI autopilot steps aside for that thread.
            </Reveal>
            <div className="flex flex-wrap gap-3">
              <Link to="/signup" className="btn-premium-cta px-7 py-3 text-[15px] inline-flex items-center gap-2">
                Start Free 14-Day Trial <ArrowRight size={16} />
              </Link>
              <Link to="/pricing" className="lp-btn-secondary px-7 py-3 text-[15px]">
                Compare Team Seats
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-[#E8EBF4] bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[#E8EBF4] pb-3">
              <div>
                <p className="text-sm font-bold text-[#0E0B3D]">@maya.designs</p>
                <p className="text-xs text-[#535479]">Instagram DM · Live thread</p>
              </div>
              <span className="rounded-full bg-amber-100 text-amber-800 px-3 py-1 text-xs font-semibold">
                Human Takeover Active
              </span>
            </div>
            <p className="text-sm text-[#535479] leading-relaxed">
              Inbound messages continue logging to the inbox and triggering real-time notifications, while automated AI replies stay suppressed until you re-enable autopilot.
            </p>
            <div className="rounded-xl bg-[#F7F9FC] border border-[#E8EBF4] p-3.5 text-xs text-[#0E0B3D] font-medium">
              Meta <code className="text-[#1463FF] font-semibold">HUMAN_AGENT</code> tag supported for manual follow-ups.
            </div>
          </div>
        </section>

        {/* Interactive Smart Inbox Preview */}
        <ProductShowcase defaultTab="inbox" singleTab />

        {/* 2-Column Team & Handoff Details */}
        <section className="py-10 px-6 max-w-6xl mx-auto grid md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-[#E8EBF4] bg-white p-6">
            <h2 className="text-lg font-semibold text-[#0E0B3D] flex items-center gap-2 mb-2">
              <Users size={18} className="text-[#1463FF]" /> Team Seats &amp; Role Separation
            </h2>
            <p className="text-sm text-[#535479] leading-relaxed">
              Included on Free (1 seat), Pro (3 seats), and Business (5 seats). Owners control billing, Meta connection, and AI persona settings while support agents focus on conversations.
            </p>
          </div>
          <div className="rounded-2xl border border-[#E8EBF4] bg-white p-6">
            <h2 className="text-lg font-semibold text-[#0E0B3D] flex items-center gap-2 mb-2">
              <ShieldCheck size={18} className="text-[#1463FF]" /> Instant Pause &amp; Resume
            </h2>
            <p className="text-sm text-[#535479] leading-relaxed">
              Switch any lead between AI autopilot and manual handling in one click—no complex workflow edits required.
            </p>
          </div>
        </section>

        <PageCTA title="Keep humans in control of every conversation" description="Try the Unified Smart Inbox free forever on the Free plan." />
      </MarketingLayout>
    );
  }

  if (slug === 'leads') {
    return (
      <MarketingLayout
        title="Lead Capture & Integrations — Flazly"
        description="Extract emails, phone numbers, locations, and buyer intent from natural Instagram conversations and sync them to your CRM."
      >
        <FeatureNavStrip current="leads" />

        {/* Centered Hero + 3-Card Extraction Strip */}
        <section className="py-12 px-6 max-w-6xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <Reveal immediate y={8} className="mb-4">
              <span className="lp-eyebrow inline-flex items-center gap-2">
                <Database size={15} /> Lead Capture &amp; Integrations
              </span>
            </Reveal>
            <RevealText as="h1" immediate delay={0.08} className="text-[34px] sm:text-[48px] font-bold tracking-tight mb-4 text-balance">
              Capture details and send them where you work
            </RevealText>
            <Reveal as="p" immediate delay={0.18} className="text-base sm:text-lg text-[#535479] leading-relaxed">
              Extract emails, phone numbers, and buyer intent from DMs, organize leads by pipeline status, and sync records to Google Sheets, HubSpot, or webhooks.
            </Reveal>
          </div>

          <div className="grid md:grid-cols-3 gap-5 mb-4">
            {[
              { title: '1. Entity Extraction', desc: 'Automatically saves emails, phone numbers, and context shared during DM chats.' },
              { title: '2. Pipeline Stages', desc: 'Filter leads by Open, With a person, or Marked as buyer—plus Business-tier lead scoring.' },
              { title: '3. External Sync', desc: 'Connect Google Sheets, HubSpot, or webhook endpoints from Integrations & Settings.' },
            ].map((c) => (
              <div key={c.title} className="rounded-2xl border border-[#E8EBF4] bg-white p-6">
                <h2 className="text-base font-semibold text-[#0E0B3D] mb-1.5">{c.title}</h2>
                <p className="text-sm text-[#535479] leading-relaxed">{c.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Interactive CRM & Settings Preview */}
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

      {/* Split Hero with Segment Preview */}
      <section className="py-12 px-6 max-w-6xl mx-auto grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7">
          <Reveal immediate y={8} className="mb-4">
            <span className="lp-eyebrow inline-flex items-center gap-2">
              <Send size={15} /> Broadcasts
            </span>
          </Reveal>
          <RevealText as="h1" immediate delay={0.08} className="text-[34px] sm:text-[46px] font-bold tracking-tight mb-4 text-balance">
            Follow up with the right leads
          </RevealText>
          <Reveal as="p" immediate delay={0.18} className="text-base sm:text-lg text-[#535479] leading-relaxed mb-4">
            Filter leads by status or segment, preview eligible recipient counts before sending, and run follow-up campaigns within Meta’s messaging rules.
          </Reveal>
          <p className="text-xs font-semibold text-[#1463FF] mb-6">
            Included on Pro (25,000 automated DMs/mo) and Business (75,000 automated DMs/mo).
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/signup" className="btn-premium-cta px-7 py-3 text-[15px] inline-flex items-center gap-2">
              Start Free 14-Day Trial <ArrowRight size={16} />
            </Link>
            <Link to="/pricing" className="lp-btn-secondary px-7 py-3 text-[15px]">
              Compare Plans
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#E8EBF4] bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#535479]">
            <span>Pre-Send Audience Check</span>
            <span className="text-[#1463FF]">Eligible Only</span>
          </div>
          <div className="rounded-xl bg-[#F7F9FC] border border-[#E8EBF4] p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-[#535479]">Segment filter</span>
              <span className="font-semibold text-[#0E0B3D]">Qualified Leads</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[#535479]">Policy check</span>
              <span className="font-semibold text-emerald-700">Meta Messaging Window</span>
            </div>
          </div>
          <p className="text-xs text-[#535479] leading-relaxed">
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
          <div key={item.title} className="rounded-2xl border border-[#E8EBF4] bg-white p-6">
            <h2 className="text-base font-semibold text-[#0E0B3D] flex items-center gap-2 mb-2">
              <CheckCircle2 size={16} className="text-[#1463FF] shrink-0" /> {item.title}
            </h2>
            <p className="text-sm text-[#535479] leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </section>

      <PageCTA title="Re-engage eligible Instagram leads in one click" description="Start a 14-day Pro trial to test segmented broadcasts." />
    </MarketingLayout>
  );
};

export default FeatureDetailPage;
