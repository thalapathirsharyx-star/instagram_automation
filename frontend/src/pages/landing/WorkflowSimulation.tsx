import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useInView, useReducedMotion } from 'framer-motion';
import {
  MessageCircle,
  Bot,
  Users,
  Database,
  Send,
  CheckCircle2,
} from 'lucide-react';

const TERRA_EASE = [0.16, 1, 0.3, 1] as const;

export const WorkflowSimulation: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { amount: 0.2 });
  const reduceMotion = useReducedMotion();

  const steps = [
    {
      title: 'Instagram DM',
      icon: <MessageCircle size={17} />,
      badge: 'Inbound',
      detail: "Alex DMs: 'Hey, do you ship nationwide?'",
    },
    {
      title: 'AI Agent',
      icon: <Bot size={17} />,
      badge: 'Flazly AI',
      detail: 'Flazly detects intent & matches your Knowledge Base',
    },
    {
      title: 'Lead Qualification',
      icon: <Users size={17} />,
      badge: 'Scoring',
      detail: 'Email & product interest captured automatically',
    },
    {
      title: 'CRM Sync',
      icon: <Database size={17} />,
      badge: 'Integration',
      detail: 'Synced to Google Sheets & HubSpot',
    },
    {
      title: 'Lead Handoff',
      icon: <Send size={17} />,
      badge: 'Human Option',
      detail: 'One-click human takeover available in Smart Inbox',
    },
    {
      title: 'Pipeline Ready',
      icon: <CheckCircle2 size={17} />,
      badge: 'Qualified',
      detail: 'Lead status updated & tagged in CRM',
    },
  ];

  useEffect(() => {
    if (!isInView || paused || reduceMotion) return;
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % steps.length);
    }, 3200);
    return () => clearInterval(interval);
  }, [isInView, paused, reduceMotion, steps.length]);

  const handleSelect = (idx: number) => {
    setPaused(true);
    setActiveStep(idx);
  };

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="w-full bg-[#FAF8F2] border border-[#E4DFD3] p-6 md:p-8 rounded-[30px] relative overflow-hidden shadow-[0_24px_60px_-28px_rgba(10,10,10,0.16)]"
    >
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#E4DFD3] mb-7">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-[#E8693C]" />
          <div className="w-2.5 h-2.5 rounded-full bg-[#FDE351]" />
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          <span className="font-mono text-[11px] text-[#57564F] uppercase tracking-widest font-semibold ml-2">
            Live autopilot simulation
          </span>
        </div>
        <div className="text-xs font-mono text-[#0A0A0A] bg-[#FDE351] border border-[#D8B020] px-3 py-1 rounded-full flex items-center gap-1.5 select-none font-bold uppercase tracking-wider">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" /> Autopilot Active
        </div>
      </div>

      {/* Grid of 6 Interactive Steps */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5 relative z-10">
        {steps.map((step, idx) => {
          const isSelected = activeStep === idx;
          const isPassed = activeStep > idx;

          return (
            <button
              key={step.title}
              type="button"
              onClick={() => handleSelect(idx)}
              className={`relative flex flex-col p-4 rounded-2xl border transition-colors duration-200 cursor-pointer text-left h-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A0A0A] ${
                isSelected
                  ? 'bg-white border-[#0A0A0A] shadow-md ring-2 ring-[#FDE351]'
                  : isPassed
                    ? 'bg-white border-[#E4DFD3]'
                    : 'bg-[#F4F1EA] border-transparent hover:border-[#E4DFD3]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-1.5 mb-3 w-full">
                <span
                  className={`whitespace-nowrap font-mono text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                    isSelected
                      ? 'bg-[#0A0A0A] mockup-dark text-[#FDE351]'
                      : isPassed
                        ? 'bg-emerald-100 text-emerald-900'
                        : 'bg-[#E4DFD3] text-[#57564F]'
                  }`}
                >
                  0{idx + 1}
                </span>
                <span className="whitespace-nowrap text-[10.5px] font-semibold text-[#57564F]">
                  {step.badge}
                </span>
              </div>

              <div
                className={`w-8 h-8 rounded-xl border flex items-center justify-center mb-3 transition-colors ${
                  isSelected
                    ? 'bg-[#FDE351] border-[#D8B020] text-[#0A0A0A]'
                    : 'bg-white border-[#E4DFD3] text-[#0A0A0A]'
                }`}
              >
                {step.icon}
              </div>

              <span className="text-sm font-bold text-[#0A0A0A] mb-1 block">
                {step.title}
              </span>

              <p className="text-[12px] text-[#57564F] leading-snug mt-auto">
                {step.detail}
              </p>
            </button>
          );
        })}
      </div>

      {/* Console details of active step in Dark Bento */}
      <div className="mockup-dark fz-dark-grid mt-7 bg-[#0A0A0A] border border-white/10 p-5 sm:p-6 rounded-2xl text-left font-mono relative overflow-hidden">
        <div className="text-[11px] text-white/55 uppercase tracking-widest mb-3 flex items-center justify-between">
          <span>Pipeline Step Telemetry</span>
          <span className="text-[#FDE351] font-bold">Step {activeStep + 1} / 6</span>
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeStep}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: TERRA_EASE }}
            className="text-[13px] leading-relaxed space-y-1 text-white/80"
          >
            <p className="text-white font-semibold">
              &gt; Node: {steps[activeStep].title.toUpperCase()}
            </p>
            <p className="text-white/60">
              [STATUS] Meta Graph API webhook synced · Verification active
            </p>
            <p className="text-[#FDE351] font-medium">
              [DETAIL] {steps[activeStep].detail}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
