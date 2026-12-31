import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import AnimatedIcon from '../../components/AnimatedIcon';
import { ScrollReveal } from '../../components/motion/ScrollReveal';
import { Reveal, RevealText } from '../../components/motion/Reveal';

export const FinalCTASection: React.FC = () => {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  return (
    <section className="py-16 md:py-24 relative text-center px-4 sm:px-6">
      <ScrollReveal className="mockup-dark fz-dark-grid relative overflow-hidden rounded-[34px] bg-[#0A0A0A] text-white max-w-6xl mx-auto px-6 py-16 md:py-24 border border-white/10 shadow-2xl">
        {/* Animated ambient warm yellow spotlight matching Terra dark finale */}
        <motion.div
          aria-hidden="true"
          animate={reduceMotion ? undefined : { opacity: [0.65, 1, 0.65], scale: [0.96, 1.06, 0.96] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[560px] h-[280px] rounded-full blur-3xl bg-[#FDE351]/22"
        />

        <div className="max-w-4xl mx-auto relative z-10 font-inter">
          <motion.span
            animate={reduceMotion ? undefined : { y: [-3, 3, -3] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
            className="mb-6 mx-auto flex items-center justify-center w-12 h-12 rounded-2xl bg-[#FDE351]/15 border border-[#FDE351]/30 text-[#FDE351]"
          >
            <AnimatedIcon name="message-badge" size={26} />
          </motion.span>
          <RevealText as="h2" delay={0.05} stagger={0.035} className="text-[34px] md:text-[56px] font-bold tracking-tight leading-[1.05] text-white mb-6">
            Stop Losing Leads Inside Your <span className="text-[#FDE351]">Instagram DMs</span>
          </RevealText>
          <Reveal as="p" delay={0.14} y={20} className="text-base md:text-lg text-white/75 max-w-2xl mx-auto mb-10 leading-relaxed">
            Let Flazly AI respond instantly, qualify prospects, capture customer details, and help your business convert more conversations into revenue.
          </Reveal>
          <Reveal delay={0.22} y={18} className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-md mx-auto">
            <button
              onClick={() => navigate('/signup')}
              className="btn-premium-cta w-full sm:w-auto px-8 py-3.5 text-[15px] font-bold flex items-center justify-center gap-2 group cursor-pointer whitespace-nowrap"
            >
              Start Free 14-Day Trial
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => navigate('/contact')}
              className="w-full sm:w-auto px-8 py-3.5 text-[15px] font-semibold rounded-2xl border border-white/25 bg-white/5 hover:bg-white/10 text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Book A Demo
            </button>
          </Reveal>
        </div>
      </ScrollReveal>
    </section>
  );
};

export default FinalCTASection;
