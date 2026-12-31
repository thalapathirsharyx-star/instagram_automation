import React, { useState } from 'react';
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
      <section className="pt-16 pb-20 md:pt-24 px-6 max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <Reveal immediate y={8} className="mb-4">
            <span className="lp-eyebrow">Contact &amp; Demo</span>
          </Reveal>
          <RevealText as="h1" immediate delay={0.08} className="text-[36px] sm:text-[48px] font-bold tracking-tight mb-4">
            Talk to us
          </RevealText>
          <Reveal as="p" immediate delay={0.18} className="text-base sm:text-lg text-[#535479] max-w-xl mx-auto">
            Have questions about plans, Meta onboarding, or want a guided walkthrough? Send us a note or email us directly.
          </Reveal>
        </div>

        <div className="grid md:grid-cols-3 gap-8 items-start">
          <div className="rounded-2xl border border-[#E8EBF4] bg-white p-6 space-y-4">
            <div className="w-10 h-10 rounded-xl bg-[#1463FF]/10 text-[#1463FF] flex items-center justify-center">
              <Mail size={18} />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#0E0B3D]">Support &amp; Sales</h2>
              <p className="text-sm text-[#535479] mt-1">
                Reach the Flazly team directly by email:
              </p>
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="inline-block mt-2 text-sm font-semibold text-[#1463FF] hover:underline break-all"
              >
                {SUPPORT_EMAIL}
              </a>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="md:col-span-2 rounded-2xl border border-[#E8EBF4] bg-white p-6 sm:p-8 space-y-4 shadow-sm">
            {submitted && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
                <CheckCircle2 size={16} className="shrink-0" />
                Your email client has been opened with your inquiry details. You can also email {SUPPORT_EMAIL} directly.
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-name" className="block text-sm font-medium text-[#0E0B3D] mb-1.5">Name</label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Cooper"
                  className="w-full rounded-lg border border-[#E8EBF4] px-3.5 py-2.5 text-sm outline-none focus:border-[#1463FF]"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="block text-sm font-medium text-[#0E0B3D] mb-1.5">Work email</label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full rounded-lg border border-[#E8EBF4] px-3.5 py-2.5 text-sm outline-none focus:border-[#1463FF]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-company" className="block text-sm font-medium text-[#0E0B3D] mb-1.5">Company or Instagram handle</label>
              <input
                id="contact-company"
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="@yourbrand"
                className="w-full rounded-lg border border-[#E8EBF4] px-3.5 py-2.5 text-sm outline-none focus:border-[#1463FF]"
              />
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-sm font-medium text-[#0E0B3D] mb-1.5">How can we help?</label>
              <textarea
                id="contact-message"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your Instagram workflow or what you'd like to see in a demo."
                className="w-full rounded-lg border border-[#E8EBF4] px-3.5 py-2.5 text-sm outline-none focus:border-[#1463FF]"
              />
            </div>

            <button
              type="submit"
              className="btn-premium-cta px-6 py-3 text-sm inline-flex items-center gap-2 cursor-pointer"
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
