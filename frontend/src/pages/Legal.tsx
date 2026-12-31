import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUp,
  ChevronDown,
  FileText,
  Mail,
  MapPin,
  RotateCcw,
  Server,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import MarketingLayout from '../components/MarketingLayout';
import { Reveal, RevealText } from '../components/motion/Reveal';
import { scrollToElement, scrollToTop } from '../lib/smoothScroll';

const TERRA_EASE = [0.16, 1, 0.3, 1] as const;

type LegalTab = 'privacy' | 'terms' | 'deletion' | 'refund' | 'subprocessors';

interface TocItem {
  id: string;
  number: string;
  title: string;
}

interface LegalMetaChip {
  label: string;
  value: string;
}

interface LegalDocumentLayoutProps {
  activeTab: LegalTab;
  pageTitle: string;
  metaDescription: string;
  eyebrow: string;
  eyebrowIcon: React.ReactNode;
  heading: string;
  subtitle: string;
  metaChips: LegalMetaChip[];
  toc: TocItem[];
  relatedLinks: { label: string; to: string }[];
  children: React.ReactNode;
}

const LEGAL_NAV_LINKS: { tab: LegalTab; label: string; to: string; icon: React.ReactNode }[] = [
  { tab: 'privacy', label: 'Privacy Policy', to: '/privacy', icon: <ShieldCheck size={13} /> },
  { tab: 'terms', label: 'Terms of Service', to: '/terms', icon: <FileText size={13} /> },
  { tab: 'refund', label: 'Refund Policy', to: '/refund', icon: <RotateCcw size={13} /> },
  { tab: 'subprocessors', label: 'Subprocessors', to: '/subprocessors', icon: <Server size={13} /> },
  { tab: 'deletion', label: 'Data Deletion', to: '/data-deletion', icon: <Trash2 size={13} /> },
];

const LegalNavStrip: React.FC<{ current: LegalTab }> = ({ current }) => (
  <nav aria-label="Legal & Compliance Documents" className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-2">
    <div className="flex flex-wrap gap-2">
      {LEGAL_NAV_LINKS.map((item) => {
        const isCurrent = item.tab === current;
        return (
          <Link
            key={item.tab}
            to={item.to}
            onClick={scrollToTop}
            aria-current={isCurrent ? 'page' : undefined}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors duration-200 ${
              isCurrent
                ? 'mockup-dark bg-[#0A0A0A] text-[#FDE351]'
                : 'border border-[#E4DFD3] bg-white text-[#57564F] hover:text-[#0A0A0A] hover:border-[#0A0A0A]/30'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </Link>
        );
      })}
    </div>
  </nav>
);

const LegalSection: React.FC<{
  id: string;
  number: string;
  title: string;
  isFirst?: boolean;
  children: React.ReactNode;
}> = ({ id, number, title, isFirst = false, children }) => (
  <section
    id={id}
    data-legal-section={id}
    className={`scroll-mt-28 ${isFirst ? '' : 'pt-8 border-t border-[#ECE8DE]'}`}
  >
    <div className="flex items-start sm:items-center gap-3 mb-4">
      <span className="inline-flex items-center justify-center rounded-lg bg-[#F4F1EA] border border-[#E4DFD3] px-2.5 py-1 font-mono text-[11px] font-bold text-[#0A0A0A] shrink-0 mt-0.5 sm:mt-0">
        {number}
      </span>
      <h2 className="text-xl sm:text-[22px] font-bold tracking-tight text-[#0A0A0A] leading-snug">
        {title}
      </h2>
    </div>
    <div className="space-y-4 text-[15px] leading-[1.75] text-[#57564F]">{children}</div>
  </section>
);

const LegalBulletList: React.FC<{
  items: { lead?: string; body: React.ReactNode }[];
}> = ({ items }) => (
  <ul className="space-y-2.5 pt-1">
    {items.map((item, idx) => (
      <li
        key={idx}
        className="flex items-start gap-3 rounded-xl border border-[#ECE8DE] bg-[#FAF8F2]/65 px-4 py-3 text-sm sm:text-[15px] leading-relaxed text-[#57564F]"
      >
        <span
          aria-hidden="true"
          className="w-2 h-2 rounded-full bg-[#0A0A0A] ring-2 ring-[#FDE351] shrink-0 mt-2"
        />
        <div>
          {item.lead && <strong className="font-semibold text-[#0A0A0A]">{item.lead} </strong>}
          {item.body}
        </div>
      </li>
    ))}
  </ul>
);

const LegalDocumentInner: React.FC<LegalDocumentLayoutProps> = ({
  activeTab,
  pageTitle,
  metaDescription,
  eyebrow,
  eyebrowIcon,
  heading,
  subtitle,
  metaChips,
  toc,
  relatedLinks,
  children,
}) => {
  const [activeId, setActiveId] = useState<string>(toc[0]?.id ?? '');
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-legal-section]'));
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const id = visible[0].target.getAttribute('data-legal-section');
          if (id) setActiveId(id);
        }
      },
      { rootMargin: '-112px 0px -65% 0px', threshold: [0, 0.25] }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, [activeTab]);

  const handleJump = (id: string) => {
    setActiveId(id);
    setMobileTocOpen(false);
    const target = document.getElementById(id);
    if (target) scrollToElement(target);
  };

  const activeTocItem = toc.find((item) => item.id === activeId) ?? toc[0];

  return (
    <MarketingLayout title={pageTitle} description={metaDescription}>
      <LegalNavStrip current={activeTab} />

      <section className="pt-4 pb-6 px-4 sm:px-6 max-w-6xl mx-auto">
        <div className="fz-hero-slab px-6 py-8 sm:px-10 md:px-12">
          <div className="max-w-3xl">
            <Reveal immediate y={8} className="mb-3">
              <span className="lp-eyebrow inline-flex items-center gap-2">
                {eyebrowIcon}
                {eyebrow}
              </span>
            </Reveal>
            <RevealText
              as="h1"
              immediate
              delay={0.06}
              className="text-[32px] sm:text-[44px] font-bold tracking-tight text-[#0A0A0A] mb-3 text-balance leading-[1.08]"
            >
              {heading}
            </RevealText>
            <Reveal as="p" immediate delay={0.12} className="text-base sm:text-lg text-[#57564F] leading-relaxed mb-6">
              {subtitle}
            </Reveal>

            <div className="flex flex-wrap gap-2.5 pt-4 border-t border-[#E4DFD3]">
              {metaChips.map((chip) => (
                <div
                  key={chip.label}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#E4DFD3] bg-white px-3.5 py-1.5 text-xs"
                >
                  <span className="font-mono uppercase tracking-wider text-[#57564F]">
                    {chip.label}:
                  </span>
                  <span className="font-bold text-[#0A0A0A]">{chip.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 sm:px-6 pb-20 max-w-6xl mx-auto">
        <div className="grid lg:grid-cols-12 gap-7 items-start">
          {/* Mobile / Tablet Collapsible Table of Contents */}
          <div className="lg:hidden">
            <div className="rounded-[20px] border border-[#E4DFD3] bg-[#FAF8F2] overflow-hidden">
              <button
                type="button"
                onClick={() => setMobileTocOpen((open) => !open)}
                aria-expanded={mobileTocOpen}
                className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left cursor-pointer"
              >
                <div className="min-w-0">
                  <span className="block font-mono text-[10px] font-bold uppercase tracking-widest text-[#57564F]">
                    Table of Contents · {toc.length} Sections
                  </span>
                  <span className="block text-sm font-bold text-[#0A0A0A] truncate mt-0.5">
                    {activeTocItem ? `${activeTocItem.number}. ${activeTocItem.title}` : heading}
                  </span>
                </div>
                <motion.span
                  animate={{ rotate: mobileTocOpen ? 180 : 0 }}
                  transition={{ duration: 0.2, ease: TERRA_EASE }}
                  className="w-8 h-8 rounded-full border border-[#E4DFD3] bg-white flex items-center justify-center shrink-0 text-[#0A0A0A]"
                >
                  <ChevronDown size={15} />
                </motion.span>
              </button>

              <AnimatePresence initial={false}>
                {mobileTocOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22, ease: TERRA_EASE }}
                    className="overflow-hidden border-t border-[#E4DFD3]"
                  >
                    <div className="p-3 space-y-1">
                      {toc.map((item) => {
                        const isActive = activeId === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleJump(item.id)}
                            className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                              isActive
                                ? 'mockup-dark bg-[#0A0A0A] text-[#FDE351]'
                                : 'text-[#57564F] hover:bg-white hover:text-[#0A0A0A]'
                            }`}
                          >
                            <span className="font-mono text-[10px] opacity-75">{item.number}</span>
                            <span className="truncate">{item.title}</span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Desktop Sticky Sidebar TOC & Contact Card */}
          <aside className="hidden lg:block lg:col-span-4 xl:col-span-3 lg:sticky lg:top-28 space-y-4">
            <div className="rounded-[24px] border border-[#E4DFD3] bg-[#FAF8F2] p-5">
              <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[#E4DFD3]">
                <span className="font-mono text-[10.5px] font-bold uppercase tracking-widest text-[#57564F]">
                  On This Page
                </span>
                <span className="font-mono text-[10px] font-bold text-[#0A0A0A] bg-[#FDE351] border border-[#D8B020] rounded-full px-2 py-0.5">
                  {toc.length}
                </span>
              </div>

              <ul className="space-y-1">
                {toc.map((item) => {
                  const isActive = activeId === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleJump(item.id)}
                        className={`w-full flex items-start gap-2.5 rounded-xl px-3 py-2 text-left text-xs leading-snug transition-colors duration-150 cursor-pointer ${
                          isActive
                            ? 'bg-white border border-[#E4DFD3] font-bold text-[#0A0A0A] shadow-2xs'
                            : 'border border-transparent text-[#57564F] hover:text-[#0A0A0A] hover:bg-white/60'
                        }`}
                      >
                        <span
                          className={`inline-flex items-center justify-center rounded px-1.5 py-0.5 font-mono text-[10px] font-bold shrink-0 mt-0.5 transition-colors ${
                            isActive
                              ? 'mockup-dark bg-[#0A0A0A] text-[#FDE351]'
                              : 'bg-[#ECE8DE] text-[#57564F]'
                          }`}
                        >
                          {item.number}
                        </span>
                        <span>{item.title}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              <button
                type="button"
                onClick={scrollToTop}
                className="mt-4 w-full flex items-center justify-center gap-1.5 rounded-xl border border-[#E4DFD3] bg-white px-3 py-2 text-xs font-bold text-[#0A0A0A] hover:border-[#0A0A0A]/35 transition-colors cursor-pointer"
              >
                <ArrowUp size={13} />
                Back to top
              </button>
            </div>

            <div className="mockup-dark rounded-[22px] bg-[#0A0A0A] text-white p-5 border border-white/10 space-y-3">
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#FDE351] block">
                Compliance Contact
              </span>
              <div className="space-y-2 text-xs text-white/80">
                <a
                  href="mailto:app.flazly@gmail.com"
                  className="flex items-center gap-2 font-semibold text-white hover:text-[#FDE351] transition-colors break-all"
                >
                  <Mail size={13} className="text-[#FDE351] shrink-0" />
                  <span>app.flazly@gmail.com</span>
                </a>
                <p className="flex items-center gap-2 text-white/65">
                  <MapPin size={13} className="text-[#FDE351] shrink-0" />
                  <span>Bangalore, Karnataka, India</span>
                </p>
              </div>
              {relatedLinks.length > 0 && (
                <div className="pt-3 border-t border-white/10 space-y-1.5">
                  {relatedLinks.map((rel) => (
                    <Link
                      key={rel.to}
                      to={rel.to}
                      onClick={scrollToTop}
                      className="flex items-center justify-between text-xs font-semibold text-white/85 hover:text-[#FDE351] transition-colors"
                    >
                      <span>{rel.label}</span>
                      <ArrowRight size={12} />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </aside>

          {/* Readable Document Sheet */}
          <article className="lg:col-span-8 xl:col-span-9 min-w-0 rounded-[28px] border border-[#E4DFD3] bg-white p-6 sm:p-10 shadow-xs space-y-9">
            {children}
          </article>
        </div>
      </section>
    </MarketingLayout>
  );
};

const LegalDocumentLayout: React.FC<LegalDocumentLayoutProps> = (props) => (
  <LegalDocumentInner key={props.activeTab} {...props} />
);

const PRIVACY_TOC: TocItem[] = [
  { id: 'overview', number: '01', title: 'Overview & Commitment to Privacy' },
  { id: 'meta-api', number: '02', title: 'Meta API Integration & Data Authority' },
  { id: 'information-collected', number: '03', title: 'The Information We Collect' },
  { id: 'how-we-use', number: '04', title: 'How We Use Collected Information' },
  { id: 'ai-processing', number: '05', title: 'AI Processing & Zero Model Training' },
  { id: 'security-storage', number: '06', title: 'Data Security & Storage' },
  { id: 'retention', number: '07', title: 'Data Retention & Automated Deletion' },
  { id: 'legal-rights', number: '08', title: 'Your Legal Rights (GDPR & CCPA)' },
  { id: 'subprocessors', number: '09', title: 'Subprocessors' },
  { id: 'contact', number: '10', title: 'Contact Us' },
];

export const PrivacyPolicy: React.FC = () => (
  <LegalDocumentLayout
    activeTab="privacy"
    pageTitle="Privacy Policy — Flazly"
    metaDescription="How Flazly collects, encrypts, processes, and protects your data across Meta Graph API webhooks, AI inference partners, retention limits, and GDPR/CCPA rights."
    eyebrow="Data Protection · Privacy Policy"
    eyebrowIcon={<ShieldCheck size={14} />}
    heading="Privacy Policy"
    subtitle="How Flazly collects, encrypts, processes, retains, and safeguards personal information and data accessed via Meta Graph APIs."
    metaChips={[
      { label: 'Last Updated', value: 'November 14, 2026' },
      { label: 'Version', value: '2026.1' },
      { label: 'Compliance', value: 'Meta API · GDPR & CCPA' },
    ]}
    toc={PRIVACY_TOC}
    relatedLinks={[
      { label: 'Subprocessors', to: '/subprocessors' },
      { label: 'Data Deletion', to: '/data-deletion' },
      { label: 'Security Architecture', to: '/security' },
    ]}
  >
    <LegalSection id="overview" number="01" title="1. Overview & Commitment to Privacy" isFirst>
      <p>
        At Flazly (&ldquo;we&rdquo;, &ldquo;us&rdquo;, &ldquo;our&rdquo;), we build automation and customer relationship management (CRM) solutions for professional Instagram creators, agencies, and e-commerce businesses. We value your trust and are committed to protecting the privacy, security, and integrity of your personal information, as well as the data processed through our application.
      </p>
      <p>
        This Privacy Policy explains how Flazly collects, stores, processes, shares, and protects your information, and how we handle data from Meta (Facebook and Instagram) APIs and third-party AI services. By using our platform, you consent to the data practices described in this policy.
      </p>
    </LegalSection>

    <LegalSection id="meta-api" number="02" title="2. Meta API Integration & Data Authority">
      <p>
        Flazly integrates with the official Meta Graph API (Instagram Messaging API) to provide unified CRM inboxes, lead routing, and automated reply flows. In compliance with Meta Platform Terms and Developer Policies:
      </p>
      <LegalBulletList
        items={[
          {
            lead: 'Authorized Access Only:',
            body: 'We access your Instagram messaging data solely after you explicitly authorize access using official Meta OAuth dialogs.',
          },
          {
            lead: 'No Unauthorized Storage:',
            body: 'We do not permanently hoard raw conversational message histories. Inbound webhook payloads are processed in real time, categorized, and structured lead metadata is stored for your CRM pipeline.',
          },
          {
            lead: 'Strict Purpose Limitation:',
            body: 'We only request permissions necessary to deliver our CRM and automation features. We do not sell, rent, or trade any customer data accessed via Meta APIs to third parties.',
          },
          {
            lead: 'Access Token Protection:',
            body: 'All Facebook Page and Instagram access tokens are encrypted at rest using AES-256 encryption.',
          },
        ]}
      />
    </LegalSection>

    <LegalSection id="information-collected" number="03" title="3. The Information We Collect">
      <p>
        We collect data to provide, improve, and optimize our services. This collection falls into the following categories:
      </p>
      <div className="grid sm:grid-cols-2 gap-4 pt-1">
        {[
          {
            heading: 'A. Account Registration Information',
            body: 'When you register for an account, we collect your name, business email address, company name, salted password hash, organization role, and compliance consent records (timestamp and version of accepted terms).',
          },
          {
            heading: 'B. Connected Platform Metadata',
            body: 'To authorize message flow, we collect access tokens, page IDs, and connected Instagram account handles. These credentials remain encrypted at rest.',
          },
          {
            heading: 'C. Incoming Messaging Metadata',
            body: 'Through Meta Webhooks, we receive information about direct messages, comments, and story replies sent to your connected account, including sender username, timestamp, message text, and story context. This text is processed by our AI core to execute automated response workflows.',
          },
          {
            heading: 'D. Operational Logs',
            body: 'We capture operational diagnostics including interaction counts, automation trigger success rates, and token health status.',
          },
        ].map((card) => (
          <div
            key={card.heading}
            className="rounded-2xl border border-[#E4DFD3] bg-[#FAF8F2]/80 p-5 space-y-2"
          >
            <h3 className="text-sm font-bold text-[#0A0A0A]">{card.heading}</h3>
            <p className="text-sm text-[#57564F] leading-relaxed">{card.body}</p>
          </div>
        ))}
      </div>
    </LegalSection>

    <LegalSection id="how-we-use" number="04" title="4. How We Use Collected Information">
      <p>We use the collected data for specific, limited business purposes:</p>
      <LegalBulletList
        items={[
          {
            lead: 'SaaS Delivery:',
            body: 'To operate your account, synchronize your DMs and comments with the web inbox, and route messages to team members.',
          },
          {
            lead: 'Workflow Automation:',
            body: 'To trigger automated replies based on user-defined keywords, FAQ databases, and our AI sales assistant.',
          },
          {
            lead: 'Lead Scoring:',
            body: 'To qualify prospective buyers and update lead status (New, Hot, Qualified) according to your business rules.',
          },
          {
            lead: 'Security & Abuse Prevention:',
            body: 'To monitor system availability, detect unauthorized login attempts, and prevent spam.',
          },
        ]}
      />
    </LegalSection>

    <LegalSection
      id="ai-processing"
      number="05"
      title="5. Artificial Intelligence Processing & Zero Model Training Guarantee"
    >
      <p>
        To generate natural, context-aware automated replies, message text is processed through enterprise API endpoints provided by our vetted AI infrastructure partners:{' '}
        <strong className="text-[#0A0A0A]">Groq, Inc.</strong>,{' '}
        <strong className="text-[#0A0A0A]">OpenAI, LLC</strong>, and{' '}
        <strong className="text-[#0A0A0A]">Google Cloud (Gemini)</strong>.
      </p>
      <div className="rounded-2xl border border-[#D8B020]/60 bg-[#FAF8F2] p-5 space-y-2">
        <span className="inline-flex items-center rounded-full bg-[#FDE351] border border-[#D8B020] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#0A0A0A]">
          Zero Model Training Guarantee
        </span>
        <p className="text-sm sm:text-[15px] leading-relaxed text-[#57564F]">
          <strong className="font-semibold text-[#0A0A0A]">Strict Privacy Commitment:</strong> Flazly connects to AI providers exclusively through paid enterprise API services. Under these agreements,{' '}
          <strong className="font-semibold text-[#0A0A0A]">
            your customer data, prompts, and conversation content are never used to train, retrain, or improve public foundational AI models
          </strong>
          .
        </p>
      </div>
    </LegalSection>

    <LegalSection id="security-storage" number="06" title="6. Data Security & Storage">
      <p>We employ robust technical and administrative security measures:</p>
      <LegalBulletList
        items={[
          {
            lead: 'Encryption:',
            body: 'All data in transit is encrypted using Transport Layer Security (TLS 1.3), and sensitive secrets (OAuth tokens, API keys) are encrypted at rest using AES-256.',
          },
          {
            lead: 'Access Controls:',
            body: 'Role-based access controls (RBAC) restrict team member access to sensitive account configurations.',
          },
          {
            lead: 'System Auditing:',
            body: 'Regular automated security scanning, container auditing, and database vulnerability checks.',
          },
        ]}
      />
    </LegalSection>

    <LegalSection id="retention" number="07" title="7. Data Retention Limits & Automated Deletion">
      <p>We retain your information only as long as your account remains active or as needed to provide our services:</p>
      <LegalBulletList
        items={[
          {
            lead: 'Account & CRM Records:',
            body: 'Stored while your workspace remains active.',
          },
          {
            lead: 'Diagnostic Error Logs:',
            body: 'Automatically pruned and permanently deleted after 30 days.',
          },
          {
            lead: 'Security Audit Trails:',
            body: 'Retained for 90 days for compliance and incident investigation.',
          },
          {
            lead: 'Instagram Disconnection:',
            body: 'When you disconnect an Instagram page, all access tokens and active webhook listeners for that page are immediately revoked.',
          },
        ]}
      />
    </LegalSection>

    <LegalSection id="legal-rights" number="08" title="8. Your Legal Rights (GDPR & CCPA Compliance)">
      <p>Regardless of your geographic jurisdiction, Flazly extends complete data privacy rights:</p>
      <LegalBulletList
        items={[
          {
            lead: 'Right of Access & Portability:',
            body: (
              <>
                You may download a complete machine-readable JSON export of your personal data at any time via{' '}
                <strong className="text-[#0A0A0A]">Settings &gt; Export My Data</strong>.
              </>
            ),
          },
          {
            lead: 'Right to Rectification:',
            body: 'You may correct inaccurate profile data directly in your account settings.',
          },
          {
            lead: 'Right to Erasure ("Right to be Forgotten"):',
            body: (
              <>
                You may permanently purge your account and all associated workspace data via{' '}
                <strong className="text-[#0A0A0A]">Settings &gt; Delete Account &amp; Purge Data</strong>. Step-by-step options are also listed on our{' '}
                <Link
                  to="/data-deletion"
                  onClick={scrollToTop}
                  className="font-semibold text-[#0A0A0A] underline decoration-[#FDE351] decoration-2 underline-offset-4 hover:opacity-80"
                >
                  Data Deletion
                </Link>{' '}
                page.
              </>
            ),
          },
          {
            lead: 'Right to Opt-Out of Marketing:',
            body: 'You may withdraw marketing consent anytime using the unsubscribe link in promotional emails or within your account settings.',
          },
        ]}
      />
    </LegalSection>

    <LegalSection id="subprocessors" number="09" title="9. Subprocessors">
      <p>
        We do not sell personal data. We share information only with trusted infrastructure subprocessors necessary to operate the service. For full details on our providers, locations, and roles, see our{' '}
        <Link
          to="/subprocessors"
          onClick={scrollToTop}
          className="font-semibold text-[#0A0A0A] underline decoration-[#FDE351] decoration-2 underline-offset-4 hover:opacity-80"
        >
          Subprocessor Disclosure
        </Link>
        .
      </p>
    </LegalSection>

    <LegalSection id="contact" number="10" title="10. Contact Us">
      <p>
        If you have any questions, concerns, or requests regarding this Privacy Policy or data protection, please contact our Data Protection Office at:
      </p>
      <div className="mockup-dark rounded-2xl bg-[#0A0A0A] text-white p-5 sm:p-6 border border-white/10 grid sm:grid-cols-2 gap-4 text-sm">
        <div>
          <span className="block font-mono text-[10px] font-bold uppercase tracking-widest text-[#FDE351] mb-1">
            Email
          </span>
          <a
            href="mailto:app.flazly@gmail.com"
            className="font-semibold text-white hover:text-[#FDE351] underline decoration-[#FDE351]/60 underline-offset-4 transition-colors"
          >
            app.flazly@gmail.com
          </a>
        </div>
        <div>
          <span className="block font-mono text-[10px] font-bold uppercase tracking-widest text-[#FDE351] mb-1">
            Location
          </span>
          <span className="font-semibold text-white">Bangalore, Karnataka, India</span>
        </div>
      </div>
    </LegalSection>
  </LegalDocumentLayout>
);

const TERMS_TOC: TocItem[] = [
  { id: 'acceptance', number: '01', title: 'Acceptance of Terms & Eligibility' },
  { id: 'description', number: '02', title: 'Description of Service' },
  { id: 'meta-compliance', number: '03', title: 'Meta Platform & Policy Compliance' },
  { id: 'accounts-security', number: '04', title: 'User Accounts & Security' },
  { id: 'ai-disclaimers', number: '05', title: 'AI Automation Disclaimers & Responsibility' },
  { id: 'billing', number: '06', title: 'Subscription Billing & Cancellations' },
  { id: 'intellectual-property', number: '07', title: 'Intellectual Property Rights' },
  { id: 'liability', number: '08', title: 'Limitation of Liability' },
  { id: 'governing-law', number: '09', title: 'Governing Law & Jurisdiction' },
  { id: 'copyright-takedown', number: '10', title: 'Copyright & IP Takedown Policy' },
];

export const TermsOfService: React.FC = () => (
  <LegalDocumentLayout
    activeTab="terms"
    pageTitle="Terms of Service — Flazly"
    metaDescription="Terms of Service governing access to Flazly's Instagram DM automation, Meta Graph API integration, AI workflows, subscription billing, and copyright policies."
    eyebrow="Legal Agreement · Terms of Service"
    eyebrowIcon={<FileText size={14} />}
    heading="Terms of Service"
    subtitle="Commercial terms governing access to Flazly, Meta Graph API compliance obligations, AI supervision, recurring billing, and jurisdiction."
    metaChips={[
      { label: 'Last Updated', value: 'November 14, 2026' },
      { label: 'Version', value: '2026.1' },
      { label: 'Governing Law', value: 'India (Bangalore)' },
    ]}
    toc={TERMS_TOC}
    relatedLinks={[
      { label: 'Privacy Policy', to: '/privacy' },
      { label: 'Refund Policy', to: '/refund' },
      { label: 'Security Architecture', to: '/security' },
    ]}
  >
    <LegalSection id="acceptance" number="01" title="1. Acceptance of Terms & Eligibility" isFirst>
      <p>
        By creating an account, accessing, or using Flazly (&ldquo;Service&rdquo;), you agree to be bound by these Terms of Service (&ldquo;Terms&rdquo;) and our{' '}
        <Link
          to="/privacy"
          onClick={scrollToTop}
          className="font-semibold text-[#0A0A0A] underline decoration-[#FDE351] decoration-2 underline-offset-4 hover:opacity-80"
        >
          Privacy Policy
        </Link>
        . If you do not agree to these Terms, you may not access or use the Service.
      </p>
      <div className="rounded-2xl border border-[#E4DFD3] bg-[#FAF8F2] px-4 py-3.5 text-sm leading-relaxed text-[#57564F]">
        <strong className="font-semibold text-[#0A0A0A]">Age Requirement:</strong> The Service is intended exclusively for commercial, business, creator, and agency use. You must be at least 18 years of age (or the legal age of majority in your jurisdiction) to register for and use Flazly.
      </div>
    </LegalSection>

    <LegalSection id="description" number="02" title="2. Description of Service">
      <p>
        Flazly provides Instagram direct message automation, comment-to-DM triggers, AI sales assistance, and CRM pipeline management. The Service is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;. We reserve the right to modify, enhance, or discontinue features with reasonable notice where practical.
      </p>
    </LegalSection>

    <LegalSection id="meta-compliance" number="03" title="3. Meta Platform & Policy Compliance">
      <p>Our Service operates via authorized integration with the Meta Graph API.</p>
      <LegalBulletList
        items={[
          {
            lead: 'Compliance:',
            body: 'You agree to use Flazly in strict compliance with all Meta Platform Terms, Instagram Community Guidelines, and Developer Policies.',
          },
          {
            lead: 'Prohibited Messaging:',
            body: 'You shall not use Flazly for bulk spam, unsolicited commercial messaging, harassing communications, deceptive phishing, or unlawful activities.',
          },
          {
            lead: 'Account Integrity:',
            body: 'You represent that you are the authorized administrator of the connected Instagram professional accounts. We are not liable for any restriction, rate limit, or suspension imposed on your Meta account by Meta.',
          },
        ]}
      />
    </LegalSection>

    <LegalSection id="accounts-security" number="04" title="4. User Accounts & Security">
      <p>
        You are responsible for maintaining the confidentiality of your login credentials and two-factor authentication recovery codes. You agree to notify us immediately of any unauthorized use or security compromise of your account.
      </p>
    </LegalSection>

    <LegalSection id="ai-disclaimers" number="05" title="5. AI Automation Disclaimers & Customer Responsibility">
      <p>Flazly provides automated reply workflows powered by Large Language Models.</p>
      <LegalBulletList
        items={[
          {
            lead: 'Customer Oversight:',
            body: 'You maintain supervisory responsibility for automated replies dispatched to your customers. You agree to maintain an accurate Knowledge Base and Product Catalog.',
          },
          {
            lead: 'Probabilistic Output:',
            body: 'You acknowledge that AI output is generated probabilistically. Flazly provides automated suppression and human-agent handoff controls so your team can intervene when complex inquiries occur.',
          },
          {
            lead: 'No Binding Misrepresentations:',
            body: 'Flazly disclaims liability for unintended AI output or commitments made outside your documented product catalog.',
          },
        ]}
      />
    </LegalSection>

    <LegalSection id="billing" number="06" title="6. Subscription Billing, Auto-Renewal & Cancellations">
      <p>Paid subscription tiers are billed on a recurring monthly basis.</p>
      <LegalBulletList
        items={[
          {
            lead: '14-Day Free Trial:',
            body: 'We offer a 14-day free trial on Pro plans with no credit card required.',
          },
          {
            lead: 'Auto-Renewal:',
            body: 'Paid subscriptions automatically renew each month on your billing date unless cancelled prior to renewal. Applicable charges will be processed through our authorized payment processor (Razorpay).',
          },
          {
            lead: 'Taxes:',
            body: 'All subscription pricing is stated exclusive of applicable taxes (such as GST), which are calculated at checkout.',
          },
          {
            lead: 'Frictionless Cancellation:',
            body: 'You may cancel your subscription at any time directly from the Billing dashboard. Cancellation stops future charges; your plan remains fully active until the end of your prepaid billing period.',
          },
          {
            lead: 'Refunds:',
            body: (
              <>
                Refund terms are governed by our dedicated{' '}
                <Link
                  to="/refund"
                  onClick={scrollToTop}
                  className="font-semibold text-[#0A0A0A] underline decoration-[#FDE351] decoration-2 underline-offset-4 hover:opacity-80"
                >
                  Refund Policy
                </Link>
                .
              </>
            ),
          },
        ]}
      />
    </LegalSection>

    <LegalSection id="intellectual-property" number="07" title="7. Intellectual Property Rights">
      <p>
        Flazly and its original logo, graphics, user interface design, and codebase are the exclusive property of Flazly and are protected by applicable intellectual property laws. You receive a limited, revocable, non-exclusive, non-transferable license to use the Service for your business operations.
      </p>
    </LegalSection>

    <LegalSection id="liability" number="08" title="8. Limitation of Liability">
      <p>
        To the maximum extent permitted by applicable law, Flazly shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of profits, data, goodwill, or third-party platform account status, resulting from your use of or inability to use the Service.
      </p>
    </LegalSection>

    <LegalSection id="governing-law" number="09" title="9. Governing Law & Jurisdiction">
      <p>
        These Terms shall be governed and construed in accordance with the laws of India, without regard to conflict of law principles. Any dispute arising out of or related to these Terms shall be subject to the exclusive jurisdiction of the competent courts in Bangalore, Karnataka, India.
      </p>
    </LegalSection>

    <LegalSection id="copyright-takedown" number="10" title="10. Copyright & Intellectual Property Takedown Policy">
      <p>
        Flazly respects the intellectual property rights of others and responds to formal notices of alleged copyright infringement. If you believe your copyrighted work has been infringed by content processed through the Service, please deliver a notice to our copyright team at{' '}
        <a
          href="mailto:app.flazly@gmail.com"
          className="font-semibold text-[#0A0A0A] underline decoration-[#FDE351] decoration-2 underline-offset-4 hover:opacity-80"
        >
          app.flazly@gmail.com
        </a>{' '}
        including:
      </p>
      <LegalBulletList
        items={[
          { body: 'Identification of the copyrighted work claimed to have been infringed.' },
          { body: 'Identification of the infringing material and sufficient details to locate it.' },
          { body: 'Your contact information (name, physical address, telephone number, and email).' },
          { body: 'A good-faith statement that use of the material is not authorized by the copyright owner, agent, or law.' },
          { body: 'A statement under penalty of perjury that your notice is accurate and you are authorized to act on behalf of the copyright owner.' },
        ]}
      />
      <p className="rounded-xl border border-[#ECE8DE] bg-[#FAF8F2] px-4 py-3 text-xs leading-relaxed text-[#57564F]">
        Note: Flazly has not formally designated a DMCA agent with the US Copyright Office under 17 U.S.C. § 512(c); however, we promptly investigate and act upon all legitimate intellectual property infringement notices.
      </p>
    </LegalSection>
  </LegalDocumentLayout>
);

const DELETION_TOC: TocItem[] = [
  { id: 'overview', number: '01', title: 'How to Manage and Delete Your Data' },
  { id: 'in-app', number: '02', title: 'Option 1: Complete Account & Data Purge (In-App)' },
  { id: 'meta-revoke', number: '03', title: 'Option 2: Disconnect via Meta (Facebook / Instagram)' },
  { id: 'email-request', number: '04', title: 'Option 3: Direct Email Request (Manual Purge)' },
];

export const DataDeletion: React.FC = () => (
  <LegalDocumentLayout
    activeTab="deletion"
    pageTitle="Data Deletion — Flazly"
    metaDescription="Self-serve instructions to purge your Flazly workspace, revoke Meta OAuth access via Facebook and Instagram, or submit a manual data deletion request."
    eyebrow="Meta Compliance · Data Deletion"
    eyebrowIcon={<Trash2 size={14} />}
    heading="Data Deletion Instructions"
    subtitle="Self-serve options to permanently purge your Flazly workspace data, revoke Meta API access, or submit a verified manual deletion request."
    metaChips={[
      { label: 'Last Updated', value: 'November 14, 2026' },
      { label: 'Version', value: '2026.1' },
      { label: 'Manual SLA', value: 'Within 48 hours' },
    ]}
    toc={DELETION_TOC}
    relatedLinks={[
      { label: 'Privacy Policy', to: '/privacy' },
      { label: 'Help Center Setup', to: '/help' },
      { label: 'Security Architecture', to: '/security' },
    ]}
  >
    <LegalSection id="overview" number="01" title="How to Manage and Delete Your Data" isFirst>
      <p>
        At Flazly, we respect your privacy and provide fully compliant, self-serve ways to revoke platform access and permanently delete all your data from our systems.
      </p>
    </LegalSection>

    <LegalSection id="in-app" number="02" title="Option 1: Complete Account & Data Purge (In-App)">
      <p>
        If you want to permanently delete your Flazly workspace and purge all databases containing your profile information, connected channels, and CRM logs:
      </p>
      <ol className="space-y-2.5 pt-1">
        {[
          <>Log in to your <strong className="text-[#0A0A0A]">Flazly Dashboard</strong>.</>,
          <>Navigate to <strong className="text-[#0A0A0A]">Settings</strong> &gt; <strong className="text-[#0A0A0A]">Account Management</strong>.</>,
          <>Under the &ldquo;Danger Zone&rdquo; section, click <strong className="text-[#0A0A0A]">Delete Account &amp; Purge Data</strong>.</>,
          <>Confirm deletion. All access tokens, CRM logs, message metadata, and settings will be permanently and irreversibly purged from our servers within 10 minutes.</>,
        ].map((step, i) => (
          <li
            key={i}
            className="flex items-start gap-3.5 rounded-xl border border-[#ECE8DE] bg-[#FAF8F2]/75 px-4 py-3 text-sm sm:text-[15px] leading-relaxed text-[#57564F]"
          >
            <span className="w-6 h-6 rounded-full bg-[#FDE351] border border-[#D8B020] text-[#0A0A0A] font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
              {i + 1}
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
    </LegalSection>

    <LegalSection id="meta-revoke" number="03" title="Option 2: Disconnect via Meta (Facebook / Instagram)">
      <p>
        You can revoke Flazly&apos;s permissions to your Facebook and Instagram accounts directly through Meta&apos;s platform settings:
      </p>
      <ol className="space-y-2.5 pt-1">
        {[
          <>Go to your Facebook profile&apos;s <strong className="text-[#0A0A0A]">Settings &amp; Privacy</strong> &gt; <strong className="text-[#0A0A0A]">Settings</strong>.</>,
          <>In the left-hand menu, click on <strong className="text-[#0A0A0A]">Apps and Websites</strong>.</>,
          <>Locate <strong className="text-[#0A0A0A]">Flazly</strong> in the active list and click <strong className="text-[#0A0A0A]">Remove</strong>.</>,
          <>Check the box to confirm removal. This invalidates all API OAuth tokens instantly on Meta&apos;s side, triggering our automated deauthorization cleanup callback.</>,
        ].map((step, i) => (
          <li
            key={i}
            className="flex items-start gap-3.5 rounded-xl border border-[#ECE8DE] bg-[#FAF8F2]/75 px-4 py-3 text-sm sm:text-[15px] leading-relaxed text-[#57564F]"
          >
            <span className="w-6 h-6 rounded-full bg-[#FDE351] border border-[#D8B020] text-[#0A0A0A] font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
              {i + 1}
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
    </LegalSection>

    <LegalSection id="email-request" number="04" title="Option 3: Direct Email Request (Manual Purge)">
      <p>
        If you are unable to access your dashboard or want to request a manual deletion of all personal data held by us, please submit a request to our data engineering team:
      </p>

      <div className="mockup-dark rounded-2xl bg-[#0A0A0A] text-white p-5 sm:p-6 border border-white/10 space-y-3">
        <div className="grid sm:grid-cols-2 gap-3 text-sm">
          <div>
            <span className="block font-mono text-[10px] font-bold uppercase tracking-widest text-[#FDE351] mb-1">
              Email
            </span>
            <a
              href="mailto:app.flazly@gmail.com?subject=Data%20Deletion%20Request%20(Meta%20API)"
              className="font-semibold text-white hover:text-[#FDE351] underline decoration-[#FDE351]/60 underline-offset-4 transition-colors"
            >
              app.flazly@gmail.com
            </a>
          </div>
          <div>
            <span className="block font-mono text-[10px] font-bold uppercase tracking-widest text-[#FDE351] mb-1">
              Subject Line
            </span>
            <span className="font-mono text-xs sm:text-sm text-white/90">
              Data Deletion Request (Meta API)
            </span>
          </div>
        </div>
        <div className="pt-3 border-t border-white/10 text-sm text-white/80">
          <strong className="text-white">Required Info:</strong> Please include your registered account email and your connected Instagram business handle.
        </div>
      </div>

      <p>
        Upon receiving your email, we verify ownership of the account and process the full database deletion within 48 hours, returning a confirmation notice.
      </p>
    </LegalSection>
  </LegalDocumentLayout>
);

const REFUND_TOC: TocItem[] = [
  { id: 'free-trial', number: '01', title: '14-Day Free Evaluation Period' },
  { id: 'cancellation', number: '02', title: 'Subscription Cancellation Policy' },
  { id: 'eligibility', number: '03', title: 'Refund Eligibility & Disputes' },
  { id: 'billing-support', number: '04', title: 'Contacting Billing Support' },
];

export const RefundPolicy: React.FC = () => (
  <LegalDocumentLayout
    activeTab="refund"
    pageTitle="Refund Policy — Flazly"
    metaDescription="Flazly refund and cancellation policy covering the 14-day free evaluation trial, self-service cancellation, duplicate charge refunds, and billing support."
    eyebrow="Billing Terms · Refund Policy"
    eyebrowIcon={<RotateCcw size={14} />}
    heading="Refund & Cancellation Policy"
    subtitle="Clear, self-service terms for evaluating Flazly risk-free, cancelling at any time without penalty, and resolving billing discrepancies."
    metaChips={[
      { label: 'Last Updated', value: 'November 14, 2026' },
      { label: 'Version', value: '2026.1' },
      { label: 'Support Response', value: '2–3 business days' },
    ]}
    toc={REFUND_TOC}
    relatedLinks={[
      { label: 'Terms of Service', to: '/terms' },
      { label: 'Pricing Plans', to: '/pricing' },
      { label: 'Contact & Book a Demo', to: '/contact' },
    ]}
  >
    <LegalSection id="free-trial" number="01" title="1. 14-Day Free Evaluation Period" isFirst>
      <div className="rounded-2xl border border-[#E4DFD3] bg-[#FAF8F2] p-5 space-y-2">
        <span className="inline-flex items-center rounded-full bg-[#FDE351] border border-[#D8B020] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#0A0A0A]">
          No Credit Card Required
        </span>
        <p className="text-[15px] leading-[1.75] text-[#57564F]">
          We believe you should evaluate Flazly with your actual Instagram workflow before paying anything. We offer a{' '}
          <strong className="text-[#0A0A0A]">14-day free trial on Pro plans with zero credit card required</strong> upfront. You will never be billed automatically at the end of the trial unless you explicitly choose to subscribe.
        </p>
      </div>
    </LegalSection>

    <LegalSection id="cancellation" number="02" title="2. Subscription Cancellation Policy">
      <p>We make cancellation easy, transparent, and completely self-service:</p>
      <LegalBulletList
        items={[
          {
            lead: 'No Cancellation Fees:',
            body: 'You can cancel your subscription at any time without penalty or hidden fees.',
          },
          {
            lead: 'One-Click Cancellation:',
            body: (
              <>
                Navigate to <strong className="text-[#0A0A0A]">Billing &gt; Cancel Subscription</strong> directly in your dashboard. You do not need to call or chat with a sales representative.
              </>
            ),
          },
          {
            lead: 'Access Until Cycle Ends:',
            body: 'When you cancel, you retain full access to all paid features until the final day of your current paid billing period. After this date, your workspace transitions smoothly to our Free tier.',
          },
        ]}
      />
    </LegalSection>

    <LegalSection id="eligibility" number="03" title="3. Refund Eligibility & Disputes">
      <p>
        Because our service incurs real-time third-party computing and Meta API infrastructure costs upon activation:
      </p>
      <LegalBulletList
        items={[
          {
            lead: 'Standard Subscriptions:',
            body: 'Ongoing monthly subscription fees are non-refundable once the billing cycle has begun and service has been rendered.',
          },
          {
            lead: 'Duplicate Charges & Billing Errors:',
            body: 'If a technical glitch results in duplicate or erroneous billing, we will issue a full 100% refund immediately upon verification.',
          },
          {
            lead: 'Service Outages:',
            body: 'If a prolonged server outage attributable to our infrastructure prevents core automated messaging for more than 48 consecutive hours, you may request a pro-rated billing credit or refund for that period.',
          },
        ]}
      />
    </LegalSection>

    <LegalSection id="billing-support" number="04" title="4. Contacting Billing Support">
      <p>
        Before filing a dispute with your bank, please reach out to our billing team. We resolve valid billing concerns within 2-3 business days:
      </p>
      <div className="mockup-dark rounded-2xl bg-[#0A0A0A] text-white p-5 sm:p-6 border border-white/10 grid sm:grid-cols-2 gap-4 text-sm">
        <div>
          <span className="block font-mono text-[10px] font-bold uppercase tracking-widest text-[#FDE351] mb-1">
            Email
          </span>
          <a
            href="mailto:app.flazly@gmail.com?subject=Billing%20Assistance%20Request"
            className="font-semibold text-white hover:text-[#FDE351] underline decoration-[#FDE351]/60 underline-offset-4 transition-colors"
          >
            app.flazly@gmail.com
          </a>
        </div>
        <div>
          <span className="block font-mono text-[10px] font-bold uppercase tracking-widest text-[#FDE351] mb-1">
            Subject
          </span>
          <span className="font-mono text-xs sm:text-sm text-white/90">
            Billing Assistance Request
          </span>
        </div>
      </div>
    </LegalSection>
  </LegalDocumentLayout>
);

const SUBPROCESSORS_TOC: TocItem[] = [
  { id: 'overview', number: '01', title: 'Overview of Subprocessors' },
  { id: 'active-list', number: '02', title: 'List of Active Subprocessors' },
  { id: 'updates-policy', number: '03', title: 'Subprocessor Updates & Policy' },
];

type SubprocessorCategory = 'All' | 'Messaging & AI' | 'Auth & Billing';

const ACTIVE_SUBPROCESSORS: {
  entity: string;
  service: string;
  purpose: string;
  location: string;
  category: Exclude<SubprocessorCategory, 'All'>;
}[] = [
  {
    entity: 'Meta Platforms, Inc. / Ireland',
    service: 'Instagram Graph API',
    purpose: 'Ingesting DMs, comments, and story events via official webhooks',
    location: 'USA / Ireland',
    category: 'Messaging & AI',
  },
  {
    entity: 'Groq, Inc.',
    service: 'LPU AI Inference',
    purpose: 'Ultra-low latency message intent classification and reply drafting (zero model training)',
    location: 'USA',
    category: 'Messaging & AI',
  },
  {
    entity: 'OpenAI, LLC',
    service: 'Language Model API',
    purpose: 'Complex conversation summarization and customer support routing (zero model training)',
    location: 'USA',
    category: 'Messaging & AI',
  },
  {
    entity: 'Google LLC',
    service: 'OAuth & Gemini API',
    purpose: 'User Google authentication and optional Gemini AI inference',
    location: 'USA / Global',
    category: 'Auth & Billing',
  },
  {
    entity: 'Razorpay Software Pvt. Ltd.',
    service: 'Payment Gateway',
    purpose: 'PCI-DSS compliant subscription billing, invoice generation, and payment processing',
    location: 'India',
    category: 'Auth & Billing',
  },
];

export const Subprocessors: React.FC = () => {
  const [categoryFilter, setCategoryFilter] = useState<SubprocessorCategory>('All');
  const filteredRows =
    categoryFilter === 'All'
      ? ACTIVE_SUBPROCESSORS
      : ACTIVE_SUBPROCESSORS.filter((row) => row.category === categoryFilter);

  return (
    <LegalDocumentLayout
      activeTab="subprocessors"
      pageTitle="Subprocessors — Flazly"
      metaDescription="Transparency disclosure of vetted third-party subprocessors engaged by Flazly for Meta Graph API webhooks, AI inference, authentication, and payment processing."
      eyebrow="Infrastructure · Subprocessors"
      eyebrowIcon={<Server size={14} />}
      heading="Subprocessor Disclosure"
      subtitle="Third-party infrastructure entities vetted for security, encryption standards, and GDPR/CCPA compliance that support Flazly operations."
      metaChips={[
        { label: 'Last Updated', value: 'November 14, 2026' },
        { label: 'Version', value: '2026.1' },
        { label: 'Active Providers', value: '5 Entities' },
      ]}
      toc={SUBPROCESSORS_TOC}
      relatedLinks={[
        { label: 'Privacy Policy', to: '/privacy' },
        { label: 'Security Architecture', to: '/security' },
        { label: 'Data Deletion', to: '/data-deletion' },
      ]}
    >
      <LegalSection id="overview" number="01" title="Overview of Subprocessors" isFirst>
        <p>
          To provide scalable, reliable, and secure Instagram CRM and AI automation services, Flazly engages select third-party entities (&ldquo;Subprocessors&rdquo;) to perform specific data processing functions. Each subprocessor is vetted for security, encryption standards, and GDPR/CCPA compliance.
        </p>
      </LegalSection>

      <LegalSection id="active-list" number="02" title="List of Active Subprocessors">
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="inline-flex flex-wrap gap-1.5 rounded-xl bg-[#FAF8F2] border border-[#E4DFD3] p-1">
            {(['All', 'Messaging & AI', 'Auth & Billing'] as const).map((cat) => {
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? 'mockup-dark bg-[#0A0A0A] text-[#FDE351]'
                      : 'text-[#57564F] hover:text-[#0A0A0A]'
                  }`}
                >
                  {cat === 'All' ? `All (${ACTIVE_SUBPROCESSORS.length})` : cat}
                </button>
              );
            })}
          </div>
          <span className="font-mono text-[11px] text-[#57564F]">
            Showing {filteredRows.length} of {ACTIVE_SUBPROCESSORS.length}
          </span>
        </div>

        {/* Desktop & Tablet Clean Bordered Table */}
        <div className="hidden md:block rounded-2xl border border-[#E4DFD3] overflow-hidden bg-white">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-[#FAF8F2] border-b border-[#E4DFD3] font-mono text-[11px] uppercase tracking-wider text-[#57564F]">
                <th className="py-3.5 px-4 font-bold">Entity</th>
                <th className="py-3.5 px-4 font-bold">Service</th>
                <th className="py-3.5 px-4 font-bold">Purpose</th>
                <th className="py-3.5 px-4 font-bold whitespace-nowrap">Location</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE8DE]">
              {filteredRows.map((row) => (
                <tr key={row.entity} className="hover:bg-[#FAF8F2]/65 transition-colors">
                  <td className="py-4 px-4 font-bold text-[#0A0A0A] align-top">{row.entity}</td>
                  <td className="py-4 px-4 font-medium text-[#0A0A0A] align-top whitespace-nowrap">
                    {row.service}
                  </td>
                  <td className="py-4 px-4 text-[#57564F] align-top leading-relaxed">
                    {row.purpose}
                  </td>
                  <td className="py-4 px-4 align-top whitespace-nowrap">
                    <span className="inline-flex items-center rounded-full bg-[#F4F1EA] border border-[#E4DFD3] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#0A0A0A]">
                      {row.location}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Card Stack for Zero Horizontal Overflow */}
        <div className="md:hidden space-y-3">
          {filteredRows.map((row) => (
            <div
              key={row.entity}
              className="rounded-2xl border border-[#E4DFD3] bg-[#FAF8F2]/75 p-4 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#0A0A0A]">{row.entity}</h3>
                  <p className="text-xs font-semibold text-[#57564F]">{row.service}</p>
                </div>
                <span className="inline-flex items-center rounded-full bg-white border border-[#E4DFD3] px-2.5 py-0.5 font-mono text-[10.5px] font-bold text-[#0A0A0A] shrink-0">
                  {row.location}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#57564F] leading-relaxed pt-1 border-t border-[#ECE8DE]">
                {row.purpose}
              </p>
            </div>
          ))}
        </div>
      </LegalSection>

      <LegalSection id="updates-policy" number="03" title="Subprocessor Updates & Policy">
        <p>
          Flazly evaluates all subprocessors on a recurring basis. Whenever new subprocessors are engaged who process customer personal data, this disclosure page is updated and existing customers are notified.
        </p>
      </LegalSection>
    </LegalDocumentLayout>
  );
};


