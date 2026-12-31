import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

const TERRA_EASE = [0.16, 1, 0.3, 1] as const;

const BAR_HEIGHTS = [16, 18, 22, 24, 28, 32, 36, 42, 48, 56, 68, 86];

const APPROVED_SCOPES = [
  { idx: 0, label: 'Human Agent' },
  { idx: 2, label: 'instagram_business_manage_comments' },
  { idx: 4, label: 'instagram_manage_messages' },
  { idx: 8, label: 'instagram_basic' },
  { idx: 12, label: 'instagram_business_basic' },
  { idx: 18, label: 'instagram_business_manage_messages' },
  { idx: 25, label: 'public_profile' },
];

const MATRIX_MAP = new Map(APPROVED_SCOPES.map((s) => [s.idx, s.label]));

// Cycling secondary pulse waves matching Terra's live pixel matrix
const WAVE_FRAMES = [
  [3, 9, 14, 20, 27],
  [5, 11, 16, 22, 1],
  [6, 10, 15, 21, 24],
  [7, 13, 19, 26, 11],
];

export const MetricsStrip: React.FC = () => {
  const stripRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stripRef, { once: true, amount: 0.05 });
  const isLiveInView = useInView(stripRef, { amount: 0.15 });
  const reduceMotion = useReducedMotion();
  const visible = Boolean(inView || reduceMotion);
  const [hoveredScope, setHoveredScope] = useState<string | null>(null);
  const [waveTick, setWaveTick] = useState(0);

  useEffect(() => {
    if (!isLiveInView || reduceMotion) return;
    const id = setInterval(() => {
      setWaveTick((t) => (t + 1) % WAVE_FRAMES.length);
    }, 520);
    return () => clearInterval(id);
  }, [isLiveInView, reduceMotion]);

  const activeWaveSet = new Set(WAVE_FRAMES[waveTick]);

  return (
    <section className="py-14 md:py-20 px-4 sm:px-6 relative z-10">
      <div className="max-w-6xl mx-auto">
        {/* Traffo header row */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <span className="w-5 h-px bg-[#0A0A0A]/45" aria-hidden="true" />
            <span className="lp-eyebrow">Flazly At A Glance</span>
          </div>

          <span className="inline-flex items-center gap-2 rounded-full bg-white border border-[#E4DFD3] px-3.5 py-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-widest text-[#0A0A0A] shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Meta-Approved Graph API
          </span>
        </div>

        {/* 4-Card Tactile Grid (Terra stagger: 0ms, 90ms, 180ms, 270ms, y: 28 -> 0, cubic-bezier(0.16, 1, 0.3, 1)) */}
        <div ref={stripRef} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Dark #0A0A0A — Monthly DM Capacity + rising bars */}
          <motion.div
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 28 }}
            animate={visible ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.55, delay: 0, ease: TERRA_EASE }}
            className="mockup-dark rounded-[26px] bg-[#0A0A0A] text-white p-6 border border-white/10 shadow-xl flex flex-col justify-between min-h-[250px] hover:-translate-y-1 transition-transform duration-300"
          >
            <div>
              <span className="font-mono text-[10.5px] uppercase tracking-widest text-white/60 block mb-2">
                Monthly DM Capacity
              </span>
              <div className="text-[44px] leading-none font-bold tracking-tight text-white tabular-nums">
                75<span className="text-[#FDE351]">k</span>
              </div>
            </div>

            <div className="h-[72px] flex items-end gap-1.5 my-5" aria-hidden="true">
              {BAR_HEIGHTS.map((h, i) => {
                const isPeak = i === BAR_HEIGHTS.length - 1;
                const isGold = i >= BAR_HEIGHTS.length - 4;
                return (
                  <motion.span
                    key={i}
                    initial={reduceMotion ? { scaleY: 1 } : { scaleY: 0 }}
                    animate={
                      visible
                        ? isPeak && !reduceMotion
                          ? { scaleY: [0.92, 1, 0.92] }
                          : { scaleY: 1 }
                        : undefined
                    }
                    transition={
                      isPeak && !reduceMotion
                        ? { scaleY: { duration: 1.8, repeat: Infinity, ease: 'easeInOut', delay: 0.6 } }
                        : { delay: 0.08 + i * 0.035, duration: 0.45, ease: TERRA_EASE }
                    }
                    className={`flex-1 rounded-[4px] origin-bottom ${
                      isPeak
                        ? 'bg-[#FDE351] shadow-[0_0_18px_rgba(253,227,81,0.55)]'
                        : isGold
                          ? 'bg-[#B89F2E]'
                          : 'bg-white/18'
                    }`}
                    style={{ height: `${h}%` }}
                  />
                );
              })}
            </div>

            <p className="text-[11.5px] text-white/65 border-t border-white/10 pt-3">
              250 Free · 25,000 Pro · 75,000 Business
            </p>
          </motion.div>

          {/* Card 2: White — Autopilot Coverage + SVG speed gauge with live breathing needle */}
          <motion.div
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 28 }}
            animate={visible ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.55, delay: 0.09, ease: TERRA_EASE }}
            className="rounded-[26px] bg-white text-[#0A0A0A] p-6 border border-[#E4DFD3] shadow-xs flex flex-col justify-between min-h-[250px] hover:-translate-y-1 transition-transform duration-300"
          >
            <div>
              <span className="font-mono text-[10.5px] uppercase tracking-widest text-[#57564F] block mb-2">
                Autopilot Coverage
              </span>
              <div className="text-[44px] leading-none font-bold tracking-tight text-[#0A0A0A] tabular-nums">
                24<span className="text-[#E6BA17]">/7</span>
              </div>
            </div>

            <div className="flex items-center justify-center my-3" aria-hidden="true">
              <svg viewBox="0 0 180 104" className="w-44 h-24 overflow-visible">
                {/* Subtle outer radial ticks matching Terra gauge */}
                <g transform="translate(90, 86)">
                  {[-75, -60, -45, -30, -15, 0, 15, 30, 45, 60, 75].map((deg) => (
                    <line
                      key={deg}
                      x1="0"
                      y1="-72"
                      x2="0"
                      y2="-77"
                      transform={`rotate(${deg})`}
                      stroke="#D5CFC1"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  ))}
                </g>
                <path
                  d="M 26 86 A 64 64 0 0 1 154 86"
                  fill="none"
                  stroke="#ECE8DE"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                <motion.path
                  d="M 26 86 A 64 64 0 0 1 154 86"
                  fill="none"
                  stroke="#FDE351"
                  strokeWidth="12"
                  strokeLinecap="round"
                  initial={reduceMotion ? { pathLength: 0.78 } : { pathLength: 0 }}
                  animate={visible ? { pathLength: 0.78 } : undefined}
                  transition={{ duration: 0.9, delay: 0.18, ease: TERRA_EASE }}
                />
                {/* Center-anchored needle group at (90, 86) */}
                <g transform="translate(90, 86)">
                  <motion.g
                    style={{ originX: 0.5, originY: 0.5 }}
                    initial={reduceMotion ? { rotate: 34 } : { rotate: -70 }}
                    animate={
                      visible
                        ? reduceMotion
                          ? { rotate: 34 }
                          : { rotate: [26, 44, 34] }
                        : undefined
                    }
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : {
                            rotate: {
                              duration: 2.8,
                              repeat: Infinity,
                              repeatType: 'mirror',
                              ease: 'easeInOut',
                              delay: 0.45,
                            },
                          }
                    }
                  >
                    {/* Transparent square keeps CSS transform-origin centered strictly at (0, 0) */}
                    <rect x="-54" y="-54" width="108" height="108" fill="transparent" />
                    <line x1="0" y1="0" x2="0" y2="-48" stroke="#0A0A0A" strokeWidth="3.5" strokeLinecap="round" />
                  </motion.g>
                  <circle cx="0" cy="0" r="6" fill="#0A0A0A" />
                </g>
              </svg>
            </div>

            <p className="text-[11.5px] text-[#57564F] border-t border-[#E4DFD3] pt-3">
              DMs, story replies &amp; reel comments
            </p>
          </motion.div>

          {/* Card 3: Butter Yellow #FDE351 — Terra Live Pixel Wave Matrix */}
          <motion.div
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 28 }}
            animate={visible ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.55, delay: 0.18, ease: TERRA_EASE }}
            className="rounded-[26px] bg-[#FDE351] text-[#0A0A0A] p-6 border border-[#D8B020] shadow-[inset_0_2px_0_rgba(255,255,255,0.65),0_18px_36px_-18px_rgba(180,140,20,0.45)] flex flex-col justify-between min-h-[250px] hover:-translate-y-1 transition-transform duration-300"
          >
            <div>
              <span className="font-mono text-[10.5px] uppercase tracking-widest text-[#0A0A0A]/75 block mb-2">
                Approved Meta Scopes
              </span>
              <div className="text-[44px] leading-none font-bold tracking-tight text-[#0A0A0A] tabular-nums">
                7<span className="text-lg font-semibold ml-1.5 opacity-75">scopes</span>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5 my-4" onMouseLeave={() => setHoveredScope(null)}>
              {Array.from({ length: 28 }, (_, i) => {
                const scopeName = MATRIX_MAP.get(i);
                const isApprovedCell = Boolean(scopeName);
                const isPulseCell = !isApprovedCell && activeWaveSet.has(i);
                return (
                  <motion.button
                    key={i}
                    type="button"
                    disabled={!isApprovedCell}
                    title={scopeName ?? undefined}
                    aria-label={scopeName ? `Meta permission: ${scopeName}` : undefined}
                    onMouseEnter={() => scopeName && setHoveredScope(scopeName)}
                    onFocus={() => scopeName && setHoveredScope(scopeName)}
                    initial={reduceMotion ? { scale: 1, opacity: 1 } : { scale: 0.5, opacity: 0 }}
                    animate={
                      visible
                        ? { scale: isPulseCell ? 0.92 : 1, opacity: 1 }
                        : undefined
                    }
                    transition={{ delay: 0.08 + (i % 7) * 0.02, duration: 0.25 }}
                    className={`aspect-square rounded-[4px] transition-all duration-300 ${
                      isApprovedCell
                        ? 'bg-[#0A0A0A] hover:scale-125 focus:scale-125 cursor-pointer shadow-xs'
                        : isPulseCell
                          ? 'bg-[#0A0A0A]/75 cursor-default'
                          : 'bg-[#0A0A0A]/12 cursor-default'
                    }`}
                  />
                );
              })}
            </div>

            <p className="text-[11.5px] font-medium text-[#0A0A0A]/80 border-t border-[#0A0A0A]/15 pt-3 truncate">
              {hoveredScope ? `Scope: ${hoveredScope}` : 'Hover black tiles to inspect scopes'}
            </p>
          </motion.div>

          {/* Card 4: White — 1-Click Human Takeover + Comparison Bars */}
          <motion.div
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 28 }}
            animate={visible ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.55, delay: 0.27, ease: TERRA_EASE }}
            className="rounded-[26px] bg-white text-[#0A0A0A] p-6 border border-[#E4DFD3] shadow-xs flex flex-col justify-between min-h-[250px] hover:-translate-y-1 transition-transform duration-300"
          >
            <div>
              <span className="font-mono text-[10.5px] uppercase tracking-widest text-[#57564F] block mb-2">
                Team Handoff
              </span>
              <div className="text-[44px] leading-none font-bold tracking-tight text-[#0A0A0A]">
                1<span className="text-[#E6BA17]">-Click</span>
              </div>
            </div>

            <div className="space-y-3.5 my-4">
              <div>
                <div className="flex justify-between text-[11px] font-medium text-[#57564F] mb-1">
                  <span>Manual inbox triage</span>
                  <span>Repetitive</span>
                </div>
                <div className="h-2.5 rounded-full bg-[#ECE8DE] overflow-hidden">
                  <motion.div
                    initial={reduceMotion ? { width: '88%' } : { width: '0%' }}
                    animate={visible ? { width: '88%' } : undefined}
                    transition={{ duration: 0.75, delay: 0.25, ease: TERRA_EASE }}
                    className="h-full rounded-full fz-striped-bar"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] font-semibold text-[#0A0A0A] mb-1">
                  <span>Flazly Smart Inbox</span>
                  <span>1-click pause</span>
                </div>
                <div className="h-2.5 rounded-full bg-[#ECE8DE] overflow-hidden">
                  <motion.div
                    initial={reduceMotion ? { width: '28%' } : { width: '0%' }}
                    animate={visible ? { width: '28%' } : undefined}
                    transition={{ duration: 0.65, delay: 0.38, ease: TERRA_EASE }}
                    className="h-full rounded-full bg-[#FDE351] border border-[#D8B020]"
                  />
                </div>
              </div>
            </div>

            <p className="text-[11.5px] text-[#57564F] border-t border-[#E4DFD3] pt-3">
              AI pauses when you reply · 14-day trial
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default MetricsStrip;
