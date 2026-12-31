import React, { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { MessageSquareText, Zap, ShieldCheck, Sparkles, ShoppingBag, Video } from 'lucide-react';
import { Reveal, RevealText } from '../../components/motion/Reveal';

const TERRA_EASE = [0.16, 1, 0.3, 1] as const;

export const SocialProofSection: React.FC = () => {
  const rowRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rowRef, { once: true, amount: 0.05 });
  const reduceMotion = useReducedMotion();
  const visible = Boolean(inView || reduceMotion);

  const capabilities = [
    {
      label: 'Channel Coverage',
      value: 'DMs & Comments',
      icon: <MessageSquareText size={18} />,
      cardClass: 'mockup-dark bg-[#0A0A0A] text-white border-white/10',
      iconClass: 'bg-white/12 text-[#FDE351]',
      labelClass: 'text-white/60',
      dark: true,
    },
    {
      label: 'Response Speed',
      value: 'Instant AI',
      icon: <Zap size={18} />,
      cardClass: 'bg-white text-[#0A0A0A] border-[#E4DFD3]',
      iconClass: 'bg-[#F4F1EA] text-[#0A0A0A]',
      labelClass: 'text-[#57564F]',
    },
    {
      label: 'Official Integration',
      value: 'Meta Graph API',
      icon: <ShieldCheck size={18} />,
      cardClass: 'bg-[#FDE351] text-[#0A0A0A] border-[#D8B020]',
      iconClass: 'bg-[#0A0A0A] mockup-dark text-[#FDE351]',
      labelClass: 'text-[#0A0A0A]/75',
    },
    {
      label: 'Operation Window',
      value: '24/7 Autopilot',
      icon: <Sparkles size={18} />,
      cardClass: 'bg-white text-[#0A0A0A] border-[#E4DFD3]',
      iconClass: 'bg-[#F4F1EA] text-[#0A0A0A]',
      labelClass: 'text-[#57564F]',
    },
  ];

  const workflowSpotlights = [
    {
      title: 'Story Reply to Direct Checkout',
      category: 'E-Commerce & Retail',
      desc: 'When customers reply to active Instagram Stories asking for prices or sizes, Flazly references your Product Catalog and Knowledge Base to answer instantly, qualifying buyers without human delay.',
      highlights: ['Automatic Story Context Extraction', 'Knowledge Base Sync', 'Human Handoff Alert'],
      icon: <ShoppingBag size={20} />,
      toneBg: 'bg-[#FAF8F2] border-[#E4DFD3] text-[#0A0A0A]',
      dark: false,
    },
    {
      title: 'Viral Reel Comment-to-DM Engine',
      category: 'Content Creators & Agencies',
      desc: 'Automatically send purchase links, guides, or promo codes directly to the DMs of anyone commenting specific trigger words on your reels or feed posts.',
      highlights: ['Public Comment Auto-Reply', 'Private DM Delivery', 'CRM Lead Tagging'],
      icon: <Video size={20} />,
      toneBg: 'mockup-dark fz-dark-grid bg-[#0A0A0A] border-white/10 text-white',
      dark: true,
    },
  ];

  return (
    <section className="py-20 border-t border-[#0A0A0A]/10 relative overflow-hidden font-inter">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <Reveal as="span" y={8} className="lp-eyebrow">Production Capabilities</Reveal>
            <RevealText as="h2" className="lp-title text-3xl md:text-5xl font-bold tracking-tight text-[#0A0A0A] mt-2 leading-tight">
              Built for Modern Instagram Commerce
            </RevealText>
          </div>
          <p className="text-sm md:text-base text-[#57564F] max-w-md">
            Engineered to handle high-volume buyer inquiries accurately without missing customer intent.
          </p>
        </div>

        {/* 4 Tactile Bento Summary Cards */}
        <div ref={rowRef} className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {capabilities.map((metric, i) => (
            <motion.div
              key={metric.label}
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 22 }}
              animate={visible ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.5, delay: i * 0.08, ease: TERRA_EASE }}
              className={`border p-6 rounded-[24px] flex flex-col justify-between shadow-2xs transition-transform duration-300 hover:-translate-y-1 ${metric.cardClass}`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${metric.iconClass}`}>
                {metric.icon}
              </div>
              <div>
                <div className={`text-xl md:text-2xl font-bold mb-1 tracking-tight ${metric.dark ? 'text-white' : 'text-[#0A0A0A]'}`}>
                  {metric.value}
                </div>
                <div className={`font-mono text-[10.5px] font-bold uppercase tracking-wider ${metric.labelClass}`}>
                  {metric.label}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Workflow Spotlights */}
        <div className="grid md:grid-cols-2 gap-6 text-left">
          {workflowSpotlights.map((spotlight, i) => (
            <motion.div
              key={spotlight.title}
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
              animate={visible ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.55, delay: 0.16 + i * 0.09, ease: TERRA_EASE }}
              className={`p-8 rounded-[28px] border flex flex-col justify-between shadow-sm ${spotlight.toneBg}`}
            >
              <div>
                <div className="flex items-center justify-between mb-5 gap-3">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                      spotlight.dark
                        ? 'bg-[#FDE351] text-[#0A0A0A]'
                        : 'bg-[#0A0A0A] mockup-dark text-[#FDE351]'
                    }`}
                  >
                    {spotlight.icon}
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full font-mono text-[10.5px] font-bold uppercase tracking-wider ${
                      spotlight.dark
                        ? 'bg-white/10 text-white/80'
                        : 'bg-[#ECE8DE] text-[#0A0A0A]'
                    }`}
                  >
                    {spotlight.category}
                  </span>
                </div>

                <h3 className={`text-xl font-bold mb-3 ${spotlight.dark ? 'text-white' : 'text-[#0A0A0A]'}`}>
                  {spotlight.title}
                </h3>
                <p className={`text-sm leading-relaxed mb-6 ${spotlight.dark ? 'text-white/75' : 'text-[#57564F]'}`}>
                  {spotlight.desc}
                </p>
              </div>

              <div className={`border-t pt-5 ${spotlight.dark ? 'border-white/10' : 'border-[#E4DFD3]'}`}>
                <div className="flex flex-wrap gap-2">
                  {spotlight.highlights.map((h) => (
                    <span
                      key={h}
                      className={`text-xs font-semibold px-3 py-1 rounded-full border ${
                        spotlight.dark
                          ? 'bg-white/8 border-white/15 text-[#FDE351]'
                          : 'bg-white border-[#E4DFD3] text-[#0A0A0A]'
                      }`}
                    >
                      ✓ {h}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SocialProofSection;
