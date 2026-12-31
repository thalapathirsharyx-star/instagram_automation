import React from 'react';
import { Link } from 'react-router-dom';
import { scrollToTop } from '../lib/smoothScroll';

const Footer: React.FC = () => {
  const productLinks = [
    { label: 'Product Overview', to: '/features' },
    { label: 'How It Works', to: '/how-it-works' },
    { label: 'Pricing Plans', to: '/pricing' },
    { label: 'Security', to: '/security' },
  ];

  const resourceLinks = [
    { label: 'Help Center', to: '/help' },
    { label: 'FAQ', to: '/faq' },
    { label: 'ROI Calculator', to: '/roi-calculator' },
    { label: 'About', to: '/about' },
    { label: 'Book a Demo', to: '/contact' },
  ];

  return (
    <footer className="site-footer mockup-dark pt-16 md:pt-20 pb-0 px-6 relative z-10 overflow-hidden">
      <div className="max-w-6xl mx-auto">
        <div className="fz-foot-rule mb-12" aria-hidden="true" />

        <div className="grid grid-cols-2 md:grid-cols-5 gap-10 mb-14">
          <div className="col-span-2">
            <Link to="/" className="flex items-center gap-2.5 mb-5 group w-fit">
              <img
                src="/Dark theme.png"
                alt="Flazly Logo"
                className="w-9 h-9 object-contain transition-transform duration-300 group-hover:scale-105"
              />
              <span className="lp-wordmark text-xl text-white">
                Flaz<span className="text-[#FDE351]">ly</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed max-w-sm mb-5 text-white/70">
              The modern Instagram DM API and CRM for digital creators, scaling agencies, and high-growth e-commerce brands. Automatically route inquiries and scale your conversions.
            </p>
            <div className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 font-mono text-[11px] text-white/80 mb-5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Official Meta Graph API
            </div>
            <div className="flex items-center gap-3">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#FDE351] hover:text-[#0A0A0A] text-white flex items-center justify-center transition-colors"
                aria-label="Facebook"
              >
                <svg fill="currentColor" viewBox="0 0 24 24" aria-hidden="true" className="w-4 h-4">
                  <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
                </svg>
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#FDE351] hover:text-[#0A0A0A] text-white flex items-center justify-center transition-colors"
                aria-label="Instagram"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="w-4 h-4">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              </a>
            </div>
          </div>

          <div>
            <h4 className="mb-5">Product</h4>
            <ul className="space-y-3 text-sm">
              {productLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} onClick={scrollToTop} className="transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-5">Resources</h4>
            <ul className="space-y-3 text-sm">
              {resourceLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} onClick={scrollToTop} className="transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-5">Legal &amp; Compliance</h4>
            <ul className="space-y-3 text-sm">
              <li><Link to="/privacy" onClick={scrollToTop} className="transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" onClick={scrollToTop} className="transition-colors">Terms of Service</Link></li>
              <li><Link to="/refund" onClick={scrollToTop} className="transition-colors">Refund Policy</Link></li>
              <li><Link to="/subprocessors" onClick={scrollToTop} className="transition-colors">Subprocessors</Link></li>
              <li><Link to="/data-deletion" onClick={scrollToTop} className="transition-colors">Data Deletion</Link></li>
              <li>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('open-cookie-preferences'))}
                  className="transition-colors text-left cursor-pointer text-[#ECE8DE]/80"
                >
                  Cookie Preferences
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left font-mono text-[11px] uppercase tracking-wider text-white/55">
          <span>© 2026 Flazly Inc. All rights reserved.</span>
          <span>Meta-Approved OAuth · Encrypted At Rest</span>
        </div>

        <div
          aria-hidden="true"
          className="fz-giant-mark text-center text-[clamp(64px,17vw,210px)] leading-[0.8] pt-4 pb-2 select-none"
        >
          FLAZLY
        </div>
      </div>
    </footer>
  );
};

export default Footer;
