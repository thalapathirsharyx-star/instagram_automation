import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, MessageCircle, ShoppingBag, Sparkles, Users, MapPin } from 'lucide-react';
import MarketingLayout from '../components/MarketingLayout';
import PageCTA from '../components/PageCTA';
import { Reveal, RevealText } from '../components/motion/Reveal';

export type SolutionSlug =
  | 'ecommerce'
  | 'creators'
  | 'coaches'
  | 'agencies'
  | 'local-businesses';

const SolutionNavStrip: React.FC<{ current: SolutionSlug }> = ({ current }) => {
  const links: { slug: SolutionSlug; label: string; to: string }[] = [
    { slug: 'ecommerce', label: 'E-commerce', to: '/solutions/ecommerce' },
    { slug: 'creators', label: 'Creators', to: '/solutions/creators' },
    { slug: 'coaches', label: 'Coaches', to: '/solutions/coaches' },
    { slug: 'agencies', label: 'Agencies', to: '/solutions/agencies' },
    { slug: 'local-businesses', label: 'Local Businesses', to: '/solutions/local-businesses' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-6 pt-10 pb-2">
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
  );
};

export const SolutionPage: React.FC<{ slug: SolutionSlug }> = ({ slug }) => {
  const configs: Record<
    SolutionSlug,
    {
      audience: string;
      icon: React.ReactNode;
      title: string;
      problem: string;
      scenarioTitle: string;
      steps: { role: string; text: string }[];
      pains: string[];
      setup: string[];
      features: { label: string; to: string }[];
    }
  > = {
    ecommerce: {
      audience: 'E-Commerce & Retail',
      icon: <ShoppingBag size={15} />,
      title: 'Answer product questions while buyers are ready',
      problem: 'Shoppers reply to Stories and Reels asking about sizing, stock, or shipping—and move on if nobody answers for hours.',
      scenarioTitle: 'Story Reply → Product Answer → Human Handoff',
      steps: [
        { role: 'Buyer (Story Reply)', text: 'Hi! Is the linen set still available in Medium, and do you ship to Mumbai?' },
        { role: 'Flazly AI (from Knowledge Base)', text: 'Yes, Medium is in stock and we ship across India! Want me to share the product link or notify our team?' },
        { role: 'CRM & Inbox', text: 'Email captured & thread flagged for team follow-up if custom sizing is requested.' },
      ],
      pains: [
        'Repeated DMs about sizes, pricing, and delivery timelines',
        'Story replies missing context when buyers ask "How much is this?"',
        'Support teams overwhelmed during product drops or sales',
      ],
      setup: [
        'Upload your product catalog or policy PDFs to Knowledge Base',
        'Enable Story-reply OCR so Flazly reads product names from story media',
        'Use one-click human takeover for custom order requests',
      ],
      features: [
        { label: 'AI Agent & Knowledge Base', to: '/features/ai-agent' },
        { label: 'Smart Inbox', to: '/features/smart-inbox' },
        { label: 'Automations & Story Replies', to: '/features/automations' },
      ],
    },
    creators: {
      audience: 'Creators',
      icon: <Sparkles size={15} />,
      title: 'Send the link to everyone who asks',
      problem: 'When a Reel takes off, manually replying to hundreds of "Link please!" comments takes hours.',
      scenarioTitle: 'Reel Keyword Comment → Private DM → Lead Tagged',
      steps: [
        { role: 'Follower (Reel Comment)', text: 'GUIDE' },
        { role: 'Flazly Comment-to-DM', text: 'Hey! Thanks for commenting—here is the link to the full guide you asked for.' },
        { role: 'CRM & Broadcasts', text: 'Follower tagged in Leads and eligible for future segmented Broadcasts.' },
      ],
      pains: [
        'Commenters waiting hours for a DM with your guide, preset, or link',
        'Public comment threads filling up with unanswered requests',
        'No organized list of followers who requested resources',
      ],
      setup: [
        'Create a Comment-to-DM trigger with your keyword (e.g. "GUIDE" or "LINK")',
        'Set your private DM message and optional public comment reply',
        'Follow up with eligible contacts later via Broadcasts',
      ],
      features: [
        { label: 'Automations & Comment-to-DM', to: '/features/automations' },
        { label: 'Lead Capture & Integrations', to: '/features/leads' },
        { label: 'Broadcasts', to: '/features/broadcasts' },
      ],
    },
    coaches: {
      audience: 'Coaches & Consultants',
      icon: <MessageCircle size={15} />,
      title: 'Qualify enquiries before the call',
      problem: 'You spend time answering the same discovery questions in DMs before knowing if someone is a good fit.',
      scenarioTitle: 'DM Enquiry → Email Capture → Booking Link',
      steps: [
        { role: 'Prospect (DM)', text: 'Hey, I want to know more about your 1-on-1 coaching program and pricing.' },
        { role: 'Flazly AI', text: 'Happy to help! Could you share your email and goal so I can send the details and booking link?' },
        { role: 'CRM Sync', text: 'Email & goal saved to Leads and synced to Google Sheets / HubSpot.' },
      ],
      pains: [
        'Back-and-forth DMs just to collect an email or explain pricing',
        'Unqualified leads booking slots without context',
        'Manually copying Instagram handles and emails into spreadsheets',
      ],
      setup: [
        'Add your program details and booking link to Knowledge Base & Facts',
        'Configure Playbook triggers to ask qualifying questions',
        'Connect Google Sheets or HubSpot to sync new qualified leads',
      ],
      features: [
        { label: 'Lead Capture & Integrations', to: '/features/leads' },
        { label: 'AI Agent & Knowledge Base', to: '/features/ai-agent' },
        { label: 'Smart Inbox', to: '/features/smart-inbox' },
      ],
    },
    agencies: {
      audience: 'Agencies',
      icon: <Users size={15} />,
      title: 'Run lead capture for several accounts',
      problem: 'Managing DMs, comments, and lead exports across multiple client Instagram accounts gets messy fast.',
      scenarioTitle: 'Multi-Account Connections → Team Seats → CRM Exports',
      steps: [
        { role: 'Connected Accounts', text: 'Connect up to 3 Instagram accounts on Pro, or unlimited accounts on Business.' },
        { role: 'Team Inbox', text: 'Assign 3–5 team seats so account managers handle live escalations while owners keep billing/settings.' },
        { role: 'Client Reporting', text: 'Track captured leads, replies, and pipeline stages per workspace.' },
      ],
      pains: [
        'Switching phones or browsers to reply to client accounts',
        'Keeping brand tone consistent across different businesses',
        'Giving staff inbox access without exposing workspace billing',
      ],
      setup: [
        'Connect Instagram Professional accounts via Meta OAuth',
        'Invite account managers as team seats (3 on Pro, 5 on Business)',
        'Configure Knowledge Base facts and comment triggers per workspace',
      ],
      features: [
        { label: 'Smart Inbox', to: '/features/smart-inbox' },
        { label: 'Lead Capture & Integrations', to: '/features/leads' },
        { label: 'Pricing Plans', to: '/pricing' },
      ],
    },
    'local-businesses': {
      audience: 'Local Businesses',
      icon: <MapPin size={15} />,
      title: 'Reply after closing time',
      problem: 'Customers message after hours asking about location, timings, or appointments and book somewhere else by morning.',
      scenarioTitle: 'After-Hours DM → Instant Info → Contact Capture',
      steps: [
        { role: 'Customer (10:30 PM DM)', text: 'Are you open on Sundays, and where are you located?' },
        { role: 'Flazly AI', text: 'We are open Sundays 10 AM – 7 PM at our studio. Share your phone number if you would like us to confirm a slot!' },
        { role: 'Morning Handoff', text: 'Phone number saved in Leads and ready for your front desk at opening.' },
      ],
      pains: [
        'Missed evening and weekend DMs about store hours, pricing, or directions',
        'No phone number or email captured for morning staff follow-up',
        'Spam comments sitting on local promotional posts',
      ],
      setup: [
        'Add store hours, address, and services as Business Facts',
        'Enable automatic contact detail capture in DMs',
        'Review Smart Inbox and Comments Manager each morning',
      ],
      features: [
        { label: 'AI Agent & Knowledge Base', to: '/features/ai-agent' },
        { label: 'Lead Capture & Integrations', to: '/features/leads' },
        { label: 'How It Works', to: '/how-it-works' },
      ],
    },
  };

  const cfg = configs[slug];

  return (
    <MarketingLayout title={`${cfg.audience} — Flazly`} description={cfg.problem}>
      <SolutionNavStrip current={slug} />

      <section className="py-12 px-6 max-w-6xl mx-auto grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6">
          <Reveal immediate y={8} className="mb-4">
            <span className="lp-eyebrow inline-flex items-center gap-2">
              {cfg.icon} {cfg.audience}
            </span>
          </Reveal>
          <RevealText as="h1" immediate delay={0.08} className="text-[34px] sm:text-[46px] font-bold tracking-tight mb-4 text-balance">
            {cfg.title}
          </RevealText>
          <Reveal as="p" immediate delay={0.18} className="text-base sm:text-lg text-[#535479] leading-relaxed mb-7">
            {cfg.problem}
          </Reveal>
          <div className="flex flex-wrap gap-3">
            <Link to="/signup" className="btn-premium-cta px-7 py-3 text-[15px] inline-flex items-center gap-2">
              Start Free 14-Day Trial <ArrowRight size={16} />
            </Link>
            <Link to="/contact" className="lp-btn-secondary px-7 py-3 text-[15px]">
              Book A Demo
            </Link>
          </div>
        </div>

        {/* Distinct dark-mode conversation simulator per audience */}
        <div className="mockup-dark lg:col-span-6 rounded-2xl bg-[#0B1020] text-white p-6 sm:p-7 space-y-4 shadow-xl">
          <div className="text-xs font-bold uppercase tracking-wider text-[#38BDF8]">
            {cfg.scenarioTitle}
          </div>
          {cfg.steps.map((s, idx) => (
            <div
              key={s.role}
              className={`rounded-xl p-4 text-sm ${
                idx === 1
                  ? 'bg-[#1463FF] !text-white'
                  : 'bg-white/5 border border-white/10 text-zinc-200'
              }`}
            >
              <span className="block text-[11px] font-semibold uppercase opacity-75 mb-1">{s.role}</span>
              {s.text}
            </div>
          ))}
        </div>
      </section>

      <section className="py-8 px-6 max-w-6xl mx-auto grid md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-[#E8EBF4] bg-white p-6 space-y-3">
          <h2 className="text-lg font-semibold text-[#0E0B3D]">Challenges this solves</h2>
          <ul className="space-y-2.5">
            {cfg.pains.map((p) => (
              <li key={p} className="text-sm text-[#535479] flex items-start gap-2">
                <CheckCircle2 size={15} className="text-[#1463FF] shrink-0 mt-0.5" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-[#E8EBF4] bg-[#F7F9FC] p-6 space-y-3">
          <h2 className="text-lg font-semibold text-[#0E0B3D]">How to set it up</h2>
          <ol className="space-y-2 list-decimal pl-5 text-sm text-[#535479]">
            {cfg.setup.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      </section>

      <section className="py-4 px-6 max-w-6xl mx-auto">
        <div className="grid sm:grid-cols-3 gap-4">
          {cfg.features.map((f) => (
            <Link
              key={f.to}
              to={f.to}
              className="flex items-center justify-between rounded-2xl border border-[#E8EBF4] bg-white px-5 py-4 text-sm font-semibold text-[#0E0B3D] hover:border-[#1463FF] transition-colors"
            >
              <span>{f.label}</span>
              <ArrowRight size={15} className="text-[#1463FF]" />
            </Link>
          ))}
        </div>
      </section>

      <PageCTA
        title={`Built for ${cfg.audience}`}
        description="Connect your Instagram Professional account and test your first workflow in minutes."
      />
    </MarketingLayout>
  );
};

export default SolutionPage;
