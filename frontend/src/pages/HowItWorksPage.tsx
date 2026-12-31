import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import MarketingLayout from '../components/MarketingLayout';
import { HowItWorksSection } from './landing/HowItWorksSection';
import { WorkflowSimulation } from './landing/WorkflowSimulation';
import PageCTA from '../components/PageCTA';
import { Reveal, RevealText } from '../components/motion/Reveal';

const TERRA_EASE = [0.16, 1, 0.3, 1] as const;

const ONBOARDING_STEPS = [
  { num: '01', title: 'Connect Instagram via Meta OAuth', body: 'Sign in with Facebook, pick the Page linked to your Instagram Professional account, and grant the approved permissions.' },
  { num: '02', title: 'Train your Knowledge Base', body: 'Upload PDFs, text files, FAQ pairs, or business facts so replies match your actual products and policies.' },
  { num: '03', title: 'Set Comment & DM triggers', body: 'Configure post/reel keyword triggers, story-reply handling, and playbook sequences.' },
  { num: '04', title: 'Review & take over in Smart Inbox', body: 'Watch live conversations and pause AI autopilot in one click whenever a human reply is needed.' },
  { num: '05', title: 'Sync leads to your CRM', body: 'Export captured emails, phones, and lead stages to Google Sheets, HubSpot, or webhooks.' },
];

const HowItWorksPage: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <MarketingLayout
      title="How It Works — Flazly"
      description="Connect your Instagram Professional account via Meta OAuth, upload your Knowledge Base, set triggers, and let Flazly qualify leads automatically."
    >
      <section className="pt-8 pb-8 md:pt-12 px-4 sm:px-6 max-w-6xl mx-auto">
        <div className="fz-hero-slab px-6 py-10 sm:px-10 md:px-12 md:py-14 text-center">
          <Reveal immediate y={8} className="mb-3">
            <span className="lp-eyebrow">Workflow</span>
          </Reveal>
          <RevealText
            as="h1"
            immediate
            delay={0.08}
            className="text-[36px] sm:text-[48px] lg:text-[54px] font-bold tracking-tight text-[#0A0A0A] mb-5 text-balance leading-[1.06]"
          >
            From first DM to <span className="fz-sticker">saved lead</span>
          </RevealText>
          <Reveal as="p" immediate delay={0.18} className="text-base sm:text-lg text-[#57564F] max-w-2xl mx-auto mb-8 leading-relaxed">
            Connect Instagram via official Meta OAuth, train the AI on your documents, set comment or DM triggers, and step into the inbox whenever a human reply matters.
          </Reveal>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link to="/signup" className="btn-premium-cta px-7 py-3.5 text-[15px] font-bold inline-flex items-center gap-2">
              Start Free 14-Day Trial <ArrowRight size={16} />
            </Link>
            <Link to="/help" className="lp-btn-secondary px-7 py-3.5 text-[15px]">
              Read Setup Guide
            </Link>
          </div>
        </div>
      </section>

      <section className="py-6 max-w-6xl mx-auto px-4 sm:px-6">
        <WorkflowSimulation />
      </section>

      {/* Interactive 5-Step Walkthrough */}
      <section className="py-14 max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <Reveal as="span" y={8} className="lp-eyebrow">Onboarding</Reveal>
            <RevealText as="h2" className="lp-title text-2xl md:text-4xl font-bold text-[#0A0A0A] mt-2">
              Five steps to go live
            </RevealText>
          </div>
          <p className="text-sm text-[#57564F]">Click any step below to inspect its action.</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {ONBOARDING_STEPS.map((s, idx) => {
            const isSelected = activeStep === idx;
            return (
              <motion.button
                key={s.num}
                type="button"
                onClick={() => setActiveStep(idx)}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.25, ease: TERRA_EASE }}
                className={`rounded-[22px] border p-5 text-left transition-colors cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'mockup-dark bg-[#0A0A0A] text-white border-[#0A0A0A] ring-2 ring-[#FDE351] shadow-xl'
                    : 'bg-white border-[#E4DFD3] text-[#0A0A0A] hover:border-[#0A0A0A]/30'
                }`}
              >
                <div>
                  <span
                    className={`inline-flex px-2.5 py-0.5 rounded-full font-mono text-[11px] font-bold mb-3 ${
                      isSelected
                        ? 'bg-[#FDE351] text-[#0A0A0A]'
                        : 'bg-[#F4F1EA] text-[#0A0A0A]'
                    }`}
                  >
                    {s.num}
                  </span>
                  <h3 className={`text-sm font-bold mb-2 ${isSelected ? 'text-white' : 'text-[#0A0A0A]'}`}>
                    {s.title}
                  </h3>
                </div>
                <p className={`text-xs leading-relaxed ${isSelected ? 'text-white/75' : 'text-[#57564F]'}`}>
                  {s.body}
                </p>
              </motion.button>
            );
          })}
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
