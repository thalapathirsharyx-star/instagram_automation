import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowRight, Bot, Database, MessageSquare, Plus, Workflow } from 'lucide-react';
import Navbar from '../components/Navbar';
import { SmoothScroll } from '../components/motion/SmoothScroll';
import { Reveal, RevealText } from '../components/motion/Reveal';
import Footer from '../components/Footer';

import { HeroSection } from './landing/HeroSection';
import { TrustStrip } from './landing/TrustStrip';
import { MetricsStrip } from './landing/MetricsStrip';
import { ProblemSection } from './landing/ProblemSection';
import { BenefitsSection } from './landing/BenefitsSection';
import { UseCasesSection } from './landing/UseCasesSection';
import { PricingSection } from './landing/PricingSection';
import { FinalCTASection } from './landing/FinalCTASection';

const FOLDERS = [
  {
    tone: 'tone-ember',
    tabPos: 'pos-0',
    tab: 'AI Agent & Knowledge Base',
    icon: <Bot size={16} />,
    lead: 'Answers customer questions directly from your uploaded PDFs, FAQs, and business facts.',
    metric: 'Pro & Business',
    to: '/features/ai-agent',
    cta: 'Explore AI Agent',
    previewTitle: 'Reply Pipeline',
    previewStatus: 'Active',
    rows: [
      ['1. FAQ Fuzzy Match', 'Exact pin'],
      ['2. Story-Reply OCR', 'Reads image text'],
      ['3. Grounded AI', 'Your docs + tone'],
    ],
  },
  {
    tone: 'tone-sky-h',
    tabPos: 'pos-1',
    tab: 'Automations & Comment-to-DM',
    icon: <Workflow size={16} />,
    lead: 'Trigger private DMs from post/reel keywords, handle story mentions, and moderate comments.',
    metric: 'Up to 4 on Free · Unlimited on Pro',
    to: '/features/automations',
    cta: 'Explore Automations',
    previewTitle: 'Comment Trigger',
    previewStatus: 'Watching',
    rows: [
      ['Reel Keyword', '"GUIDE" → Auto-DM'],
      ['Story Mention', 'Instant thank-you DM'],
      ['Moderation', 'Reply, Hide, Delete'],
    ],
  },
  {
    tone: 'tone-sage-h',
    tabPos: 'pos-2',
    tab: 'Smart Inbox & Human Takeover',
    icon: <MessageSquare size={16} />,
    lead: 'Monitor every DM live and pause AI autopilot in one click whenever a teammate replies.',
    metric: '1 to 5 team seats',
    to: '/features/smart-inbox',
    cta: 'Explore Smart Inbox',
    previewTitle: 'Thread Control',
    previewStatus: 'HUMAN_AGENT',
    rows: [
      ['Autopilot Pause', 'Instant suppression'],
      ['Live Stream', 'Real-time updates'],
      ['Context Menu', 'Right-click / Hold'],
    ],
  },
  {
    tone: 'tone-amber-h',
    tabPos: 'pos-3',
    tab: 'Lead Capture & Broadcasts',
    icon: <Database size={16} />,
    lead: 'Extract emails and phone numbers into your CRM, sync to Sheets/HubSpot, and follow up safely.',
    metric: '25,000 – 75,000 DMs/mo',
    to: '/features/leads',
    cta: 'Explore CRM & Sync',
    previewTitle: 'CRM Pipeline',
    previewStatus: 'Synced',
    rows: [
      ['Captured Fields', 'Email, phone, intent'],
      ['Destinations', 'Google Sheets, HubSpot'],
      ['Broadcasts', 'Eligible contacts only'],
    ],
  },
];

const RAIL_STEPS = [
  { time: 'Minute 1', title: 'Connect Meta OAuth', body: 'Sign in with Facebook and pick your Instagram Professional account—no passwords shared.' },
  { time: 'Minute 2', title: 'Add Knowledge Base', body: 'Upload PDFs, text files, FAQ overrides, and business facts.' },
  { time: 'Minute 3', title: 'Set Triggers', body: 'Enable Comment-to-DM keywords, story-reply rules, and playbooks.' },
  { time: 'Always On', title: 'Monitor & Sync', body: 'Watch leads arrive in Smart Inbox, take over in one click, and export to CRM.' },
];

const HOME_FAQS = [
  {
    q: 'Will Instagram ban my account?',
    a: 'Flazly is a Meta-approved app using the official Meta Graph API and OAuth with approved permissions. Meta’s own account and messaging policies still apply.',
  },
  {
    q: 'Can I manually take over conversations?',
    a: 'Yes. Pause AI autopilot with one click in the Smart Inbox, reply manually, and resume whenever you are ready.',
  },
  {
    q: 'How does Flazly answer product questions?',
    a: 'Upload PDFs, text documents, FAQs, or facts to your Knowledge Base so replies match your own business information.',
  },
  {
    q: 'Do I need a credit card for the trial?',
    a: 'No. Paid plans include a 14-day free trial with no card required, and Free is free forever up to 250 automated DMs/month.',
  },
];

interface FolderItem {
  tone: string;
  tabPos: string;
  tab: string;
  icon: React.ReactNode;
  lead: string;
  metric: string;
  to: string;
  cta: string;
  previewTitle: string;
  previewStatus: string;
  rows: string[][];
}

/** Hearthly stacking folder: scales down & dims smoothly as subsequent folders stack over it,
 *  while its right-hand pipeline card cycles through live steps in view. */
const StackingFolder: React.FC<{
  folder: FolderItem;
  index: number;
  total: number;
  containerRef: React.RefObject<HTMLDivElement | null>;
}> = ({ folder, index, total, containerRef }) => {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.35 });
  const reduceMotion = useReducedMotion();
  const [activeRow, setActiveRow] = useState(0);
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const isLast = index === total - 1;

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });
  const startAt = index / Math.max(total - 1, 1);
  const scale = useTransform(
    scrollYProgress,
    [Math.max(0, startAt - 0.1), 1],
    isLast || reduceMotion ? [1, 1] : [1, 0.94]
  );
  const dimOpacity = useTransform(
    scrollYProgress,
    [Math.max(0, startAt - 0.1), 1],
    isLast || reduceMotion ? [0, 0] : [0, 0.14]
  );

  useEffect(() => {
    if (!inView || reduceMotion || hoveredRow !== null) return;
    const id = setInterval(() => {
      setActiveRow((r) => (r + 1) % folder.rows.length);
    }, 1700);
    return () => clearInterval(id);
  }, [inView, reduceMotion, hoveredRow, folder.rows.length]);

  const litRow = hoveredRow ?? activeRow;

  return (
    <article
      ref={ref}
      style={{ '--i': index } as React.CSSProperties}
      className={`fz-folder fz-folder-wrap ${folder.tone}`}
    >
      <motion.div style={{ scale, originY: 0 }} className="fz-folder-wrap">
        <div className={`fz-folder-tab w-fit ${folder.tabPos}`}>
          {folder.icon}
          <span>{folder.tab}</span>
        </div>
        <div className="fz-folder-body relative overflow-hidden">
          <motion.div
            aria-hidden="true"
            style={{ opacity: dimOpacity }}
            className="pointer-events-none absolute inset-0 bg-[#0A0A0A] z-20"
          />
          <div className="flex flex-col justify-between gap-6 relative z-10">
            <p className="text-2xl sm:text-3xl font-bold tracking-tight leading-snug text-[#0A0A0A]">
              {folder.lead}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#0A0A0A]/75">
                {folder.metric}
              </span>
              <Link
                to={folder.to}
                className="mockup-dark inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold bg-[#0A0A0A] text-white transition-transform hover:-translate-y-0.5"
              >
                {folder.cta} <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          <div className="rounded-2xl p-5 space-y-3 bg-white/90 border border-white/95 text-[#0A0A0A] shadow-sm relative z-10">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#57564F]">
              <span>{folder.previewTitle}</span>
              <span className="inline-flex items-center gap-1.5 text-[#0A0A0A]">
                <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                {folder.previewStatus}
              </span>
            </div>
            <div className="space-y-1.5" onMouseLeave={() => setHoveredRow(null)}>
              {folder.rows.map(([k, v], rowIdx) => {
                const isLit = rowIdx === litRow;
                return (
                  <div
                    key={k}
                    onMouseEnter={() => setHoveredRow(rowIdx)}
                    className={`px-3 py-2.5 rounded-xl flex items-center justify-between gap-4 text-sm transition-colors duration-300 ${
                      isLit ? 'bg-[#0A0A0A]/7 font-semibold' : 'bg-transparent'
                    }`}
                  >
                    <span className={`inline-flex items-center gap-2 ${isLit ? 'text-[#0A0A0A]' : 'text-[#57564F]'}`}>
                      <span
                        className={`w-1.5 h-1.5 rounded-full transition-transform duration-300 ${
                          isLit ? 'bg-[#0A0A0A] scale-125' : 'bg-[#0A0A0A]/20'
                        }`}
                      />
                      {k}
                    </span>
                    <span className="font-semibold text-right text-[#0A0A0A]">{v}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
    </article>
  );
};

/** Hearthly scroll-linked 4-step progress rail. */
const ProcessRail: React.FC = () => {
  const railRef = useRef<HTMLOListElement>(null);
  const inView = useInView(railRef, { once: true, amount: 0.05 });
  const reduceMotion = useReducedMotion();
  const visible = Boolean(inView || reduceMotion);
  const [litCount, setLitCount] = useState(1);

  const { scrollYProgress } = useScroll({
    target: railRef,
    offset: ['start 82%', 'center 42%'],
  });
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 26, restDelta: 0.001 });

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const next = v >= 0.72 ? 4 : v >= 0.45 ? 3 : v >= 0.2 ? 2 : 1;
    setLitCount((prev) => Math.max(prev, next));
  });

  return (
    <ol ref={railRef} className="fz-steps-rail">
      {!reduceMotion && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX }}
          className="hidden md:block absolute left-0 right-0 top-[10px] h-[2px] bg-[#0A0A0A] origin-left z-[1]"
        />
      )}
      {RAIL_STEPS.map((s, idx) => {
        const isLit = reduceMotion || idx < litCount;
        return (
          <motion.li
            key={s.title}
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
            animate={visible ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.55, delay: idx * 0.09, ease: [0.16, 1, 0.3, 1] }}
            className="relative"
          >
            <div
              className={`fz-step-dot flex items-center justify-center transition-all duration-500 ${
                isLit ? 'scale-100 opacity-100' : 'scale-75 opacity-45'
              }`}
              aria-hidden="true"
            >
              <span
                className={`w-2 h-2 rounded-full transition-colors duration-500 ${
                  isLit ? 'bg-[#FDE351]' : 'bg-white/30'
                }`}
              />
            </div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#57564F] block mb-1">
              {s.time}
            </span>
            <h3 className="text-lg font-bold text-[#0A0A0A] mb-1.5">{s.title}</h3>
            <p className="text-sm text-[#57564F] leading-relaxed">{s.body}</p>
          </motion.li>
        );
      })}
    </ol>
  );
};

const Landing: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const foldersRef = useRef<HTMLDivElement>(null);

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll>
        <div className="landing-page font-inter selection:bg-[#FDE351]/40 selection:text-[#0A0A0A] min-h-screen relative overflow-x-clip">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[999999] focus:px-4 focus:py-2 focus:bg-[#FDE351] focus:text-[#0A0A0A] focus:font-bold focus:rounded-lg focus:shadow-xl focus:outline-none"
          >
            Skip to main content
          </a>

          <Navbar />

          <main id="main-content" tabIndex={-1} className="relative z-[1] pt-[72px] outline-none">
            <HeroSection />
            <TrustStrip />
            <MetricsStrip />

            {/* Hearthly Sticky Stacking Service Folders */}
            <section id="demo" className="py-16 md:py-24 px-6 max-w-6xl mx-auto">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
                <div>
                  <Reveal as="span" y={8} className="lp-eyebrow text-[#57564F]">Platform Modules</Reveal>
                  <RevealText as="h2" className="lp-title text-3xl md:text-5xl font-bold mt-2 text-[#0A0A0A]">
                    Four modules working together
                  </RevealText>
                </div>
                <Link to="/features" className="text-sm font-semibold text-[#0A0A0A] underline decoration-[#FDE351] decoration-2 underline-offset-4 inline-flex items-center gap-1.5 hover:opacity-80 shrink-0">
                  See all features <ArrowRight size={15} />
                </Link>
              </div>

              <div ref={foldersRef} className="fz-folders">
                {FOLDERS.map((f, i) => (
                  <StackingFolder
                    key={f.tab}
                    folder={f}
                    index={i}
                    total={FOLDERS.length}
                    containerRef={foldersRef}
                  />
                ))}
              </div>
            </section>

            <ProblemSection />
            <BenefitsSection />

            {/* Hearthly Progress-Rail 4 Steps */}
            <section className="py-16 px-6 max-w-6xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                  <Reveal as="span" y={8} className="lp-eyebrow text-[#57564F]">How It Works</Reveal>
                  <RevealText as="h2" className="lp-title text-3xl md:text-4xl font-bold mt-2 text-[#0A0A0A]">
                    From Meta OAuth to live lead capture
                  </RevealText>
                </div>
                <Link to="/how-it-works" className="text-sm font-semibold text-[#0A0A0A] underline decoration-[#FDE351] decoration-2 underline-offset-4 inline-flex items-center gap-1.5 hover:opacity-80 shrink-0">
                  Full walkthrough <ArrowRight size={15} />
                </Link>
              </div>

              <ProcessRail />
            </section>

            <UseCasesSection />
            <PricingSection />

            {/* Hearthly + Traffo Sticky-Left + Animated Right Accordion FAQ */}
            <section className="py-16 md:py-24 px-6 max-w-6xl mx-auto">
              <div className="grid md:grid-cols-12 gap-10 md:gap-14 items-start">
                <div className="md:col-span-5 md:sticky md:top-28">
                  <Reveal as="span" y={8} className="lp-eyebrow text-[#57564F]">FAQ</Reveal>
                  <RevealText as="h2" className="lp-title text-3xl md:text-5xl font-bold mt-2 mb-4 text-[#0A0A0A] tracking-tight">
                    Questions, answered
                  </RevealText>
                  <Reveal as="p" delay={0.12} className="text-base text-[#57564F] leading-relaxed mb-6">
                    Clear answers about Meta OAuth safety, human takeover, Knowledge Base training, and free trial billing.
                  </Reveal>
                  <Link to="/faq" className="text-sm font-semibold text-[#0A0A0A] underline decoration-[#FDE351] decoration-2 underline-offset-4 inline-flex items-center gap-1.5 hover:opacity-80">
                    All FAQs <ArrowRight size={15} />
                  </Link>
                </div>

                <div className="md:col-span-7 space-y-3">
                  {HOME_FAQS.map((f, idx) => {
                    const isOpen = openFaq === idx;
                    return (
                      <div
                        key={f.q}
                        className={`rounded-[20px] border transition-colors duration-200 px-6 py-5 ${
                          isOpen
                            ? 'bg-white border-[#0A0A0A]/15 shadow-sm'
                            : 'bg-white/85 border-[#E4DFD3] hover:bg-white'
                        }`}
                      >
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setOpenFaq(isOpen ? null : idx)}
                          className="w-full flex items-center justify-between gap-4 cursor-pointer text-left group"
                        >
                          <span className="text-base sm:text-lg font-semibold text-[#0A0A0A] tracking-tight">
                            {f.q}
                          </span>
                          <span
                            className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                              isOpen
                                ? 'bg-[#FDE351] border-[#D8B020] text-[#0A0A0A]'
                                : 'bg-[#F4F1EA] border-[#E4DFD3] text-[#0A0A0A] group-hover:bg-[#FDE351] group-hover:border-[#D8B020]'
                            }`}
                          >
                            <motion.span
                              animate={{ rotate: isOpen ? 45 : 0 }}
                              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                              className="inline-flex"
                            >
                              <Plus size={15} />
                            </motion.span>
                          </span>
                        </button>
                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                              className="overflow-hidden"
                            >
                              <p className="pt-3 pr-10 text-[14.5px] text-[#57564F] leading-relaxed">
                                {f.a}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            <FinalCTASection />
          </main>

          <Footer />
        </div>
      </SmoothScroll>
    </MotionConfig>
  );
};

export default Landing;
