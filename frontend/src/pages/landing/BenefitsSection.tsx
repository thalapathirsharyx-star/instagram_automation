import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Check, Sparkles } from 'lucide-react';
import { Reveal, RevealText } from '../../components/motion/Reveal';

const TERRA_EASE = [0.16, 1, 0.3, 1] as const;

const TYPE_PROMPTS = [
  { query: 'Is the linen set in stock in Medium?', badge: 'Catalog PDF match' },
  { query: 'Commented "GUIDE" on latest Reel', badge: 'Auto-DM link sent' },
  { query: 'Do you ship orders to Mumbai?', badge: 'FAQ match ready' },
];

export const BenefitsSection: React.FC = () => {
  const gridRef = useRef<HTMLDivElement>(null);
  const inView = useInView(gridRef, { once: true, amount: 0.05 });
  const isLiveInView = useInView(gridRef, { amount: 0.15 });
  const reduceMotion = useReducedMotion();
  const visible = Boolean(inView || reduceMotion);

  const [promptIdx, setPromptIdx] = useState(0);
  const [typedLen, setTypedLen] = useState(reduceMotion ? TYPE_PROMPTS[0].query.length : 0);
  const [pausedByHuman, setPausedByHuman] = useState(false);

  // Terra Card 01 typewriter loop
  useEffect(() => {
    const full = TYPE_PROMPTS[promptIdx].query;
    if (reduceMotion) {
      setTypedLen(full.length);
      return;
    }
    if (!isLiveInView) return;

    if (typedLen < full.length) {
      const t = setTimeout(() => setTypedLen((n) => n + 1), 38);
      return () => clearTimeout(t);
    }

    const hold = setTimeout(() => {
      setPromptIdx((i) => (i + 1) % TYPE_PROMPTS.length);
      setTypedLen(0);
    }, 2200);
    return () => clearTimeout(hold);
  }, [typedLen, promptIdx, isLiveInView, reduceMotion]);

  const currentPrompt = TYPE_PROMPTS[promptIdx];

  return (
    <section className="py-20 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <Reveal as="span" y={10} className="lp-eyebrow">Why Flazly</Reveal>
            <RevealText as="h2" className="lp-title text-3xl md:text-5xl font-bold tracking-tight text-[#0A0A0A] mt-2">
              Three pillars that turn DMs into pipeline
            </RevealText>
          </div>
          <Reveal as="p" delay={0.1} className="text-sm md:text-base text-[#57564F] max-w-md">
            Built to answer accurately from your material, capture contact details, and stay out of your team’s way.
          </Reveal>
        </div>

        {/* Terra 3-Card Choreography: 0ms, 90ms, 180ms stagger, y: 28 -> 0, [0.16, 1, 0.3, 1] */}
        <div ref={gridRef} className="grid md:grid-cols-3 gap-6">
          {/* Card 01: Mint — Live Typewriter Input */}
          <motion.article
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 28 }}
            animate={visible ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.55, delay: 0, ease: TERRA_EASE }}
            className="fz-clay-card is-mint text-[#0A0A0A] min-h-[345px]"
          >
            <div>
              <div className="flex items-center justify-between gap-3 mb-5">
                <span className="font-mono text-2xl font-bold tracking-tight text-[#0A0A0A]/35">
                  01
                </span>
                <span className="rounded-xl bg-white/85 border border-black/10 px-3 py-1 font-mono text-[10.5px] font-bold uppercase tracking-widest text-[#0A0A0A]">
                  Autopilot
                </span>
              </div>

              <div className="rounded-2xl bg-white/90 border border-black/8 p-3.5 shadow-xs mb-6 space-y-2.5">
                <div className="rounded-xl bg-white border border-black/8 px-3 py-2 text-xs font-medium text-[#0A0A0A] min-h-[34px] flex items-center">
                  <span className="truncate">
                    {currentPrompt.query.slice(0, typedLen)}
                    {!reduceMotion && (
                      <span className="inline-block w-[1.5px] h-3.5 bg-[#0A0A0A] ml-0.5 align-middle animate-pulse" />
                    )}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                  <span className="inline-flex items-center gap-1.5 text-[#0A0A0A]">
                    <span className="w-4 h-4 rounded-md bg-[#FDE351] border border-[#D8B020] flex items-center justify-center text-[10px]">
                      +
                    </span>
                    {currentPrompt.badge}
                  </span>
                  <span className="inline-flex items-center gap-1 text-emerald-800">
                    <Check size={11} strokeWidth={3} /> 24/7
                  </span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-bold tracking-tight leading-snug mb-2">
                Never miss a warm DM or story reply
              </h3>
              <p className="text-sm leading-relaxed opacity-85">
                Respond across direct messages, post/reel comment keywords, and story mentions while buyer intent is highest.
              </p>
            </div>
          </motion.article>

          {/* Card 02: Yellow/Amber — Animated Knowledge Curve & Match Node */}
          <motion.article
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 28 }}
            animate={visible ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.55, delay: 0.09, ease: TERRA_EASE }}
            className="fz-clay-card is-amber text-[#0A0A0A] min-h-[345px]"
          >
            <div>
              <div className="flex items-center justify-between gap-3 mb-5">
                <span className="font-mono text-2xl font-bold tracking-tight text-[#0A0A0A]/35">
                  02
                </span>
                <span className="rounded-xl bg-white/85 border border-black/10 px-3 py-1 font-mono text-[10.5px] font-bold uppercase tracking-widest text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white transition-colors">
                  Knowledge
                </span>
              </div>

              <div className="rounded-2xl bg-white/85 border border-black/8 p-3.5 shadow-xs mb-6">
                <div className="flex items-center justify-between text-[10.5px] font-mono text-[#57564F] mb-2">
                  <span>Story OCR + Docs</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                    MATCHED
                  </span>
                </div>
                <svg viewBox="0 0 220 56" className="w-full h-12 overflow-visible" aria-hidden="true">
                  <line x1="145" y1="6" x2="145" y2="52" stroke="#0A0A0A" strokeOpacity="0.2" strokeDasharray="3 3" />
                  <motion.path
                    d="M 4 38 C 48 36, 86 30, 122 28 C 138 27, 142 16, 152 15 C 172 13, 198 12, 216 12"
                    fill="none"
                    stroke="#0A0A0A"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    initial={reduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
                    animate={visible ? { pathLength: 1 } : undefined}
                    transition={{ duration: 0.95, delay: 0.25, ease: TERRA_EASE }}
                  />
                  <motion.circle
                    cx="145"
                    cy="19"
                    r="5"
                    fill="#E8693C"
                    stroke="#0A0A0A"
                    strokeWidth="1.5"
                    animate={reduceMotion ? undefined : { scale: [1, 1.3, 1] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                  />
                </svg>
                <div className="flex items-center justify-between text-[10.5px] font-mono text-[#57564F] pt-1">
                  <span>Catalog.pdf · FAQ · Story image</span>
                  <Sparkles size={12} className="text-[#0A0A0A]" />
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-bold tracking-tight leading-snug mb-2">
                Replies trained on your own docs
              </h3>
              <p className="text-sm leading-relaxed opacity-85">
                Upload PDFs, text files, FAQ overrides, and business facts—plus Story-reply OCR so Flazly knows which product buyers asked about.
              </p>
            </div>
          </motion.article>

          {/* Card 03: Violet — Interactive Bars + Click-to-Toggle Human Takeover */}
          <motion.article
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 28 }}
            animate={visible ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.55, delay: 0.18, ease: TERRA_EASE }}
            className="fz-clay-card is-violet text-[#0A0A0A] min-h-[345px]"
          >
            <div>
              <div className="flex items-center justify-between gap-3 mb-5">
                <span className="font-mono text-2xl font-bold tracking-tight text-[#0A0A0A]/35">
                  03
                </span>
                <span className="rounded-xl bg-white/85 border border-black/10 px-3 py-1 font-mono text-[10.5px] font-bold uppercase tracking-widest text-[#0A0A0A]">
                  Takeover
                </span>
              </div>

              <button
                type="button"
                onClick={() => setPausedByHuman((v) => !v)}
                aria-pressed={pausedByHuman}
                className="w-full rounded-2xl bg-white/90 border border-black/8 p-3.5 shadow-xs mb-6 text-left cursor-pointer hover:bg-white transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded-md bg-black/8 font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                      AI
                    </span>
                    <div className="flex-1 h-4 rounded-md bg-black/8 overflow-hidden">
                      <motion.div
                        animate={{ width: pausedByHuman ? '22%' : '82%' }}
                        transition={{ duration: 0.45, ease: TERRA_EASE }}
                        className="h-full rounded-md bg-black/22"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded-md bg-[#0A0A0A] font-mono text-[9px] font-bold text-white mockup-dark flex items-center justify-center shrink-0">
                      YOU
                    </span>
                    <div className="flex-1 h-4 rounded-md bg-black/8 overflow-hidden">
                      <motion.div
                        animate={{ width: pausedByHuman ? '92%' : '36%' }}
                        transition={{ duration: 0.45, ease: TERRA_EASE }}
                        className="h-full rounded-md bg-[#0A0A0A]"
                      />
                    </div>
                    <span className="rounded-md bg-[#FDE351] border border-[#D8B020] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-[#0A0A0A] shrink-0">
                      {pausedByHuman ? 'Human' : 'Auto'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-[10.5px] font-mono text-[#57564F] mt-2.5 pt-2 border-t border-black/8">
                  <span>{pausedByHuman ? 'AI paused cleanly' : 'Click to pause AI'}</span>
                  <span className="font-semibold text-[#0A0A0A]">Toggle state</span>
                </div>
              </button>
            </div>

            <div>
              <h3 className="text-xl font-bold tracking-tight leading-snug mb-2">
                One-click human takeover anytime
              </h3>
              <p className="text-sm leading-relaxed opacity-85">
                Pause AI automation immediately when a team member steps into the Smart Inbox, and resume autopilot whenever ready.
              </p>
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  );
};

export default BenefitsSection;
