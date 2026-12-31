import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
import MarketingLayout from '../components/MarketingLayout';
import { SecuritySection } from './landing/SecuritySection';
import PageCTA from '../components/PageCTA';
import { Reveal, RevealText } from '../components/motion/Reveal';

const TERRA_EASE = [0.16, 1, 0.3, 1] as const;

const PERMISSIONS_LIST = [
  { name: 'instagram_basic', purpose: 'Reads basic Instagram Professional profile info for connected account display.' },
  { name: 'instagram_manage_messages', purpose: 'Receives DM webhooks and sends automated or manual inbox replies.' },
  { name: 'instagram_manage_comments', purpose: 'Reads post/reel comments and lets you reply, hide, or delete comments.' },
  { name: 'Human Agent', purpose: 'Allows authorized team members to send manual follow-up replies where eligible.' },
  { name: 'pages_manage_metadata', purpose: 'Subscribes your linked Facebook Page to Meta webhooks so real-time events arrive.' },
];

const SECURITY_DETAILS = [
  {
    title: 'Official Meta OAuth (Zero Passwords)',
    body: 'You authorize Flazly through Meta’s own Login dialog. Flazly never asks for, sees, or stores your Instagram password.',
  },
  {
    title: 'Encrypted Token Storage & Webhook Verification',
    body: 'Stored Meta access tokens are encrypted at rest before being persisted, and incoming Meta webhooks are verified with HMAC-SHA256 signatures.',
  },
  {
    title: 'Data Deletion & Disconnecting',
    body: 'You can revoke Meta access anytime from Instagram Connection settings or your Facebook Business Integrations. Meta deauthorization and data deletion callbacks purge workspace data.',
  },
  {
    title: 'Team Roles & Human Takeover',
    body: 'Role-based team access keeps workspace settings restricted to owners, while any agent can pause AI autopilot and take over a conversation in one click.',
  },
];

const SecurityPage: React.FC = () => {
  const [selectedScope, setSelectedScope] = useState(0);

  return (
    <MarketingLayout
      title="Security — Flazly"
      description="Learn how Flazly protects your Instagram account with official Meta OAuth, encrypted token storage, webhook verification, and data deletion controls."
    >
      <section className="pt-8 pb-4 md:pt-12 px-4 sm:px-6 max-w-6xl mx-auto">
        <div className="fz-hero-slab px-6 py-10 sm:px-10 md:px-12 text-center">
          <Reveal immediate y={8} className="mb-3">
            <span className="lp-eyebrow inline-flex items-center gap-2">
              <ShieldCheck size={14} /> Security &amp; Meta Compliance
            </span>
          </Reveal>
          <RevealText
            as="h1"
            immediate
            delay={0.08}
            className="text-[36px] sm:text-[48px] lg:text-[54px] font-bold tracking-tight text-[#0A0A0A] mb-4 text-balance leading-[1.06]"
          >
            Your account, <span className="fz-sticker">your control</span>
          </RevealText>
          <Reveal as="p" immediate delay={0.18} className="text-base sm:text-lg text-[#57564F] max-w-2xl mx-auto leading-relaxed">
            Built on the official Meta Graph API with OAuth authentication, encrypted token storage, and instant human takeover.
          </Reveal>
        </div>
      </section>

      <SecuritySection />

      <section className="py-10 px-6 max-w-6xl mx-auto space-y-10">
        <div className="grid md:grid-cols-2 gap-5">
          {SECURITY_DETAILS.map((item, idx) => (
            <div
              key={item.title}
              className={`rounded-[24px] border p-6 ${
                idx === 0 || idx === 3
                  ? 'bg-white border-[#E4DFD3]'
                  : 'bg-[#FAF8F2] border-[#E4DFD3]'
              }`}
            >
              <div className="flex items-center gap-2 font-mono text-[10.5px] font-bold text-[#57564F] uppercase tracking-wider mb-2">
                <Lock size={12} /> Architecture · 0{idx + 1}
              </div>
              <h2 className="text-lg font-bold text-[#0A0A0A] mb-2">{item.title}</h2>
              <p className="text-sm text-[#57564F] leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>

        {/* Interactive Meta Permissions Matrix */}
        <div className="rounded-[28px] border border-[#E4DFD3] bg-[#FAF8F2] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <span className="lp-eyebrow block mb-1">Permission Transparency</span>
              <h2 className="text-xl sm:text-2xl font-bold text-[#0A0A0A]">
                Meta Permissions &amp; Why We Request Them
              </h2>
            </div>
            <span className="rounded-full bg-[#FDE351] border border-[#D8B020] px-3.5 py-1 font-mono text-[10.5px] font-bold text-[#0A0A0A] uppercase">
              Click scope to inspect
            </span>
          </div>

          <div className="grid lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-6 space-y-2">
              {PERMISSIONS_LIST.map((p, idx) => {
                const active = selectedScope === idx;
                return (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => setSelectedScope(idx)}
                    className={`w-full text-left px-4 py-3 rounded-xl border flex items-center justify-between gap-3 transition-all cursor-pointer ${
                      active
                        ? 'mockup-dark bg-[#0A0A0A] text-[#FDE351] border-[#0A0A0A] ring-2 ring-[#FDE351]'
                        : 'bg-white border-[#E4DFD3] text-[#0A0A0A] hover:border-[#0A0A0A]/30'
                    }`}
                  >
                    <code className="font-mono text-xs font-bold">{p.name}</code>
                    <CheckCircle2 size={15} className={active ? 'text-emerald-400' : 'text-emerald-600'} />
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-6 rounded-2xl bg-white border border-[#E4DFD3] p-6 flex flex-col justify-between">
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedScope}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: TERRA_EASE }}
                >
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#57564F] block mb-2">
                    Approved Scope Purpose
                  </span>
                  <code className="inline-block font-mono text-sm font-bold bg-[#FDE351] text-[#0A0A0A] px-3 py-1 rounded-lg mb-4">
                    {PERMISSIONS_LIST[selectedScope].name}
                  </code>
                  <p className="text-base text-[#0A0A0A] font-medium leading-relaxed">
                    {PERMISSIONS_LIST[selectedScope].purpose}
                  </p>
                </motion.div>
              </AnimatePresence>

              <p className="text-xs text-[#57564F] border-t border-[#E4DFD3] pt-4 mt-6">
                You can inspect or revoke these permissions anytime from Instagram Connection settings or Facebook Business Integrations.
              </p>
            </div>
          </div>
        </div>

        <div className="text-center text-sm text-[#57564F]">
          Review our{' '}
          <Link to="/privacy" className="text-[#0A0A0A] font-bold underline decoration-[#FDE351] decoration-2 underline-offset-4 hover:opacity-80">Privacy Policy</Link>,{' '}
          <Link to="/subprocessors" className="text-[#0A0A0A] font-bold underline decoration-[#FDE351] decoration-2 underline-offset-4 hover:opacity-80">Subprocessors</Link>, and{' '}
          <Link to="/data-deletion" className="text-[#0A0A0A] font-bold underline decoration-[#FDE351] decoration-2 underline-offset-4 hover:opacity-80">Data Deletion instructions</Link>.
        </div>
      </section>

      <PageCTA
        title="Questions about Meta permissions or data handling?"
        description="Read our data deletion policy or reach out to our team directly."
        primaryLabel="Start Free Trial"
        secondaryLabel="Contact Security"
      />
    </MarketingLayout>
  );
};

export default SecurityPage;
