import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Bot, Check, FileText, PauseCircle, Zap } from 'lucide-react';
import { Reveal, RevealText } from '../../components/motion/Reveal';

const TERRA_EASE = [0.16, 1, 0.3, 1] as const;

export const CapabilitiesSection: React.FC = () => {
  const gridRef = useRef<HTMLDivElement>(null);
  const inView = useInView(gridRef, { once: true, amount: 0.05 });
  const isLive = useInView(gridRef, { amount: 0.15 });
  const reduceMotion = useReducedMotion();
  const visible = Boolean(inView || reduceMotion);

  const [inboxPaused, setInboxPaused] = useState(false);
  const [syncRow, setSyncRow] = useState(0);

  useEffect(() => {
    if (!isLive || reduceMotion) return;
    const id = setInterval(() => {
      setSyncRow((r) => (r + 1) % 2);
    }, 2400);
    return () => clearInterval(id);
  }, [isLive, reduceMotion]);

  const capabilities = [
    {
      title: 'Smart Inbox',
      desc: 'Human-in-the-loop control. Monitor automated conversations, toggle autopilot pause/resume, and tag client statuses.',
      feats: ['Live chat stream', 'One-click AI pause', 'Lead status tags'],
      gridClass: 'md:col-span-1',
      visual: (
        <button
          type="button"
          onClick={() => setInboxPaused((p) => !p)}
          className="w-full text-left rounded-2xl bg-[#F4F1EA] border border-[#E4DFD3] p-4 flex flex-col gap-2.5 mb-5 cursor-pointer hover:border-[#0A0A0A]/30 transition-colors"
          aria-pressed={inboxPaused}
        >
          <div className="flex justify-between items-center font-mono text-[10px] font-bold text-[#57564F] uppercase tracking-wider">
            <span>Inbox Stream</span>
            <span className="inline-flex items-center gap-1.5 text-[#0A0A0A]">
              <span className={`w-1.5 h-1.5 rounded-full ${inboxPaused ? 'bg-[#E8693C]' : 'bg-emerald-500 animate-pulse'}`} />
              {inboxPaused ? 'Paused' : 'Live'}
            </span>
          </div>
          <div className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-[#E4DFD3] shadow-2xs gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-full bg-[#0A0A0A] mockup-dark text-[#FDE351] flex items-center justify-center text-[10px] font-bold shrink-0">
                JD
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[11px] font-bold text-[#0A0A0A] truncate">John Doe</span>
                <span className="text-[9.5px] text-[#57564F] truncate">&quot;Price list please?&quot;</span>
              </div>
            </div>
            <span
              className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wide shrink-0 inline-flex items-center gap-1 ${
                inboxPaused
                  ? 'bg-[#FFE4E6] text-[#9F1239]'
                  : 'bg-[#FDE351] text-[#0A0A0A] border border-[#D8B020]'
              }`}
            >
              {inboxPaused && <PauseCircle size={10} />}
              {inboxPaused ? 'Human' : 'Autopilot'}
            </span>
          </div>
        </button>
      ),
    },
    {
      title: 'Flazly AI Agent',
      desc: 'Conversational agent qualified to speak in 40+ languages. Uses warm, sales-focused tones to maximize conversions.',
      feats: ['Multilingual recognition', 'Custom system prompts', 'Adjustable confidence limits'],
      gridClass: 'md:col-span-2',
      special: true,
      visual: (
        <div className="rounded-2xl bg-white/8 border border-white/12 p-5 flex flex-col gap-3 min-w-[280px] w-full lg:w-auto shrink-0">
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#FDE351] text-[#0A0A0A] flex items-center justify-center relative shrink-0">
                <Bot size={16} />
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 border-2 border-[#0A0A0A] rounded-full" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">Flazly AI</div>
                <div className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider">Autopilot</div>
              </div>
            </div>
            <span className="font-mono text-[9.5px] text-white/60 uppercase">Knowledge-Grounded</span>
          </div>
          <div className="flex flex-col gap-2">
            <div className="bg-white/12 p-2.5 rounded-2xl rounded-br-sm text-[11px] text-white self-end max-w-[85%]">
              &quot;Do you ship to Germany? mark@web.de&quot;
            </div>
            <div className="bg-[#FDE351] p-2.5 rounded-2xl rounded-bl-sm text-[11px] font-medium text-[#0A0A0A] self-start max-w-[88%]">
              &quot;Yes! Worldwide shipping is available. I&apos;ve locked in your email.&quot;
            </div>
            <div className="flex gap-1.5 mt-1 justify-start">
              <span className="px-2 py-0.5 rounded-full bg-white/10 text-[#FDE351] border border-white/15 text-[9.5px] font-semibold">
                Email Captured
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white/10 text-emerald-300 border border-white/15 text-[9.5px] font-semibold">
                Germany
              </span>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Knowledge Base',
      desc: 'Train Flazly on your business guides. Upload product sheets, return rules, and policies (PDF/TXT) for instant learning.',
      feats: ['PDF & TXT training docs', 'FAQ overriding builder', 'Static fact book storage'],
      gridClass: 'md:col-span-1',
      visual: (
        <div className="w-full rounded-2xl bg-[#F4F1EA] border border-[#E4DFD3] p-4 flex flex-col gap-2.5 mb-5 relative overflow-hidden">
          <div className="flex justify-between items-center font-mono text-[10px] font-bold text-[#57564F] uppercase tracking-wider">
            <span>Source Material</span>
            <span className="text-emerald-700 font-bold">Trained</span>
          </div>
          <div className="flex items-center gap-3 bg-white p-2.5 rounded-xl border border-[#E4DFD3] shadow-2xs relative overflow-hidden">
            {!reduceMotion && (
              <motion.div
                aria-hidden="true"
                animate={{ x: ['-100%', '220%'] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut', repeatDelay: 0.8 }}
                className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[#FDE351]/45 to-transparent"
              />
            )}
            <div className="w-8 h-8 rounded-lg bg-[#0A0A0A] mockup-dark text-[#FDE351] flex items-center justify-center shrink-0 relative z-10">
              <FileText size={15} />
            </div>
            <div className="flex-grow min-w-0 relative z-10">
              <div className="text-[11px] font-bold text-[#0A0A0A] truncate">product_catalog_2026.pdf</div>
              <div className="w-full bg-[#ECE8DE] h-1.5 rounded-full mt-1.5 overflow-hidden">
                <motion.div
                  initial={reduceMotion ? { width: '100%' } : { width: '0%' }}
                  animate={visible ? { width: '100%' } : undefined}
                  transition={{ duration: 0.9, delay: 0.2, ease: TERRA_EASE }}
                  className="bg-[#0A0A0A] h-full rounded-full"
                />
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Automation Builder',
      desc: 'Easily map and schedule lead capture sequences. Connect comments, reels, and stories to DM steps.',
      feats: ['Visual workflow node map', 'Keyword rule matching', 'Flexible webhook nodes'],
      gridClass: 'md:col-span-1',
      visual: (
        <div className="w-full rounded-2xl bg-[#F4F1EA] border border-[#E4DFD3] p-4 flex items-center justify-between gap-2 mb-5">
          <div className="bg-white px-2.5 py-1.5 rounded-xl border border-[#E4DFD3] shadow-2xs text-[10px] font-bold text-[#0A0A0A] shrink-0">
            Trigger &quot;Price&quot;
          </div>
          <div className="flex-grow border-t border-dashed border-[#0A0A0A]/30 relative">
            <motion.span
              animate={reduceMotion ? undefined : { scale: [1, 1.2, 1] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-[#FDE351] border border-[#D8B020] flex items-center justify-center text-[#0A0A0A] shadow-2xs"
            >
              <Zap size={10} fill="currentColor" />
            </motion.span>
          </div>
          <div className="bg-[#0A0A0A] mockup-dark text-white px-2.5 py-1.5 rounded-xl text-[10px] font-bold shrink-0">
            Send DM
          </div>
        </div>
      ),
    },
    {
      title: 'Comment-To-DM Workflows',
      desc: 'Trigger DM sequences on post or reel comments, and reply automatically to story replies to start qualification.',
      feats: ['Reels & post comment hook', 'Post-specific keywords', 'Automated outbound links'],
      gridClass: 'md:col-span-1',
      visual: (
        <div className="w-full rounded-2xl bg-[#F4F1EA] border border-[#E4DFD3] p-4 flex flex-col gap-2.5 mb-5">
          <div className="flex justify-between items-center font-mono text-[10px] font-bold text-[#57564F] uppercase tracking-wider">
            <span>Comment Trigger</span>
            <span className="text-emerald-700 font-bold">Active</span>
          </div>
          <div className="bg-white p-2.5 rounded-xl border border-[#E4DFD3] shadow-2xs flex flex-col gap-1">
            <div className="text-[11px] text-[#0A0A0A] font-bold">&quot;@alex: Send details!&quot;</div>
            <div className="flex items-center gap-1.5 text-[9.5px] text-emerald-700 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Auto-DM Sent
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Lead Capture System',
      desc: 'Automatic parsing of customer detail fields. Sync collected leads directly to Sheets and CRMs in real time.',
      feats: ['Entity extraction logic', 'Google Sheets sync', 'HubSpot CRM plugin'],
      gridClass: 'md:col-span-2',
      visual: (
        <div className="rounded-2xl bg-[#F4F1EA] border border-[#E4DFD3] p-5 flex flex-col gap-2.5 min-w-[280px] w-full lg:w-auto shrink-0">
          <div className="font-mono text-[10px] font-bold text-[#57564F] uppercase tracking-wider">Live Sync Queue</div>
          <div className="flex flex-col gap-2">
            {[
              { handle: '@alex_runner', email: 'alex@gmail.com', status: 'Synced to Sheets' },
              { handle: '@sophie_travel', email: 'sophie@outlook.com', status: 'Synced to HubSpot' },
            ].map((lead, i) => (
              <div
                key={i}
                className={`flex justify-between items-center p-2.5 rounded-xl border text-[10.5px] transition-colors duration-300 ${
                  syncRow === i
                    ? 'bg-white border-[#0A0A0A]/25 shadow-xs'
                    : 'bg-white/75 border-[#E4DFD3]'
                }`}
              >
                <div className="flex flex-col min-w-0 pr-3">
                  <span className="font-bold text-[#0A0A0A] truncate">{lead.handle}</span>
                  <span className="text-[#57564F] truncate">{lead.email}</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-200 font-bold text-[9px] shrink-0">
                  {lead.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      title: 'Broadcast Campaigns',
      desc: "Send automated follow-ups to eligible lead segments within Meta's messaging rules directly in-thread.",
      feats: ['Lead segment selection', 'Sequential broadcasts', 'Delivered stats reporting'],
      gridClass: 'md:col-span-1',
      visual: (
        <div className="w-full rounded-2xl bg-[#F4F1EA] border border-[#E4DFD3] p-4 flex flex-col gap-2.5 mb-5">
          <div className="flex justify-between items-center font-mono text-[10px] font-bold text-[#57564F] uppercase tracking-wider">
            <span>Campaign Delivery</span>
            <span className="text-[#0A0A0A] font-bold">Sending</span>
          </div>
          <div className="bg-white p-2.5 rounded-xl border border-[#E4DFD3] shadow-2xs flex items-center justify-between gap-2">
            <div className="flex flex-col min-w-0 pr-2">
              <span className="text-[11px] font-bold text-[#0A0A0A] truncate">Summer Launch</span>
              <span className="text-[9.5px] text-[#57564F]">Eligible segment</span>
            </div>
            <span className="rounded-full bg-[#FDE351] border border-[#D8B020] px-2 py-0.5 text-[10px] font-bold text-[#0A0A0A] shrink-0">
              Active
            </span>
          </div>
        </div>
      ),
    },
  ];

  return (
    <section id="features" className="py-20 border-t border-[#0A0A0A]/10 relative overflow-hidden">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <Reveal as="span" y={8} className="lp-eyebrow">Core Capabilities</Reveal>
            <RevealText as="h2" className="lp-title text-3xl md:text-5xl font-bold tracking-tight text-[#0A0A0A] mt-2">
              Designed to Generate More Business Leads
            </RevealText>
          </div>
          <Reveal as="p" delay={0.12} className="text-sm md:text-base text-[#57564F] max-w-md">
            Everything you need to automate conversations, capture details, and scale lead collection.
          </Reveal>
        </div>

        <div ref={gridRef} className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {capabilities.map((mod, idx) => {
            const isColSpan2 = mod.gridClass.includes('col-span-2');
            const isDark = Boolean(mod.special);

            return (
              <motion.article
                key={mod.title}
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
                animate={visible ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: 0.5, delay: idx * 0.06, ease: TERRA_EASE }}
                className={`${mod.gridClass} rounded-[28px] p-7 border text-left transition-transform duration-300 hover:-translate-y-1 ${
                  isDark
                    ? 'mockup-dark fz-dark-grid bg-[#0A0A0A] text-white border-white/10 shadow-xl'
                    : 'bg-white text-[#0A0A0A] border-[#E4DFD3] shadow-2xs'
                }`}
              >
                <div className={`flex flex-col h-full justify-between gap-6 ${isColSpan2 ? 'lg:flex-row lg:items-center' : ''}`}>
                  {!isColSpan2 && mod.visual && <div className="w-full shrink-0">{mod.visual}</div>}

                  <div className="flex-grow flex flex-col justify-between">
                    <div>
                      <h3 className={`text-xl font-bold mb-2 ${isDark ? 'text-white' : 'text-[#0A0A0A]'}`}>
                        {mod.title}
                      </h3>
                      <p className={`text-xs leading-relaxed mb-5 ${isDark ? 'text-white/75' : 'text-[#57564F]'}`}>
                        {mod.desc}
                      </p>
                    </div>
                    <ul className={`space-y-2 border-t pt-4 ${isDark ? 'border-white/10' : 'border-[#E4DFD3]'}`}>
                      {mod.feats.map((f, i) => (
                        <li
                          key={i}
                          className={`flex items-center gap-2 text-xs font-medium ${
                            isDark ? 'text-white/85' : 'text-[#0A0A0A]'
                          }`}
                        >
                          <Check size={13} className={`shrink-0 ${isDark ? 'text-[#FDE351]' : 'text-[#0A0A0A]'}`} />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {isColSpan2 && mod.visual && (
                    <div className="flex items-center justify-center shrink-0 w-full lg:w-auto">
                      {mod.visual}
                    </div>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default CapabilitiesSection;
