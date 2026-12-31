import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Reveal, RevealText } from '../../components/motion/Reveal';
import { ScrollReveal } from '../../components/motion/ScrollReveal';
import {
  Inbox,
  Bot,
  Workflow,
  BarChart3,
  Sliders,
  Sparkles,
  Send,
  Database,
  Upload,
  FileText,
  Plus,
  MessageCircle,
  Check,
} from 'lucide-react';

type TabType = 'inbox' | 'agent' | 'builder' | 'analytics' | 'settings';

interface ProductShowcaseProps {
  defaultTab?: TabType;
  singleTab?: boolean;
}

export const ProductShowcase: React.FC<ProductShowcaseProps> = ({
  defaultTab = 'inbox',
  singleTab = false,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>(defaultTab);

  const tabs = [
    { id: 'inbox' as TabType, label: 'Smart Inbox', icon: <Inbox size={14} /> },
    { id: 'agent' as TabType, label: 'AI Agent (Flazly)', icon: <Bot size={14} /> },
    { id: 'builder' as TabType, label: 'Automation Builder', icon: <Workflow size={14} /> },
    { id: 'analytics' as TabType, label: 'Analytics', icon: <BarChart3 size={14} /> },
    { id: 'settings' as TabType, label: 'Integrations & Settings', icon: <Sliders size={14} /> },
  ];

  return (
    <section
      id={singleTab ? undefined : 'demo'}
      className={`w-full max-w-6xl mx-auto px-6 ${singleTab ? 'py-6' : 'py-16'} scroll-mt-20`}
    >
      {!singleTab && (
        <>
          <div className="text-center max-w-2xl mx-auto mb-6">
            <Reveal as="span" y={8} className="lp-eyebrow">
              Interactive Dashboard Preview
            </Reveal>
            <RevealText as="h2" className="lp-title text-2xl sm:text-4xl font-bold tracking-tight text-[#0A0A0A] mt-2 mb-3">
              Explore The Full Flazly Platform
            </RevealText>
            <Reveal as="p" delay={0.15} className="text-base text-[#57564F] leading-relaxed">
              Toggle through live modules to see how Flazly handles conversations, builds automations, and tracks leads.
            </Reveal>
          </div>

          <div
            role="tablist"
            aria-label="Product Modules"
            className="flex flex-wrap items-center justify-center gap-1 p-1.5 bg-[#ECE8DE] border border-[#E4DFD3] rounded-[28px] sm:rounded-full mx-auto w-fit mb-6"
          >
            {tabs.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={isSelected}
                  id={`tab-${tab.id}`}
                  aria-controls={`panel-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2.5 rounded-full text-[13px] font-semibold transition-colors flex items-center gap-2 cursor-pointer ${
                    isSelected
                      ? 'mockup-dark bg-[#0A0A0A] text-[#FDE351] shadow-sm'
                      : 'text-[#57564F] hover:text-[#0A0A0A]'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              );
            })}
          </div>
        </>
      )}

      {/* Main Showcase Panel in Warm Obsidian #0A0A0A Bento */}
      <ScrollReveal radius={28} inset={4} scale={0.95} rise={30} className="mockup-dark fz-dark-grid w-full max-w-6xl mx-auto rounded-[28px] bg-[#0A0A0A] border border-white/12 shadow-2xl overflow-hidden min-h-[500px] flex flex-col">
        {/* Top Window Bar */}
        <div className="h-11 bg-black/55 border-b border-white/10 flex items-center justify-between px-5 shrink-0 select-none">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-[#E8693C]" />
            <div className="w-2.5 h-2.5 rounded-full bg-[#FDE351]" />
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          </div>
          <span className="font-mono text-[10px] text-white/60 font-bold uppercase tracking-widest">
            Flazly Workspace · {tabs.find((t) => t.id === activeTab)?.label}
          </span>
          <div className="w-12" />
        </div>

        <div
          role="tabpanel"
          id={`panel-${activeTab}`}
          aria-labelledby={`tab-${activeTab}`}
          className="flex-1 p-4 md:p-6 flex flex-col"
        >
          <AnimatePresence mode="wait">
            {activeTab === 'inbox' && <InboxMockup key="inbox" />}
            {activeTab === 'agent' && (
              <MockupWrapper key="agent">
                <AgentMockup />
              </MockupWrapper>
            )}
            {activeTab === 'builder' && (
              <MockupWrapper key="builder">
                <BuilderMockup />
              </MockupWrapper>
            )}
            {activeTab === 'analytics' && (
              <MockupWrapper key="analytics">
                <AnalyticsMockup />
              </MockupWrapper>
            )}
            {activeTab === 'settings' && (
              <MockupWrapper key="settings">
                <SettingsMockup />
              </MockupWrapper>
            )}
          </AnimatePresence>
        </div>
      </ScrollReveal>
    </section>
  );
};

const MockupWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -8 }}
    transition={{ duration: 0.22 }}
    className="w-full flex-grow flex flex-col min-h-[420px]"
  >
    {children}
  </motion.div>
);

// Sub-Mockup 1: Inbox Dashboard
const InboxMockup = () => {
  const [aiPaused, setAiPaused] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.22 }}
      className="grid lg:grid-cols-[220px_1fr_240px] gap-4 min-h-[420px] items-stretch text-left"
    >
      {/* Left Chat List Panel */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-3 flex flex-col gap-2">
        <span className="font-mono text-[9.5px] font-bold text-white/50 uppercase tracking-wider px-2 mb-1">
          Conversations
        </span>

        <div className="p-2.5 rounded-xl bg-white/10 border border-[#FDE351]/45 flex flex-col gap-1">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-white">@daniel_k</span>
            <span className="text-[8px] font-bold text-[#0A0A0A] bg-[#FDE351] px-1.5 py-0.5 rounded">
              {aiPaused ? 'Human' : 'Autopilot'}
            </span>
          </div>
          <span className="text-[10px] text-white/70 truncate">Wants custom sizes info</span>
          <span className="text-[8.5px] text-[#FDE351] font-semibold mt-0.5">High Intent</span>
        </div>

        <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/8 flex flex-col gap-1 opacity-75">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-white/90">@sarah.fit</span>
            <span className="text-[8px] text-emerald-300 font-bold bg-emerald-500/15 px-1.5 py-0.5 rounded">Lead</span>
          </div>
          <span className="text-[10px] text-white/55 truncate">Qualified lead: Fitness</span>
          <span className="text-[8.5px] text-white/50 mt-0.5">Synced to CRM</span>
        </div>

        <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/8 flex flex-col gap-1 opacity-75">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-white/90">@hype_brands</span>
            <span className="text-[8px] text-[#F2B544] font-bold bg-[#F2B544]/15 px-1.5 py-0.5 rounded">Review</span>
          </div>
          <span className="text-[10px] text-white/55 truncate">Requests bulk quote</span>
          <span className="text-[8.5px] text-[#F2B544] mt-0.5">Team Notified</span>
        </div>
      </div>

      {/* Middle Chat Feed Panel */}
      <div className="bg-white/[0.03] border border-white/10 rounded-2xl flex flex-col overflow-hidden relative">
        <div className="p-3 bg-black/50 border-b border-white/10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center text-[9px] font-bold text-white">
              DK
            </div>
            <div>
              <span className="text-xs font-bold text-white block leading-tight">Daniel Kreuger (@daniel_k)</span>
              <span className="text-[9px] text-emerald-400 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Active Now
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 bg-[#FDE351]/15 border border-[#FDE351]/30 px-2.5 py-1 rounded-full text-[9px] font-bold text-[#FDE351]">
            <Sparkles size={9} /> {aiPaused ? 'Human Takeover' : 'Autopilot Running'}
          </div>
        </div>

        <div className="flex-1 p-3.5 space-y-3 overflow-y-auto max-h-[300px]">
          <div className="flex gap-2 max-w-[85%]">
            <div className="bg-white/10 border border-white/10 px-3 py-2 rounded-2xl rounded-tl-sm">
              <p className="text-[11px] text-white/90">Hi! Do you have the linen set in Medium? How much is it?</p>
            </div>
          </div>

          <div className="flex gap-2 max-w-[85%] ml-auto justify-end">
            <div className="bg-[#FDE351] px-3 py-2 rounded-2xl rounded-tr-sm text-[#0A0A0A]">
              <p className="text-[11px] font-medium">Yes! Medium is in stock for ₹2,499 with nationwide shipping. Want a checkout link?</p>
              <span className="text-[7px] font-bold uppercase tracking-wider opacity-70 mt-1 block">✦ Automated by Flazly</span>
            </div>
          </div>

          <div className="flex gap-2 max-w-[85%]">
            <div className="bg-white/10 border border-white/10 px-3 py-2 rounded-2xl rounded-tl-sm">
              <p className="text-[11px] text-white/90">Yes please! Send details to daniel@example.com</p>
            </div>
          </div>

          <div className="flex gap-2 max-w-[85%] ml-auto justify-end">
            <div className="bg-[#FDE351] px-3 py-2 rounded-2xl rounded-tr-sm text-[#0A0A0A]">
              <p className="text-[11px] font-medium">Saved daniel@example.com! Sending your details right away.</p>
              <span className="text-[7px] font-bold uppercase tracking-wider opacity-70 mt-1 block">✦ Lead Captured</span>
            </div>
          </div>
        </div>

        <div className="p-2.5 border-t border-white/10 bg-black/40 flex items-center gap-2">
          <div className="flex-1 bg-white/8 border border-white/10 rounded-xl h-8 px-3 flex items-center text-[10px] text-white/60 truncate">
            {aiPaused
              ? 'Autopilot paused for @daniel_k — reply directly...'
              : 'AI is responding. Click Pause AI to take over manually...'}
          </div>
          <button
            type="button"
            onClick={() => setAiPaused((v) => !v)}
            className="h-8 px-3 rounded-xl text-[10px] font-bold bg-[#FDE351] text-[#0A0A0A] cursor-pointer shrink-0 hover:bg-[#ffe86b] transition-colors"
          >
            {aiPaused ? 'Resume AI' : 'Pause AI'}
          </button>
        </div>
      </div>

      {/* Right Lead Intelligence Sidebar */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col gap-4 text-left">
        <span className="font-mono text-[9.5px] font-bold text-white/50 uppercase tracking-widest">
          Lead Intelligence
        </span>

        <div className="flex flex-col items-center gap-1.5 border-b border-white/10 pb-3">
          <div className="w-11 h-11 rounded-full bg-white/15 flex items-center justify-center text-xs font-bold text-white">
            DK
          </div>
          <span className="text-xs font-bold text-white">@daniel_k</span>
          <span className="text-[9px] bg-[#FDE351] text-[#0A0A0A] px-2.5 py-0.5 rounded-full font-bold">
            High-Intent Lead
          </span>
        </div>

        <div className="space-y-3 text-[11px]">
          <div>
            <span className="text-white/50 block text-[10px]">Email Address</span>
            <span className="text-white font-semibold">daniel@example.com</span>
          </div>
          <div>
            <span className="text-white/50 block text-[10px]">Stage</span>
            <span className="text-white font-semibold">{aiPaused ? 'With a person' : 'Open (AI Active)'}</span>
          </div>
          <div>
            <span className="text-white/50 block text-[10px]">Extracted Interest</span>
            <span className="text-white font-semibold">Linen Set (Medium)</span>
          </div>
          <div>
            <span className="text-white/50 block text-[10px] mb-1">Integrations Synced</span>
            <div className="flex flex-wrap gap-1.5">
              <span className="text-[9px] font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-500/25 px-2 py-0.5 rounded">Sheets</span>
              <span className="text-[9px] font-bold text-[#FDE351] bg-[#FDE351]/15 border border-[#FDE351]/25 px-2 py-0.5 rounded">HubSpot</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// Sub-Mockup 2: AI Agent Instructions
const AgentMockup = () => (
  <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-4 min-h-[420px] items-stretch text-left">
    <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col gap-4">
      <span className="font-mono text-[10px] font-bold text-white/55 uppercase tracking-widest border-b border-white/10 pb-2">
        AI Agent Setup
      </span>

      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-bold text-white/85">Agent Persona / System Prompt</label>
        <textarea
          readOnly
          value="You are Flazly, an AI sales representative. Your tone should be friendly, helpful, and outcome-oriented. Answer questions from our uploaded catalog and FAQs, capture customer emails or phone numbers naturally, and pause when a team member steps in."
          className="w-full h-28 bg-black/50 border border-white/12 rounded-xl p-3 text-[11px] text-white/80 leading-relaxed resize-none outline-none"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-bold text-white/85">Grounding Mode</span>
          <div className="bg-black/50 border border-white/12 rounded-xl p-3 flex items-center justify-between">
            <span className="text-[11px] text-[#FDE351] font-semibold">FAQ + Docs First</span>
            <Check size={13} className="text-emerald-400" />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-bold text-white/85">Tone Type</span>
          <div className="bg-black/50 border border-white/12 rounded-xl p-2.5 flex gap-1.5">
            <span className="text-[9.5px] font-bold bg-[#FDE351] text-[#0A0A0A] px-2.5 py-0.5 rounded">Warm &amp; Sales</span>
            <span className="text-[9.5px] font-bold text-white/55 px-2 py-0.5 rounded">Concise FAQ</span>
          </div>
        </div>
      </div>
    </div>

    <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col gap-4 text-left">
      <span className="font-mono text-[10px] font-bold text-white/55 uppercase tracking-widest border-b border-white/10 pb-2">
        Knowledge Docs
      </span>
      <p className="text-[11px] text-white/70 leading-normal font-medium">
        Upload catalogs, spreadsheets, FAQs, or policies. Flazly indexes them automatically.
      </p>

      <div className="border border-dashed border-white/20 rounded-xl p-4 text-center bg-black/40 flex flex-col items-center justify-center gap-2">
        <Upload size={18} className="text-[#FDE351]" />
        <span className="text-[11px] font-bold text-white">Drop PDF or TXT files here</span>
        <span className="text-[9.5px] text-white/55">Uploaded documents power grounded replies</span>
      </div>

      <div className="space-y-2 mt-auto">
        <div className="bg-white/[0.04] border border-white/10 p-2.5 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <FileText size={14} className="text-[#FDE351] shrink-0" />
            <span className="text-[10.5px] font-bold text-white/90 truncate">Product_Catalog_2026.pdf</span>
          </div>
          <span className="text-[9px] font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-500/25 px-2 py-0.5 rounded">
            Trained
          </span>
        </div>

        <div className="bg-white/[0.04] border border-white/10 p-2.5 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <FileText size={14} className="text-[#FDE351] shrink-0" />
            <span className="text-[10.5px] font-bold text-white/90 truncate">return_and_shipping_rules.txt</span>
          </div>
          <span className="text-[9px] font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-500/25 px-2 py-0.5 rounded">
            Trained
          </span>
        </div>
      </div>
    </div>
  </div>
);

// Sub-Mockup 3: Automation Workflow Builder
const BuilderMockup = () => (
  <div className="flex flex-col min-h-[420px] text-left">
    <div className="flex justify-between items-center border-b border-white/10 pb-3 mb-4 shrink-0">
      <div>
        <span className="font-mono text-[10px] font-bold text-white/55 uppercase tracking-widest block">
          Automation Editor
        </span>
        <span className="text-xs font-bold text-white mt-0.5 block">
          Recipe: Comment &quot;GUIDE&quot; to Private DM
        </span>
      </div>
      <span className="btn-premium-cta px-3.5 py-1.5 text-[10px] font-bold inline-flex items-center gap-1">
        <Plus size={11} /> Active Rule
      </span>
    </div>

    <div className="flex-1 bg-white/[0.03] border border-white/10 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-center items-center gap-4">
      <div className="bg-black/65 border border-white/15 p-3.5 rounded-2xl w-72 shadow-md relative z-10 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-[#FDE351] shrink-0">
          <MessageCircle size={16} />
        </div>
        <div>
          <span className="font-mono text-[9px] font-bold text-white/55 uppercase tracking-wider block">1. Trigger</span>
          <span className="text-[11px] font-bold text-white">User comments &quot;GUIDE&quot; on Reel</span>
        </div>
      </div>

      <div className="w-0.5 h-5 bg-[#FDE351]/60" />

      <div className="bg-black/65 border border-[#FDE351]/60 p-3.5 rounded-2xl w-72 shadow-md relative z-10 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-[#FDE351] text-[#0A0A0A] flex items-center justify-center shrink-0">
          <Send size={15} />
        </div>
        <div>
          <span className="font-mono text-[9px] font-bold text-[#FDE351] uppercase tracking-wider block">2. Action</span>
          <span className="text-[11px] font-bold text-white">Send private DM with guide link</span>
        </div>
      </div>

      <div className="w-0.5 h-5 bg-emerald-400/60" />

      <div className="bg-black/65 border border-emerald-400/40 p-3.5 rounded-2xl w-72 shadow-md relative z-10 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
          <Database size={16} />
        </div>
        <div>
          <span className="font-mono text-[9px] font-bold text-emerald-300 uppercase tracking-wider block">3. Integration Sync</span>
          <span className="text-[11px] font-bold text-white">Tag follower &amp; sync to Sheets</span>
        </div>
      </div>
    </div>
  </div>
);

// Sub-Mockup 4: Analytics Overview (factual status summary)
const AnalyticsMockup = () => (
  <div className="grid lg:grid-cols-2 gap-4 min-h-[420px] items-stretch text-left">
    <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col justify-between">
      <div>
        <span className="font-mono text-[10px] font-bold text-white/55 uppercase tracking-widest block mb-1">
          Channel Visibility
        </span>
        <p className="text-xs text-white/70">Track captured leads, replies, and human takeover events inside your workspace.</p>
      </div>
      <div className="space-y-3 my-4">
        {[
          { name: 'DM Replies Automated', badge: '24/7 Active' },
          { name: 'Comment-to-DM Triggers', badge: 'Per Post / Reel' },
          { name: 'Manual Human Takeovers', badge: 'One-Click Pause' },
        ].map((item) => (
          <div key={item.name} className="rounded-xl bg-black/50 border border-white/10 px-4 py-3 flex items-center justify-between">
            <span className="text-xs font-semibold text-white">{item.name}</span>
            <span className="font-mono text-[10px] text-[#FDE351] font-bold">{item.badge}</span>
          </div>
        ))}
      </div>
      <span className="font-mono text-[10px] text-white/50">Plan limits scale cleanly: 250 Free · 25,000 Pro · 75,000 Business</span>
    </div>

    <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col justify-between">
      <span className="font-mono text-[10px] font-bold text-white/55 uppercase tracking-widest block">
        Lead Pipeline Stages
      </span>
      <div className="space-y-2.5 my-4">
        {[
          { stage: 'Open', desc: 'Initial AI response & qualification active', chip: 'Auto' },
          { stage: 'With a person', desc: 'Human team stepped in via Smart Inbox', chip: 'Paused' },
          { stage: 'Marked as buyer', desc: 'Email/phone captured and synced to CRM', chip: 'Converted' },
        ].map((s) => (
          <div key={s.stage} className="rounded-xl bg-white/[0.04] border border-white/10 p-3 flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-white">{s.stage}</p>
              <p className="text-[10.5px] text-white/60">{s.desc}</p>
            </div>
            <span className="text-[9.5px] font-bold px-2 py-0.5 rounded bg-[#FDE351] text-[#0A0A0A]">
              {s.chip}
            </span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// Sub-Mockup 5: Settings / Integrations
const SettingsMockup = () => (
  <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-4 min-h-[420px] items-stretch text-left">
    <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col justify-between">
      <div>
        <span className="font-mono text-[10px] font-bold text-white/55 uppercase tracking-widest mb-1 border-b border-white/10 pb-2 block">
          Platform Connections
        </span>
        <span className="text-[10.5px] text-white/70 font-medium">
          Sync customer details and triggers to your workspace tools automatically.
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 my-4">
        <div className="p-3 bg-white/[0.04] border border-[#FDE351]/30 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold block text-white">Instagram Business</span>
            <span className="text-[9px] text-emerald-400 flex items-center gap-1 font-semibold mt-0.5">● Meta OAuth</span>
          </div>
          <Check size={14} className="text-emerald-400 shrink-0" />
        </div>

        <div className="p-3 bg-white/[0.04] border border-[#FDE351]/30 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold block text-white">Google Sheets</span>
            <span className="text-[9px] text-emerald-400 flex items-center gap-1 font-semibold mt-0.5">● Active Sync</span>
          </div>
          <Check size={14} className="text-emerald-400 shrink-0" />
        </div>

        <div className="p-3 bg-white/[0.04] border border-[#FDE351]/30 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold block text-white">HubSpot CRM</span>
            <span className="text-[9px] text-emerald-400 flex items-center gap-1 font-semibold mt-0.5">● Contact Push</span>
          </div>
          <Check size={14} className="text-emerald-400 shrink-0" />
        </div>

        <div className="p-3 bg-white/[0.02] border border-white/10 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold block text-white/80">Custom Webhook</span>
            <span className="text-[9px] text-[#FDE351] mt-0.5">JSON Events</span>
          </div>
          <Plus size={14} className="text-[#FDE351] shrink-0" />
        </div>
      </div>

      <div className="bg-black/50 border border-white/10 rounded-xl p-3 flex items-center justify-between font-mono text-[10px] text-white/75">
        <span>Meta Webhook Signature Verification</span>
        <span className="text-emerald-400 font-bold uppercase">HMAC-SHA256</span>
      </div>
    </div>

    <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col gap-4">
      <span className="font-mono text-[10px] font-bold text-white/55 uppercase tracking-widest border-b border-white/10 pb-2 block">
        Custom Webhooks
      </span>
      <p className="text-[11px] text-white/70 leading-normal font-medium">
        Send webhook payloads to your backend on new lead captures, status changes, or conversation updates.
      </p>

      <div className="bg-black/50 border border-[#FDE351]/30 p-3.5 rounded-xl text-left">
        <span className="font-mono text-[9px] font-bold text-white/60 uppercase block">Webhook Endpoint</span>
        <span className="text-[10.5px] font-mono text-white mt-1 block truncate">https://api.yourdomain.com/webhook</span>
        <div className="flex flex-wrap gap-1.5 mt-3">
          <span className="text-[8.5px] font-bold text-[#0A0A0A] bg-[#FDE351] px-2 py-0.5 rounded">lead.captured</span>
          <span className="text-[8.5px] font-bold text-white bg-white/10 border border-white/15 px-2 py-0.5 rounded">lead.updated</span>
        </div>
      </div>
    </div>
  </div>
);
