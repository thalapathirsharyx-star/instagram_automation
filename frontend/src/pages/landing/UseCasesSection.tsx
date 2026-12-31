import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Reveal, RevealText } from '../../components/motion/Reveal';
import { UseCasePortrait, type UseCasePortraitId } from './UseCasePortraits';

const TERRA_EASE = [0.16, 1, 0.3, 1] as const;

interface PlateItem {
  id: UseCasePortraitId;
  tag: string;
  title: string;
  meta: string;
  livePill: string;
  to: string;
  archClass: string;
  tabAlign: 'left' | 'right';
  tabBg: string;
  bayGradient: string;
  baseBg: string;
  dark?: boolean;
}

const PLATES: PlateItem[] = [
  {
    id: 'ecommerce',
    tag: '01',
    title: 'E-commerce',
    meta: 'Story replies & stock',
    livePill: 'Story: Medium in stock',
    to: '/solutions/ecommerce',
    archClass: 'md:mt-14',
    tabAlign: 'left',
    tabBg: '#EA7448',
    bayGradient: 'radial-gradient(100% 82% at 50% 42%, #FAD3BF 0%, #EA7448 56%, #BD4B22 100%)',
    baseBg: 'bg-[#E8693C]',
  },
  {
    id: 'creators',
    tag: '02',
    title: 'Creators',
    meta: 'Reel comment-to-DM',
    livePill: 'Comment "GUIDE" -> DM',
    to: '/solutions/creators',
    archClass: 'md:mt-6',
    tabAlign: 'right',
    tabBg: '#A6CEE3',
    bayGradient: 'radial-gradient(100% 82% at 50% 42%, #F1F8FC 0%, #A6CEE3 56%, #5D92B1 100%)',
    baseBg: 'bg-[#9CC6DC]',
  },
  {
    id: 'coaches',
    tag: '03',
    title: 'Coaches',
    meta: 'Qualify & send links',
    livePill: 'Booking link sent',
    to: '/solutions/coaches',
    archClass: 'md:mt-0',
    tabAlign: 'left',
    tabBg: '#C0D8B8',
    bayGradient: 'radial-gradient(100% 82% at 50% 42%, #F2F7EF 0%, #C0D8B8 56%, #7A9970 100%)',
    baseBg: 'bg-[#B9D3B0]',
  },
  {
    id: 'agencies',
    tag: '04',
    title: 'Agencies',
    meta: 'Multi-account & seats',
    livePill: '3 brand inboxes',
    to: '/solutions/agencies',
    archClass: 'md:mt-6',
    tabAlign: 'right',
    tabBg: '#F4BC52',
    bayGradient: 'radial-gradient(100% 82% at 50% 42%, #FCE8B6 0%, #F4BC52 56%, #C6861E 100%)',
    baseBg: 'bg-[#F2B544]',
  },
  {
    id: 'local',
    tag: '05',
    title: 'Local',
    meta: 'After-hours replies',
    livePill: '24/7 after-hours reply',
    to: '/solutions/local-businesses',
    archClass: 'md:mt-14 col-span-2 md:col-span-1',
    tabAlign: 'left',
    tabBg: '#1B222B',
    bayGradient: 'radial-gradient(100% 82% at 50% 40%, #374656 0%, #161C22 58%, #0A0A0A 100%)',
    baseBg: 'bg-[#0A0A0A] text-white',
    dark: true,
  },
];

export const UseCasesSection: React.FC = () => {
  const gridRef = useRef<HTMLDivElement>(null);
  const inView = useInView(gridRef, { once: true, amount: 0.05 });
  const reduceMotion = useReducedMotion();
  const visible = Boolean(inView || reduceMotion);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  return (
    <section className="py-20 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <Reveal as="span" y={8} className="lp-eyebrow">Tailored Solutions</Reveal>
          <RevealText as="h2" className="lp-title text-3xl md:text-5xl font-bold tracking-tight text-[#0A0A0A] mt-2 mb-3">
            Built for how your team sells
          </RevealText>
          <Reveal as="p" delay={0.15} className="text-sm md:text-base text-[#57564F]">
            Pick your business model to see the exact Instagram workflow and setup checklist.
          </Reveal>
        </div>

        {/* Hearthly 5-Plate Tabbed Portrait Showcase */}
        <div ref={gridRef} className="grid grid-cols-2 md:grid-cols-5 gap-4 items-start">
          {PLATES.map((p, idx) => {
            const isHovered = hoveredIdx === idx;
            return (
              <motion.div
                key={p.to}
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 28, scale: 0.96 }}
                animate={visible ? { opacity: 1, y: 0, scale: 1 } : undefined}
                transition={{ duration: 0.55, delay: idx * 0.08, ease: TERRA_EASE }}
                className={p.archClass}
              >
                <Link
                  to={p.to}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onFocus={() => setHoveredIdx(idx)}
                  onBlur={() => setHoveredIdx(null)}
                  className={`group flex flex-col transition-transform duration-300 hover:-translate-y-2 ${
                    p.dark ? 'mockup-dark' : ''
                  }`}
                >
                  {/* Hearthly notched folder top tab */}
                  <div
                    className={`h-[14px] w-[52%] rounded-t-[10px] ${
                      p.tabAlign === 'right' ? 'self-end mr-3' : 'self-start ml-3'
                    }`}
                    style={{ background: p.tabBg }}
                    aria-hidden="true"
                  />

                  {/* Main Plate Card */}
                  <div
                    className={`rounded-[20px] overflow-hidden shadow-[0_18px_36px_-22px_rgba(10,10,10,0.35)] border ${
                      p.dark ? 'border-white/10' : 'border-black/6'
                    } ${p.baseBg}`}
                  >
                    {/* Radial spotlight portrait bay */}
                    <div
                      className="relative h-[182px] sm:h-[200px] flex items-end justify-center overflow-hidden px-3 pt-4"
                      style={{ background: p.bayGradient }}
                    >
                      <span
                        className={`absolute top-3 left-3.5 font-mono text-[10px] font-bold tracking-widest ${
                          p.dark ? 'text-white/55' : 'text-[#0A0A0A]/50'
                        }`}
                      >
                        {p.tag}
                      </span>

                      <div className="w-[155px] h-[155px] sm:w-[168px] sm:h-[168px] flex items-end justify-center">
                        <UseCasePortrait
                          id={p.id}
                          hovered={isHovered}
                          delay={0.08 + idx * 0.08}
                        />
                      </div>

                      {/* Interactive workflow chip emerging on hover */}
                      <AnimatePresence>
                        {isHovered && (
                          <motion.div
                            initial={{ opacity: 0, y: 8, scale: 0.94 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 6, scale: 0.96 }}
                            transition={{ duration: 0.22, ease: TERRA_EASE }}
                            className={`absolute bottom-2.5 inset-x-3 rounded-xl px-2.5 py-1.5 backdrop-blur-md shadow-md flex items-center justify-between gap-1.5 text-[10.5px] font-semibold ${
                              p.dark
                                ? 'bg-[#0A0A0A]/85 text-[#FDE351] border border-white/15'
                                : 'bg-white/92 text-[#0A0A0A] border border-black/10'
                            }`}
                          >
                            <span className="inline-flex items-center gap-1.5 truncate">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                              {p.livePill}
                            </span>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Caption Strip */}
                    <div
                      className={`p-5 border-t ${
                        p.dark ? 'border-white/10' : 'border-black/8'
                      }`}
                    >
                      <h3 className={`text-xl font-bold tracking-tight mb-1 ${p.dark ? 'text-white' : 'text-[#0A0A0A]'}`}>
                        {p.title}
                      </h3>
                      <p className={`text-xs font-medium mb-3 ${p.dark ? 'text-white/75' : 'text-[#0A0A0A]/75'}`}>
                        {p.meta}
                      </p>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-bold ${
                          p.dark ? 'text-[#FDE351]' : 'text-[#0A0A0A]'
                        }`}
                      >
                        See flow <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default UseCasesSection;
