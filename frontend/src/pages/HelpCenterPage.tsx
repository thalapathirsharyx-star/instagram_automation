import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Check, LifeBuoy, ShieldCheck, Wrench } from 'lucide-react';
import MarketingLayout from '../components/MarketingLayout';
import { Reveal, RevealText } from '../components/motion/Reveal';

const TERRA_EASE = [0.16, 1, 0.3, 1] as const;

const SETUP_STEPS = [
  {
    step: '1. Switch to an Instagram Professional account',
    detail: 'In the Instagram mobile app, open Settings → Account type and switch to Business or Creator.',
  },
  {
    step: '2. Link a Facebook Page',
    detail: 'Go to Edit profile → Public business information → Page and link the Facebook Page you manage.',
  },
  {
    step: '3. Allow access to messages',
    detail: 'Open Instagram Settings → Privacy → Messages and toggle on "Allow access to messages".',
  },
  {
    step: '4. Connect inside Flazly',
    detail: 'Open Instagram connection in your Flazly sidebar, click Connect with Facebook, and approve all requested permissions.',
  },
];

const HelpCenterPage: React.FC = () => {
  const [checked, setChecked] = useState<boolean[]>([true, false, false, false]);

  const toggleStep = (idx: number) => {
    setChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  const completedCount = checked.filter(Boolean).length;
  const pct = (completedCount / SETUP_STEPS.length) * 100;

  return (
    <MarketingLayout
      title="Help Center — Flazly"
      description="Step-by-step setup guide for connecting your Instagram Professional account, troubleshooting webhooks, and contacting Flazly support."
    >
      <section className="pt-8 pb-8 md:pt-12 px-4 sm:px-6 max-w-6xl mx-auto">
        <div className="fz-hero-slab px-6 py-10 sm:px-10 text-center">
          <Reveal immediate y={8} className="mb-3">
            <span className="lp-eyebrow">Help Center</span>
          </Reveal>
          <RevealText as="h1" immediate delay={0.08} className="text-[36px] sm:text-[48px] font-bold tracking-tight text-[#0A0A0A] mb-4 leading-[1.06]">
            Setup guides &amp; <span className="fz-sticker">troubleshooting</span>
          </RevealText>
          <Reveal as="p" immediate delay={0.18} className="text-base sm:text-lg text-[#57564F] max-w-2xl mx-auto">
            Everything you need to connect your Instagram account, configure automations, and resolve Meta permission issues.
          </Reveal>
        </div>
      </section>

      <section className="pb-20 px-6 max-w-6xl mx-auto space-y-10">
        {/* Interactive Instagram Connection Checklist */}
        <div className="rounded-[28px] border border-[#E4DFD3] bg-[#FAF8F2] p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
            <h2 className="text-xl font-bold text-[#0A0A0A] flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-[#0A0A0A] mockup-dark text-[#FDE351] flex items-center justify-center shrink-0">
                <BookOpen size={17} />
              </span>
              Instagram Connection Checklist
            </h2>

            <div className="flex items-center gap-3 min-w-[180px]">
              <div className="flex-1 h-2 rounded-full bg-[#ECE8DE] overflow-hidden">
                <motion.div
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.4, ease: TERRA_EASE }}
                  className="h-full rounded-full bg-[#0A0A0A]"
                />
              </div>
              <span className="font-mono text-xs font-bold text-[#0A0A0A] shrink-0">
                {completedCount}/4 ready
              </span>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {SETUP_STEPS.map((item, idx) => {
              const isDone = checked[idx];
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => toggleStep(idx)}
                  aria-pressed={isDone}
                  className={`rounded-2xl p-5 border text-left transition-all cursor-pointer flex items-start gap-3.5 ${
                    isDone
                      ? 'bg-white border-[#0A0A0A] ring-2 ring-[#FDE351] shadow-xs'
                      : 'bg-white/80 border-[#E4DFD3] hover:bg-white'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                      isDone
                        ? 'bg-[#FDE351] border-[#D8B020] text-[#0A0A0A]'
                        : 'bg-[#F4F1EA] border-[#E4DFD3] text-transparent'
                    }`}
                  >
                    <Check size={13} strokeWidth={3} />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#0A0A0A] mb-1">{item.step}</h3>
                    <p className="text-sm text-[#57564F] leading-relaxed">{item.detail}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3 Pastel/Clean Support Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="fz-clay-card is-mint text-[#0A0A0A]">
            <div>
              <div className="w-10 h-10 rounded-xl bg-white/85 flex items-center justify-center mb-4">
                <Wrench size={18} />
              </div>
              <h3 className="text-lg font-bold mb-2">DMs or comments not arriving?</h3>
              <p className="text-sm opacity-85 leading-relaxed mb-5">
                Reconnect from Instagram connection in the sidebar and approve every permission Facebook asks for, and ensure &ldquo;Allow access to messages&rdquo; is enabled in Instagram.
              </p>
            </div>
            <Link to="/faq" className="text-xs font-bold inline-flex items-center gap-1.5 underline decoration-2 underline-offset-4">
              Read FAQ <ArrowRight size={14} />
            </Link>
          </div>

          <div className="fz-clay-card is-amber text-[#0A0A0A]">
            <div>
              <div className="w-10 h-10 rounded-xl bg-white/85 flex items-center justify-center mb-4">
                <ShieldCheck size={18} />
              </div>
              <h3 className="text-lg font-bold mb-2">Security &amp; Data Deletion</h3>
              <p className="text-sm opacity-85 leading-relaxed mb-5">
                Learn how Meta OAuth tokens are encrypted at rest and how to revoke access or request workspace deletion.
              </p>
            </div>
            <Link to="/data-deletion" className="text-xs font-bold inline-flex items-center gap-1.5 underline decoration-2 underline-offset-4">
              Data Deletion guide <ArrowRight size={14} />
            </Link>
          </div>

          <div className="fz-clay-card is-violet text-[#0A0A0A]">
            <div>
              <div className="w-10 h-10 rounded-xl bg-white/85 flex items-center justify-center mb-4">
                <LifeBuoy size={18} />
              </div>
              <h3 className="text-lg font-bold mb-2">Need direct help?</h3>
              <p className="text-sm opacity-85 leading-relaxed mb-5">
                Reach our team directly or request a live walkthrough of your Instagram workflow.
              </p>
            </div>
            <Link to="/contact" className="text-xs font-bold inline-flex items-center gap-1.5 underline decoration-2 underline-offset-4">
              Contact &amp; Demo <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
};

export default HelpCenterPage;
