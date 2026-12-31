import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Mail, MapPin, ShieldCheck, Sparkles, Users } from 'lucide-react';
import MarketingLayout from '../components/MarketingLayout';
import PageCTA from '../components/PageCTA';
import { Reveal, RevealText } from '../components/motion/Reveal';

const VALUES = [
  {
    icon: <ShieldCheck size={18} />,
    title: 'Official Meta API First',
    body: 'We build strictly on the official Meta Graph API and OAuth—never scraping, password sharing, or risky workarounds.',
  },
  {
    icon: <Sparkles size={18} />,
    title: 'Grounded, Useful AI',
    body: 'Automation should answer from your own documents and step aside the moment a human teammate takes over.',
  },
  {
    icon: <Users size={18} />,
    title: 'Built by a Small, Focused Team',
    body: 'We are a small engineering and product team obsessed with turning messy Instagram DMs into clean, trackable customer conversations.',
  },
];

const AboutPage: React.FC = () => {
  return (
    <MarketingLayout
      title="About — Flazly"
      description="Meet the small team behind Flazly and learn why we built an Instagram DM, comment, and story automation CRM on the official Meta Graph API."
    >
      <section className="pt-16 pb-10 md:pt-24 px-6 max-w-5xl mx-auto">
        <div className="max-w-3xl">
          <Reveal immediate y={8} className="mb-4">
            <span className="lp-eyebrow">About Flazly</span>
          </Reveal>
          <RevealText as="h1" immediate delay={0.08} className="text-[36px] sm:text-[48px] font-bold tracking-tight mb-5 text-balance">
            Built by a small team to help businesses never miss an Instagram lead
          </RevealText>
          <Reveal as="p" immediate delay={0.18} className="text-base sm:text-lg text-[#535479] leading-relaxed">
            Every day, creators, agencies, and online brands lose high-intent buyers inside unanswered DMs, post comments, and story replies. We built Flazly to turn those conversations into structured leads—without losing the human touch.
          </Reveal>
        </div>
      </section>

      <section className="py-6 px-6 max-w-5xl mx-auto grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 rounded-2xl border border-[#E8EBF4] bg-white p-6 sm:p-8 space-y-4 text-sm sm:text-base text-[#535479] leading-relaxed">
          <h2 className="text-xl font-bold text-[#0E0B3D]">Our story</h2>
          <p>
            Flazly started with a simple observation: small businesses spend hours answering the same pricing, sizing, and availability questions on Instagram—often late at night or in the middle of busy workdays.
          </p>
          <p>
            As a small team of builders, we wanted a tool that connects cleanly through Meta’s official OAuth, learns directly from a business’s own PDFs and FAQs, captures lead details into a CRM, and lets a real person take over any chat in one click.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link to="/features" className="btn-premium-cta px-6 py-2.5 text-sm inline-flex items-center gap-2">
              Explore Features <ArrowRight size={15} />
            </Link>
            <Link to="/security" className="lp-btn-secondary px-6 py-2.5 text-sm">
              Security &amp; Meta Compliance
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#E8EBF4] bg-[#F7F9FC] p-6 space-y-4">
          <h2 className="text-base font-bold text-[#0E0B3D]">Company Snapshot</h2>
          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-3 rounded-xl bg-white border border-[#E8EBF4] p-3.5">
              <Building2 size={16} className="text-[#1463FF] shrink-0 mt-0.5" />
              <div>
                <span className="block text-xs font-semibold uppercase text-[#535479]">Company</span>
                <span className="font-medium text-[#0E0B3D]">Flazly (Small Independent Team)</span>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl bg-white border border-[#E8EBF4] p-3.5">
              <MapPin size={16} className="text-[#1463FF] shrink-0 mt-0.5" />
              <div>
                <span className="block text-xs font-semibold uppercase text-[#535479]">Location</span>
                <span className="font-medium text-[#0E0B3D]">India · Remote-first</span>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl bg-white border border-[#E8EBF4] p-3.5">
              <Mail size={16} className="text-[#1463FF] shrink-0 mt-0.5" />
              <div>
                <span className="block text-xs font-semibold uppercase text-[#535479]">Contact</span>
                <a href="mailto:app.flazly@gmail.com" className="font-medium text-[#1463FF] hover:underline">
                  app.flazly@gmail.com
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 px-6 max-w-5xl mx-auto">
        <h2 className="text-xl font-bold text-[#0E0B3D] mb-5">What we care about</h2>
        <div className="grid md:grid-cols-3 gap-5">
          {VALUES.map((v) => (
            <div key={v.title} className="rounded-2xl border border-[#E8EBF4] bg-white p-6">
              <div className="w-9 h-9 rounded-xl bg-[#1463FF]/10 text-[#1463FF] flex items-center justify-center mb-3">
                {v.icon}
              </div>
              <h3 className="text-base font-semibold text-[#0E0B3D] mb-1.5">{v.title}</h3>
              <p className="text-sm text-[#535479] leading-relaxed">{v.body}</p>
            </div>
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
