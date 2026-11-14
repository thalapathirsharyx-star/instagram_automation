import React from 'react';
import { MessageSquareText, Zap, ShieldCheck, Sparkles, ShoppingBag, Video } from 'lucide-react';
import { Reveal, RevealText, Stagger, StaggerItem } from '../../components/motion/Reveal';

export const SocialProofSection: React.FC = () => {
  const capabilities = [
    { label: "Channel Coverage", value: "DMs & Comments", icon: <MessageSquareText size={20} /> },
    { label: "Response Speed", value: "< 2s Instant", icon: <Zap size={20} /> },
    { label: "Official Integration", value: "Meta Graph API", icon: <ShieldCheck size={20} /> },
    { label: "Operation Window", value: "24/7 Autopilot", icon: <Sparkles size={20} /> },
  ];

  const workflowSpotlights = [
    {
      title: "Story Reply to Direct Checkout",
      category: "E-Commerce & Retail",
      desc: "When customers reply to active Instagram Stories asking for prices or sizes, Flazly references your Product Catalog and Knowledge Base to answer instantly, qualifying buyers without human delay.",
      highlights: ["Automatic Story Context Extraction", "Knowledge Base Sync", "Human Handoff Alert"],
      icon: <ShoppingBag className="text-sky-400" size={24} />,
    },
    {
      title: "Viral Reel Comment-to-DM Engine",
      category: "Content Creators & Agencies",
      desc: "Automatically send purchase links, guides, or promo codes directly to the DMs of anyone commenting specific trigger words on your reels or feed posts.",
      highlights: ["Public Comment Auto-Reply", "Private DM Delivery", "CRM Lead Tagging"],
      icon: <Video className="text-sky-400" size={24} />,
    },
  ];

  return (
    <section className="py-28 border-t border-zinc-200/80 dark:border-white/5 bg-zinc-100/20 dark:bg-[#121826]/20 relative overflow-hidden font-inter">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-20">
          <Reveal as="span" y={8} className="lp-eyebrow is-orange">Production Capabilities</Reveal>
          <RevealText as="h2" className="lp-title text-3xl md:text-5xl font-bold tracking-tight text-zinc-900 dark:text-white mt-3 mb-4 leading-tight">
            Built for Modern Instagram Commerce
          </RevealText>
          <p className="text-zinc-600 dark:text-zinc-400 text-sm md:text-base mt-2">
            Engineered to handle high-volume buyer inquiries accurately without missing customer intent.
          </p>
        </div>

        {/* Capabilities Row */}
        <Stagger className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {capabilities.map((metric, i) => (
            <StaggerItem key={i} className="bg-white dark:bg-[#121826]/40 border border-zinc-200/80 dark:border-white/5 p-6 rounded-2xl flex flex-col items-center text-center shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-[#38BDF8]/10 border border-[#38BDF8]/20 flex items-center justify-center mb-4 text-[#38BDF8]">
                {metric.icon}
              </div>
              <div className="text-2xl md:text-3xl font-bold text-zinc-900 dark:text-white mb-2 tracking-tight">{metric.value}</div>
              <div className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider">{metric.label}</div>
            </StaggerItem>
          ))}
        </Stagger>

        {/* Workflow Spotlights (Authentic, evidence-based capabilities replacing synthetic reviews) */}
        <Stagger className="grid md:grid-cols-2 gap-8 text-left">
          {workflowSpotlights.map((spotlight, i) => (
            <StaggerItem key={i} className="premium-gradient-border">
              <div className="premium-card-content p-8 flex flex-col justify-between h-full bg-[#18181b]/80 border border-zinc-800 rounded-2xl">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-11 h-11 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center">
                      {spotlight.icon}
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-zinc-800 text-zinc-300 border border-zinc-700">
                      {spotlight.category}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-white mb-3">
                    {spotlight.title}
                  </h3>
                  <p className="text-sm text-zinc-300 leading-relaxed mb-6">
                    {spotlight.desc}
                  </p>
                </div>

                <div className="border-t border-zinc-800 pt-5">
                  <div className="flex flex-wrap gap-2">
                    {spotlight.highlights.map((h, idx) => (
                      <span key={idx} className="text-xs font-medium text-sky-400 bg-sky-500/10 px-2.5 py-1 rounded-md border border-sky-500/20">
                        ✓ {h}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
};

export default SocialProofSection;
