import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, Play, ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import { Reveal, RevealText } from '../../components/motion/Reveal';

const SCENARIOS = [
  {
    id: 'story',
    chip: 'Size & shipping?',
    handle: '@maya.designs',
    source: 'Story Reply · Linen Set',
    customer: 'Is the linen set still in stock in Medium, and do you ship to Mumbai?',
    reply: 'Yes! Medium is in stock and we ship across India. Share your email if you want the checkout link!',
    tag: 'Story OCR + Knowledge Base',
  },
  {
    id: 'comment',
    chip: 'Comment: GUIDE',
    handle: '@arjun.creates',
    source: 'Reel Comment Trigger',
    customer: 'Commented "GUIDE" on your latest Reel',
    reply: 'Hey Arjun! Thanks for commenting — here is the link to the full guide you asked for.',
    tag: 'Comment-to-DM Sent',
  },
  {
    id: 'booking',
    chip: 'Book a call?',
    handle: '@neha.studio',
    source: 'Direct Message',
    customer: 'Interested in your Pro setup for 3 accounts. Can we hop on a quick call?',
    reply: 'Happy to help! Drop your work email and I will send our booking link right away.',
    tag: 'Lead Captured · Handoff Ready',
  },
] as const;

export const HeroSection: React.FC = () => {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<(typeof SCENARIOS)[number]['id']>('story');
  const [paused, setPaused] = useState(false);
  const [showTyping, setShowTyping] = useState(false);
  const scenario = SCENARIOS.find((s) => s.id === activeId) ?? SCENARIOS[0];

  // Auto-cycle scenarios when the visitor is not hovering or interacting
  useEffect(() => {
    if (paused || reduceMotion) return;
    const id = setInterval(() => {
      setActiveId((prev) => {
        const idx = SCENARIOS.findIndex((s) => s.id === prev);
        return SCENARIOS[(idx + 1) % SCENARIOS.length].id;
      });
    }, 5200);
    return () => clearInterval(id);
  }, [paused, reduceMotion]);

  // Brief typing-dot beat before each AI reply slides into place
  useEffect(() => {
    if (reduceMotion) {
      setShowTyping(false);
      return;
    }
    setShowTyping(true);
    const t = setTimeout(() => setShowTyping(false), 620);
    return () => clearTimeout(t);
  }, [activeId, reduceMotion]);

  const handleSelectScenario = (id: (typeof SCENARIOS)[number]['id']) => {
    setPaused(true);
    setActiveId(id);
  };

  return (
    <section className="relative pt-8 pb-12 md:pt-12 md:pb-16 px-4 sm:px-6 z-10">
      <div className="fz-hero-slab max-w-6xl mx-auto px-6 py-12 sm:px-10 md:px-12 md:py-16">
        {/* Decorative floating glass edge chips from Traffo */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.15 }}
          className="fz-glass-pill -top-4 left-6 hidden md:inline-flex"
        >
          <ShieldCheck size={14} className="text-[#0A0A0A]" />
          <span>Meta-Approved App · Official Graph API</span>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.25 }}
          className="fz-glass-pill -top-4 right-8 hidden lg:inline-flex"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>DMs · Comments · Story Replies</span>
        </motion.div>

        <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left: Headline, CTAs with dashed corner-dot frame, trust items */}
          <div className="lg:col-span-6 text-left">
            <Reveal immediate y={8} className="mb-4 select-none">
              <span className="lp-eyebrow text-[#57564F]">
                <Sparkles size={13} className="text-[#0A0A0A]" /> AI Instagram Sales Agent &amp; CRM
              </span>
            </Reveal>

            <RevealText
              as="h1"
              immediate
              delay={0.08}
              stagger={0.05}
              className="text-[36px] sm:text-[50px] lg:text-[56px] font-bold leading-[1.06] tracking-tight text-[#0A0A0A] mb-5 text-balance"
            >
              Turn Instagram DMs Into <span className="fz-sticker">Qualified Leads</span> Automatically
            </RevealText>

            <Reveal
              as="p"
              immediate
              delay={0.25}
              className="text-base sm:text-[17px] text-[#57564F] leading-relaxed mb-7 max-w-xl"
            >
              Flazly responds to DMs, story replies, and reel comments using your own Knowledge Base, captures buyer details into your CRM, and pauses the moment your team steps in.
            </Reveal>

            {/* Primary CTA wrapped in Traffo's dashed corner-dot frame */}
            <Reveal immediate delay={0.35} className="flex flex-wrap items-center gap-3">
              <div className="fz-dot-frame rounded-2xl">
                <span className="fz-line is-h is-top" aria-hidden="true" />
                <span className="fz-line is-h is-bottom" aria-hidden="true" />
                <span className="fz-line is-v is-left" aria-hidden="true" />
                <span className="fz-line is-v is-right" aria-hidden="true" />
                <span className="fz-corner-dot tl" aria-hidden="true" />
                <span className="fz-corner-dot tr" aria-hidden="true" />
                <span className="fz-corner-dot bl" aria-hidden="true" />
                <span className="fz-corner-dot br" aria-hidden="true" />
                <button
                  onClick={() => navigate('/signup')}
                  className="btn-premium-cta whitespace-nowrap px-7 py-3.5 text-[15px] font-bold inline-flex items-center gap-2 group cursor-pointer"
                >
                  <span>Start Free 14-Day Trial</span>
                  <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </div>

              <a
                href="#demo"
                className="lp-btn-secondary whitespace-nowrap px-6 py-3.5 text-[15px]"
              >
                <Play size={14} fill="currentColor" className="text-[#0A0A0A]" />
                <span>Explore Platform</span>
              </a>
            </Reveal>

            <Reveal immediate delay={0.45} y={6} className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-[#57564F] font-medium">
              <span className="inline-flex items-center gap-1.5">
                <Check size={14} className="text-[#0A0A0A]" /> No credit card required
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check size={14} className="text-[#0A0A0A]" /> Meta-Approved OAuth
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check size={14} className="text-[#0A0A0A]" /> Cancel anytime
              </span>
            </Reveal>
          </div>

          {/* Right: 3D-tilted Interactive DM Chat Simulator + floating clay cards */}
          <div
            className="lg:col-span-6 relative fz-chat-perspective"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            {/* Floating clay badge top-left */}
            <motion.div
              animate={reduceMotion ? undefined : { y: [-4, 4, -4] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
              className="fz-float-clay hidden sm:flex items-center gap-2.5 px-3.5 py-2.5 absolute -left-3 top-6 z-20"
            >
              <span className="w-7 h-7 rounded-lg bg-[#DCF5DC] text-emerald-700 flex items-center justify-center">
                <Check size={14} strokeWidth={2.5} />
              </span>
              <div>
                <p className="text-[11px] font-bold text-[#0A0A0A] leading-tight">Lead Captured</p>
                <p className="text-[10px] text-[#57564F]">Email &amp; intent saved</p>
              </div>
            </motion.div>

            {/* Floating clay badge bottom-right */}
            <motion.div
              animate={reduceMotion ? undefined : { y: [4, -4, 4] }}
              transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
              className="fz-float-clay hidden sm:flex items-center gap-2.5 px-3.5 py-2.5 absolute -right-2 -bottom-3 z-20"
            >
              <span className="w-7 h-7 rounded-lg bg-[#F4F1EA] text-[#0A0A0A] flex items-center justify-center">
                <UserCheck size={14} />
              </span>
              <div>
                <p className="text-[11px] font-bold text-[#0A0A0A] leading-tight">1-Click Takeover</p>
                <p className="text-[10px] text-[#57564F]">AI pauses on manual reply</p>
              </div>
            </motion.div>

            <div className="fz-tilt-chat p-4 sm:p-5">
              {/* Chat Header */}
              <div className="rounded-2xl bg-[#0A0A0A] mockup-dark text-white px-4 py-3 flex items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img src="/Light Theme.png" alt="Flazly" className="w-8 h-8 rounded-lg bg-white p-1 shrink-0" />
                  <div className="min-w-0">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={scenario.id}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.22 }}
                      >
                        <p className="text-sm font-bold leading-tight truncate text-white">{scenario.handle}</p>
                        <p className="text-[11px] text-white/70 truncate">{scenario.source}</p>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#FDE351] text-[#0A0A0A] shrink-0">
                  Live Demo
                </span>
              </div>

              {/* Conversation Thread */}
              <div className="space-y-3 min-h-[195px] flex flex-col justify-center px-1">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={scenario.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-3 flex flex-col"
                  >
                    <div className="self-start max-w-[85%] rounded-2xl rounded-bl-sm bg-white border border-[#E4DFD3] px-4 py-2.5 text-sm text-[#0A0A0A] shadow-2xs">
                      {scenario.customer}
                    </div>

                    {showTyping ? (
                      <motion.div
                        key="typing"
                        initial={{ opacity: 0, scale: 0.94 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="self-end rounded-2xl rounded-br-sm bg-[#0A0A0A] mockup-dark text-white px-4 py-3 inline-flex items-center gap-1.5 shadow-sm"
                        aria-label="Flazly typing"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FDE351] animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FDE351] animate-bounce" style={{ animationDelay: '140ms' }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FDE351] animate-bounce" style={{ animationDelay: '280ms' }} />
                      </motion.div>
                    ) : (
                      <motion.div
                        key="reply"
                        initial={{ opacity: 0, y: 8, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className="space-y-2 flex flex-col"
                      >
                        <div className="self-end max-w-[88%] rounded-2xl rounded-br-sm bg-[#0A0A0A] mockup-dark text-white px-4 py-2.5 text-sm shadow-sm">
                          {scenario.reply}
                        </div>
                        <div className="flex items-center justify-between pt-0.5 text-[11px] font-semibold text-emerald-700">
                          <span>✓ {scenario.tag}</span>
                          <span className="text-[#57564F]">Saved to Smart Inbox</span>
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Interactive Prompt Chips */}
              <div className="mt-4 pt-3 border-t border-[#E4DFD3]">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#57564F] mb-2">
                  Try another Instagram scenario:
                </p>
                <div className="flex flex-wrap gap-2">
                  {SCENARIOS.map((item) => {
                    const active = activeId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectScenario(item.id)}
                        className={`relative px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'mockup-dark text-white'
                            : 'bg-white border border-[#E4DFD3] text-[#0A0A0A] hover:border-[#0A0A0A]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="hero-scenario-active"
                            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                            className="absolute inset-0 rounded-full bg-[#0A0A0A] -z-10"
                          />
                        )}
                        <span className="relative z-10">{item.chip}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
