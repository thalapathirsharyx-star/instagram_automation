import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import MarketingLayout from '../components/MarketingLayout';
import { HowItWorksSection } from './landing/HowItWorksSection';
import { WorkflowSimulation } from './landing/WorkflowSimulation';
import PageCTA from '../components/PageCTA';
import { Reveal, RevealText } from '../components/motion/Reveal';

const ONBOARDING_STEPS = [
  { num: '1', title: 'Connect Instagram via Meta OAuth', body: 'Sign in with Facebook, pick the Page linked to your Instagram Professional account, and grant the approved permissions.' },
  { num: '2', title: 'Train your Knowledge Base', body: 'Upload PDFs, text files, FAQ pairs, or business facts so replies match your actual products and policies.' },
  { num: '3', title: 'Set Comment & DM triggers', body: 'Configure post/reel keyword triggers, story-reply handling, and playbook sequences.' },
  { num: '4', title: 'Review & take over in Smart Inbox', body: 'Watch live conversations and pause AI autopilot in one click whenever a human reply is needed.' },
  { num: '5', title: 'Sync leads to your CRM', body: 'Export captured emails, phones, and lead stages to Google Sheets, HubSpot, or webhooks.' },
];

const HowItWorksPage: React.FC = () => {
  return (
    <MarketingLayout
      title="How It Works — Flazly"
      description="Connect your Instagram Professional account via Meta OAuth, upload your Knowledge Base, set triggers, and let Flazly qualify leads automatically."
    >
      <section className="pt-16 pb-10 md:pt-24 md:pb-12 px-6 text-center max-w-4xl mx-auto">
        <Reveal immediate y={8} className="mb-4">
          <span className="lp-eyebrow">Workflow</span>
        </Reveal>
        <RevealText as="h1" immediate delay={0.08} className="text-[36px] sm:text-[48px] lg:text-[54px] font-bold tracking-tight mb-5 text-balance">
          From first DM to <span className="text-headline-gradient">saved lead</span>
        </RevealText>
        <Reveal as="p" immediate delay={0.2} className="text-base sm:text-lg text-[#535479] max-w-2xl mx-auto mb-8 leading-relaxed">
          Connect Instagram via official Meta OAuth, train the AI on your documents, set comment or DM triggers, and step into the inbox whenever a human reply matters.
        </Reveal>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link to="/signup" className="btn-premium-cta px-7 py-3 text-[15px] inline-flex items-center gap-2">
            Start Free 14-Day Trial <ArrowRight size={16} />
          </Link>
          <Link to="/help" className="lp-btn-secondary px-7 py-3 text-[15px]">
            Read Setup Guide
          </Link>
        </div>
      </section>

      <section className="py-8 max-w-6xl mx-auto px-6">
        <WorkflowSimulation />
      </section>

      <section className="py-12 max-w-5xl mx-auto px-6">
        <h2 className="lp-title text-2xl md:text-3xl font-bold text-[#0E0B3D] text-center mb-8">
          Five steps to go live
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {ONBOARDING_STEPS.map((s) => (
            <div key={s.num} className="rounded-2xl border border-[#E8EBF4] bg-white p-5">
              <span className="inline-flex w-7 h-7 items-center justify-center rounded-full bg-[#1463FF]/10 text-xs font-bold text-[#1463FF] mb-3">
                {s.num}
              </span>
              <h3 className="text-sm font-semibold text-[#0E0B3D] mb-1.5">{s.title}</h3>
              <p className="text-xs text-[#535479] leading-relaxed">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      <HowItWorksSection />

      <PageCTA
        title="See it on your own Instagram account"
        description="Start free with 250 automated DMs per month—setup takes under a minute."
      />
    </MarketingLayout>
  );
};

export default HowItWorksPage;
