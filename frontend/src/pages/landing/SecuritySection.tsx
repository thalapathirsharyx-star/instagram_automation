import React, { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import AnimatedIcon from '../../components/AnimatedIcon';
import { ScrollReveal } from '../../components/motion/ScrollReveal';
import { Reveal, RevealText } from '../../components/motion/Reveal';

const TERRA_EASE = [0.16, 1, 0.3, 1] as const;

export const SecuritySection: React.FC = () => {
  const gridRef = useRef<HTMLDivElement>(null);
  const inView = useInView(gridRef, { once: true, amount: 0.05 });
  const reduceMotion = useReducedMotion();
  const visible = Boolean(inView || reduceMotion);

  const securityFeatures = [
    {
      title: 'Meta-Approved Graph API',
      desc: "Passed Meta App Review with approved permissions for Instagram Messaging, Comment Management, and Human Agent replies—built to strictly adhere to Meta's developer policies.",
    },
    {
      title: 'Secure OAuth Authentication',
      desc: "Zero password sharing required. Authorize connections securely through Meta's native Login dialog.",
    },
    {
      title: 'Encrypted Token Storage',
      desc: 'Stored Meta access tokens are encrypted at rest, with built-in data deletion and deauthorization endpoints.',
    },
    {
      title: 'Role-Based Access',
      desc: 'Protect sensitive lead data and settings with team access permissions for your support staff.',
    },
    {
      title: 'Verified Webhook Security',
      desc: 'Supports Instagram Professional accounts with HMAC-SHA256 webhook verification and per-tenant isolation.',
    },
    {
      title: 'Human Oversight Controls',
      desc: 'Seamless AI override systems mean your team can step in and take manual control at any instant.',
    },
  ];

  return (
    <section id="security" className="py-12 md:py-16 relative px-4 sm:px-6">
      <ScrollReveal className="mockup-dark fz-dark-grid relative overflow-hidden rounded-[32px] bg-[#0A0A0A] border border-white/10 shadow-2xl max-w-6xl mx-auto px-6 py-14 sm:px-10 md:px-14 md:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[500px] h-[240px] rounded-full blur-3xl bg-[#FDE351]/16"
        />

        <div className="text-center max-w-2xl mx-auto mb-14 relative z-10">
          <span className="w-12 h-12 rounded-2xl bg-[#FDE351]/15 border border-[#FDE351]/30 text-[#FDE351] mb-4 mx-auto flex items-center justify-center">
            <AnimatedIcon name="shield" size={24} />
          </span>
          <Reveal as="span" y={8} className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#FDE351] block">
            Enterprise Security
          </Reveal>
          <RevealText as="h2" className="text-3xl md:text-5xl font-bold tracking-tight text-white mt-3 mb-4 leading-tight">
            Secure Connections, Complete Control
          </RevealText>
          <Reveal as="p" delay={0.12} className="text-base md:text-lg text-white/75 leading-relaxed">
            We safeguard your Instagram business account with enterprise-grade data protection.
          </Reveal>
        </div>

        <div ref={gridRef} className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 text-left relative z-10">
          {securityFeatures.map((sec, idx) => (
            <motion.div
              key={sec.title}
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
              animate={visible ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.5, delay: idx * 0.06, ease: TERRA_EASE }}
              className="rounded-2xl bg-white/[0.04] border border-white/10 hover:border-[#FDE351]/35 p-6 flex flex-col justify-between transition-colors"
            >
              <div>
                <span className="font-mono text-[10px] font-bold text-[#FDE351] block mb-2">
                  0{idx + 1}
                </span>
                <h3 className="text-[17px] font-bold text-white mb-2">{sec.title}</h3>
                <p className="text-sm text-white/70 leading-relaxed">{sec.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </ScrollReveal>
    </section>
  );
};

export default SecuritySection;
