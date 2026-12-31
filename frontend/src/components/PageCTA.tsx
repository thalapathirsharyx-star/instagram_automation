import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Ripple from './Ripple';
import { ScrollReveal } from './motion/ScrollReveal';

interface PageCTAProps {
  title: string;
  description: string;
  primaryLabel?: string;
  primaryTo?: string;
  secondaryLabel?: string;
  secondaryTo?: string;
}

export const PageCTA: React.FC<PageCTAProps> = ({
  title,
  description,
  primaryLabel = 'Start Free 14-Day Trial',
  primaryTo = '/signup',
  secondaryLabel = 'Book A Demo',
  secondaryTo = '/contact',
}) => {
  const secondaryRef = useRef<HTMLAnchorElement>(null);
  const reduceMotion = useReducedMotion();

  return (
    <section className="py-14 px-4 sm:px-6 max-w-6xl mx-auto">
      <ScrollReveal className="mockup-dark fz-dark-grid relative overflow-hidden rounded-[32px] bg-[#0A0A0A] text-white p-8 sm:p-12 border border-white/10 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <motion.div
          aria-hidden="true"
          animate={reduceMotion ? undefined : { opacity: [0.55, 0.9, 0.55], scale: [0.96, 1.05, 0.96] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none -top-24 left-1/3 w-[420px] h-[220px] rounded-full blur-3xl bg-[#FDE351]/18 absolute"
        />

        <div className="max-w-xl relative z-10">
          <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white mb-2.5">
            {title}
          </h2>
          <p className="text-sm sm:text-base text-white/75 leading-relaxed">{description}</p>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0 relative z-10">
          <Link
            to={primaryTo}
            className="btn-premium-cta px-6 py-3.5 text-sm font-bold inline-flex items-center gap-2 group whitespace-nowrap"
          >
            {primaryLabel}
            <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            ref={secondaryRef}
            to={secondaryTo}
            className="relative overflow-hidden rounded-2xl border border-white/25 bg-white/5 hover:bg-white/10 px-5 py-3.5 text-sm font-semibold text-white transition-colors whitespace-nowrap"
          >
            <Ripple parent={secondaryRef} className="bg-white/15" />
            <span className="relative z-10">{secondaryLabel}</span>
          </Link>
        </div>
      </ScrollReveal>
    </section>
  );
};

export default PageCTA;
