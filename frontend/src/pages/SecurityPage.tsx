import React from 'react';
import { Link } from 'react-router-dom';
import MarketingLayout from '../components/MarketingLayout';
import { SecuritySection } from './landing/SecuritySection';
import PageCTA from '../components/PageCTA';
import { Reveal, RevealText } from '../components/motion/Reveal';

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
  return (
    <MarketingLayout
      title="Security — Flazly"
      description="Learn how Flazly protects your Instagram account with official Meta OAuth, encrypted token storage, webhook verification, and data deletion controls."
    >
      <section className="pt-16 pb-6 md:pt-24 px-6 text-center max-w-4xl mx-auto">
        <Reveal immediate y={8} className="mb-4">
          <span className="lp-eyebrow">Security &amp; Meta Compliance</span>
        </Reveal>
        <RevealText as="h1" immediate delay={0.08} className="text-[36px] sm:text-[48px] lg:text-[54px] font-bold tracking-tight mb-4 text-balance">
          Your account, <span className="text-headline-gradient">your control</span>
        </RevealText>
        <Reveal as="p" immediate delay={0.18} className="text-base sm:text-lg text-[#535479] max-w-2xl mx-auto leading-relaxed">
          Built on the official Meta Graph API with OAuth authentication, encrypted token storage, and instant human takeover.
        </Reveal>
      </section>

      <SecuritySection />

      <section className="py-10 px-6 max-w-5xl mx-auto space-y-10">
        <div className="grid md:grid-cols-2 gap-6">
          {SECURITY_DETAILS.map((item) => (
            <div key={item.title} className="rounded-2xl border border-[#E8EBF4] bg-white p-6">
              <h2 className="text-lg font-semibold text-[#0E0B3D] mb-2">{item.title}</h2>
              <p className="text-sm text-[#535479] leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-[#E8EBF4] bg-white p-6 sm:p-8">
          <h2 className="text-xl font-bold text-[#0E0B3D] mb-4">Meta Permissions &amp; Why We Request Them</h2>
          <div className="divide-y divide-[#E8EBF4]">
            {PERMISSIONS_LIST.map((p) => (
              <div key={p.name} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <code className="text-xs font-semibold text-[#1463FF] bg-[#1463FF]/10 px-2.5 py-1 rounded-md w-fit">
                  {p.name}
                </code>
                <p className="text-sm text-[#535479] sm:text-right">{p.purpose}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center text-sm text-[#535479]">
          Review our{' '}
          <Link to="/privacy" className="text-[#1463FF] font-semibold hover:underline">Privacy Policy</Link>,{' '}
          <Link to="/subprocessors" className="text-[#1463FF] font-semibold hover:underline">Subprocessors</Link>, and{' '}
          <Link to="/data-deletion" className="text-[#1463FF] font-semibold hover:underline">Data Deletion instructions</Link>.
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
