import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, LifeBuoy, ShieldCheck, Wrench } from 'lucide-react';
import MarketingLayout from '../components/MarketingLayout';
import { Reveal, RevealText } from '../components/motion/Reveal';

const SETUP_STEPS = [
  {
    step: '1. Switch to an Instagram Professional account',
    detail: 'In the Instagram mobile app, open Settings → Account type and switch to Business or Creator.',
  },
  {
    step: '2. Link a Facebook Page',
    detail: 'Go to Edit profile → Public business information → Page and link the Facebook Page you manage.',
  },
  {
    step: '3. Allow access to messages',
    detail: 'Open Instagram Settings → Privacy → Messages and toggle on "Allow access to messages".',
  },
  {
    step: '4. Connect inside Flazly',
    detail: 'Open Instagram connection in your Flazly sidebar, click Connect with Facebook, and approve all requested permissions.',
  },
];

const HelpCenterPage: React.FC = () => {
  return (
    <MarketingLayout
      title="Help Center — Flazly"
      description="Step-by-step setup guide for connecting your Instagram Professional account, troubleshooting webhooks, and contacting Flazly support."
    >
      <section className="pt-16 pb-10 md:pt-24 px-6 text-center max-w-4xl mx-auto">
        <Reveal immediate y={8} className="mb-4">
          <span className="lp-eyebrow">Help Center</span>
        </Reveal>
        <RevealText as="h1" immediate delay={0.08} className="text-[36px] sm:text-[48px] font-bold tracking-tight mb-4">
          Setup guides &amp; troubleshooting
        </RevealText>
        <Reveal as="p" immediate delay={0.18} className="text-base sm:text-lg text-[#535479] max-w-2xl mx-auto">
          Everything you need to connect your Instagram account, configure automations, and resolve Meta permission issues.
        </Reveal>
      </section>

      <section className="pb-20 px-6 max-w-5xl mx-auto space-y-10">
        <div className="rounded-2xl border border-[#E8EBF4] bg-white p-6 sm:p-8">
          <h2 className="text-xl font-bold text-[#0E0B3D] mb-6 flex items-center gap-2">
            <BookOpen size={20} className="text-[#1463FF]" /> Instagram Connection Checklist
          </h2>
          <div className="grid sm:grid-cols-2 gap-5">
            {SETUP_STEPS.map((item) => (
              <div key={item.step} className="rounded-xl bg-[#F7F9FC] p-5 border border-[#E8EBF4]">
                <h3 className="text-sm font-semibold text-[#0E0B3D] mb-1.5">{item.step}</h3>
                <p className="text-sm text-[#535479] leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="rounded-2xl border border-[#E8EBF4] bg-white p-6">
            <Wrench size={20} className="text-[#1463FF] mb-3" />
            <h3 className="text-base font-semibold text-[#0E0B3D] mb-2">DMs or comments not arriving?</h3>
            <p className="text-sm text-[#535479] leading-relaxed mb-4">
              Reconnect from Instagram connection in the sidebar and approve every permission Facebook asks for, and ensure &ldquo;Allow access to messages&rdquo; is enabled in Instagram.
            </p>
            <Link to="/faq" className="text-sm font-semibold text-[#1463FF] inline-flex items-center gap-1 hover:underline">
              Read FAQ <ArrowRight size={14} />
            </Link>
          </div>

          <div className="rounded-2xl border border-[#E8EBF4] bg-white p-6">
            <ShieldCheck size={20} className="text-[#1463FF] mb-3" />
            <h3 className="text-base font-semibold text-[#0E0B3D] mb-2">Security &amp; Data Deletion</h3>
            <p className="text-sm text-[#535479] leading-relaxed mb-4">
              Learn how Meta OAuth tokens are encrypted at rest and how to revoke access or request workspace deletion.
            </p>
            <Link to="/data-deletion" className="text-sm font-semibold text-[#1463FF] inline-flex items-center gap-1 hover:underline">
              Data Deletion guide <ArrowRight size={14} />
            </Link>
          </div>

          <div className="rounded-2xl border border-[#E8EBF4] bg-white p-6">
            <LifeBuoy size={20} className="text-[#1463FF] mb-3" />
            <h3 className="text-base font-semibold text-[#0E0B3D] mb-2">Need direct help?</h3>
            <p className="text-sm text-[#535479] leading-relaxed mb-4">
              Reach our team directly or request a live walkthrough of your Instagram workflow.
            </p>
            <Link to="/contact" className="text-sm font-semibold text-[#1463FF] inline-flex items-center gap-1 hover:underline">
              Contact &amp; Demo <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
};

export default HelpCenterPage;
