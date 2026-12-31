import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Mail, Send } from 'lucide-react';
import MarketingLayout from '../components/MarketingLayout';
import { Reveal, RevealText } from '../components/motion/Reveal';

const SUPPORT_EMAIL = 'app.flazly@gmail.com';

const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Flazly Demo / Inquiry from ${name || company || 'Website'}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nCompany: ${company}\n\nMessage:\n${message}`
    );
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;
    setSubmitted(true);
  };

  return (
    <MarketingLayout
      title="Contact & Book a Demo — Flazly"
      description="Get in touch with the Flazly team or request a live walkthrough of Instagram DM and comment automation."
    >
      <section className="pt-8 pb-20 md:pt-12 px-4 sm:px-6 max-w-5xl mx-auto">
        <div className="fz-hero-slab px-6 py-10 sm:px-10 text-center mb-10">
          <Reveal immediate y={8} className="mb-3">
            <span className="lp-eyebrow">Contact &amp; Demo</span>
          </Reveal>
          <RevealText as="h1" immediate delay={0.08} className="text-[36px] sm:text-[48px] font-bold tracking-tight text-[#0A0A0A] mb-4 leading-[1.06]">
            Talk to <span className="fz-sticker">us</span>
          </RevealText>
          <Reveal as="p" immediate delay={0.18} className="text-base sm:text-lg text-[#57564F] max-w-xl mx-auto">
            Have questions about plans, Meta onboarding, or want a guided walkthrough? Send us a note or email us directly.
          </Reveal>
        </div>

        <div className="grid md:grid-cols-3 gap-6 items-stretch">
          {/* Dark Bento Contact Card */}
          <div className="mockup-dark fz-dark-grid rounded-[28px] bg-[#0A0A0A] text-white border border-white/10 p-7 flex flex-col justify-between shadow-xl">
            <div className="space-y-4">
              <div className="w-11 h-11 rounded-2xl bg-[#FDE351] text-[#0A0A0A] flex items-center justify-center">
                <Mail size={18} />
              </div>
              <div>
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#FDE351] block mb-1">
                  Direct Email
                </span>
                <h2 className="text-xl font-bold text-white">Support &amp; Sales</h2>
                <p className="text-sm text-white/70 mt-2 leading-relaxed">
                  Reach the Flazly team directly by email for onboarding help or demo scheduling:
                </p>
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="inline-block mt-3 text-sm font-bold text-[#FDE351] hover:underline break-all"
                >
                  {SUPPORT_EMAIL}
                </a>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-white/10 flex items-center gap-2 font-mono text-[10.5px] text-white/65">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Official Meta App Team
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="md:col-span-2 rounded-[28px] border border-[#E4DFD3] bg-white p-6 sm:p-8 space-y-4 shadow-xs"
          >
            <AnimatePresence>
              {submitted && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 flex items-center gap-2"
                >
                  <CheckCircle2 size={16} className="shrink-0 text-emerald-700" />
                  Your email client has been opened with your inquiry details. You can also email {SUPPORT_EMAIL} directly.
                </motion.div>
              )}
            </AnimatePresence>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-bold uppercase tracking-wider text-[#57564F] mb-1.5">
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Cooper"
                  className="w-full rounded-xl border border-[#E4DFD3] bg-[#FAF8F2] px-3.5 py-2.5 text-sm text-[#0A0A0A] outline-none focus:bg-white focus:border-[#0A0A0A] transition-colors"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="block text-xs font-bold uppercase tracking-wider text-[#57564F] mb-1.5">
                  Work email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full rounded-xl border border-[#E4DFD3] bg-[#FAF8F2] px-3.5 py-2.5 text-sm text-[#0A0A0A] outline-none focus:bg-white focus:border-[#0A0A0A] transition-colors"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-company" className="block text-xs font-bold uppercase tracking-wider text-[#57564F] mb-1.5">
                Company or Instagram handle
              </label>
              <input
                id="contact-company"
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="@yourbrand"
                className="w-full rounded-xl border border-[#E4DFD3] bg-[#FAF8F2] px-3.5 py-2.5 text-sm text-[#0A0A0A] outline-none focus:bg-white focus:border-[#0A0A0A] transition-colors"
              />
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-xs font-bold uppercase tracking-wider text-[#57564F] mb-1.5">
                How can we help?
              </label>
              <textarea
                id="contact-message"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your Instagram workflow or what you'd like to see in a demo."
                className="w-full rounded-xl border border-[#E4DFD3] bg-[#FAF8F2] px-3.5 py-2.5 text-sm text-[#0A0A0A] outline-none focus:bg-white focus:border-[#0A0A0A] transition-colors"
              />
            </div>

            <button
              type="submit"
              className="btn-premium-cta px-7 py-3.5 text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <Send size={15} /> Send inquiry
            </button>
          </form>
        </div>
      </section>
    </MarketingLayout>
  );
};

export default ContactPage;
