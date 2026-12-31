import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowRight, Building2, Mail, MapPin, ShieldCheck, Sparkles, Users } from 'lucide-react';
import MarketingLayout from '../components/MarketingLayout';
import PageCTA from '../components/PageCTA';
import { Reveal, RevealText } from '../components/motion/Reveal';

const TERRA_EASE = [0.16, 1, 0.3, 1] as const;

const VALUES = [
  {
    tone: 'is-mint',
    icon: <ShieldCheck size={18} />,
    title: 'Official Meta API First',
    body: 'We build strictly on the official Meta Graph API and OAuth—never scraping, password sharing, or risky workarounds.',
  },
  {
    tone: 'is-amber',
    icon: <Sparkles size={18} />,
    title: 'Grounded, Useful AI',
    body: 'Automation should answer from your own documents and step aside the moment a human teammate takes over.',
  },
  {
    tone: 'is-violet',
    icon: <Users size={18} />,
    title: 'Built by a Small, Focused Team',
    body: 'We are a small engineering and product team obsessed with turning messy Instagram DMs into clean, trackable customer conversations.',
  },
];

const AboutPage: React.FC = () => {
  const valuesRef = useRef<HTMLDivElement>(null);
  const inView = useInView(valuesRef, { once: true, amount: 0.05 });
  const reduceMotion = useReducedMotion();
  const visible = Boolean(inView || reduceMotion);

  return (
    <MarketingLayout
      title="About — Flazly"
      description="Meet the small team behind Flazly and learn why we built an Instagram DM, comment, and story automation CRM on the official Meta Graph API."
    >
      <section className="pt-8 pb-8 md:pt-12 px-4 sm:px-6 max-w-6xl mx-auto">
        <div className="fz-hero-slab px-6 py-10 sm:px-10 md:px-12">
          <div className="max-w-3xl">
            <Reveal immediate y={8} className="mb-3">
              <span className="lp-eyebrow">About Flazly</span>
            </Reveal>
            <RevealText as="h1" immediate delay={0.08} className="text-[36px] sm:text-[48px] font-bold tracking-tight text-[#0A0A0A] mb-5 text-balance leading-[1.06]">
              Built by a small team to help businesses never miss an <span className="fz-sticker">Instagram lead</span>
            </RevealText>
            <Reveal as="p" immediate delay={0.18} className="text-base sm:text-lg text-[#57564F] leading-relaxed">
              Every day, creators, agencies, and online brands lose high-intent buyers inside unanswered DMs, post comments, and story replies. We built Flazly to turn those conversations into structured leads—without losing the human touch.
            </Reveal>
          </div>
        </div>
      </section>

      <section className="py-6 px-6 max-w-6xl mx-auto grid lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-[28px] border border-[#E4DFD3] bg-white p-7 sm:p-8 flex flex-col justify-between space-y-5 text-sm sm:text-base text-[#57564F] leading-relaxed">
          <div className="space-y-4">
            <span className="font-mono text-[10.5px] font-bold uppercase tracking-widest text-[#57564F] block">
              Origin
            </span>
            <h2 className="text-2xl font-bold text-[#0A0A0A]">Our story</h2>
            <p>
              Flazly started with a simple observation: small businesses spend hours answering the same pricing, sizing, and availability questions on Instagram—often late at night or in the middle of busy workdays.
            </p>
            <p>
              As a small team of builders, we wanted a tool that connects cleanly through Meta’s official OAuth, learns directly from a business’s own PDFs and FAQs, captures lead details into a CRM, and lets a real person take over any chat in one click.
            </p>
          </div>

          <div className="pt-2 flex flex-wrap gap-3">
            <Link to="/features" className="btn-premium-cta px-6 py-3 text-sm font-bold inline-flex items-center gap-2">
              Explore Features <ArrowRight size={15} />
            </Link>
            <Link to="/security" className="lp-btn-secondary px-6 py-3 text-sm">
              Security &amp; Meta Compliance
            </Link>
          </div>
        </div>

        {/* Dark Company Snapshot Card */}
        <div className="mockup-dark fz-dark-grid lg:col-span-5 rounded-[28px] border border-white/10 bg-[#0A0A0A] text-white p-7 space-y-4 shadow-xl">
          <span className="font-mono text-[10.5px] font-bold uppercase tracking-widest text-[#FDE351] block">
            Snapshot
          </span>
          <h2 className="text-lg font-bold text-white">Company Snapshot</h2>
          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-3 rounded-2xl bg-white/[0.05] border border-white/10 p-4">
              <Building2 size={16} className="text-[#FDE351] shrink-0 mt-0.5" />
              <div>
                <span className="block font-mono text-[10px] font-bold uppercase text-white/55">Company</span>
                <span className="font-semibold text-white">Flazly (Small Independent Team)</span>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-2xl bg-white/[0.05] border border-white/10 p-4">
              <MapPin size={16} className="text-[#FDE351] shrink-0 mt-0.5" />
              <div>
                <span className="block font-mono text-[10px] font-bold uppercase text-white/55">Location</span>
                <span className="font-semibold text-white">India · Remote-first</span>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-2xl bg-white/[0.05] border border-white/10 p-4">
              <Mail size={16} className="text-[#FDE351] shrink-0 mt-0.5" />
              <div>
                <span className="block font-mono text-[10px] font-bold uppercase text-white/55">Contact</span>
                <a href="mailto:app.flazly@gmail.com" className="font-semibold text-[#FDE351] hover:underline">
                  app.flazly@gmail.com
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Clay Pillar Values */}
      <section className="py-12 px-6 max-w-6xl mx-auto">
        <h2 className="text-2xl font-bold text-[#0A0A0A] mb-6">What we care about</h2>
        <div ref={valuesRef} className="grid md:grid-cols-3 gap-5">
          {VALUES.map((v, i) => (
            <motion.div
              key={v.title}
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 22 }}
              animate={visible ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.5, delay: i * 0.08, ease: TERRA_EASE }}
              className={`fz-clay-card ${v.tone} text-[#0A0A0A]`}
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-white/85 flex items-center justify-center mb-4">
                  {v.icon}
                </div>
                <h3 className="text-lg font-bold mb-2">{v.title}</h3>
                <p className="text-sm opacity-85 leading-relaxed">{v.body}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <PageCTA
        title="Try Flazly on your Instagram account"
        description="Start free with 250 automated DMs per month, or book a walkthrough with our team."
      />
    </MarketingLayout>
  );
};

export default AboutPage;
