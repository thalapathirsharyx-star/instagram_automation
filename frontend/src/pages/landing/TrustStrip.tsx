import React from 'react';
import { CheckCircle2, Lock, Bot, Users, Database, Workflow } from 'lucide-react';

const ITEMS = [
  { label: 'Meta-Approved Graph API', icon: <CheckCircle2 size={15} className="text-emerald-600 shrink-0" /> },
  { label: 'Official Meta OAuth Security', icon: <Lock size={15} className="text-[#0A0A0A] shrink-0" /> },
  { label: 'AI-Powered Conversations', icon: <Bot size={15} className="text-[#E8693C] shrink-0" /> },
  { label: 'Human Takeover Available', icon: <Users size={15} className="text-[#0A0A0A] shrink-0" /> },
  { label: 'Sheets & CRM Sync', icon: <Database size={15} className="text-[#1463FF] shrink-0" /> },
  { label: 'Webhook Support', icon: <Workflow size={15} className="text-[#0A0A0A] shrink-0" /> },
];

export const TrustStrip: React.FC = () => {
  return (
    <section className="py-5 border-y border-[#0A0A0A]/10 bg-[#ECE8DE]/65 relative z-10 overflow-hidden select-none fz-marquee">
      <div className="fz-marquee-track items-center gap-10 px-6">
        {ITEMS.map((item) => (
          <span
            key={item.label}
            className="inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-[#0A0A0A]/80 whitespace-nowrap"
          >
            {item.icon}
            {item.label}
          </span>
        ))}
        {ITEMS.map((item) => (
          <span
            key={`dup-${item.label}`}
            aria-hidden="true"
            className="inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-[#0A0A0A]/80 whitespace-nowrap"
          >
            {item.icon}
            {item.label}
          </span>
        ))}
      </div>
    </section>
  );
};
