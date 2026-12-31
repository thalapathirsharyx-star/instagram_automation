import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Menu, X } from 'lucide-react';

const productMenu = [
  { label: 'Product Overview', to: '/features' },
  { label: 'How It Works', to: '/how-it-works' },
  { label: 'AI Agent & Knowledge Base', to: '/features/ai-agent' },
  { label: 'Automations & Comment-to-DM', to: '/features/automations' },
  { label: 'Smart Inbox', to: '/features/smart-inbox' },
  { label: 'Leads & Integrations', to: '/features/leads' },
  { label: 'Broadcasts', to: '/features/broadcasts' },
  { label: 'Security', to: '/security' },
];

const solutionsMenu = [
  { label: 'E-commerce', to: '/solutions/ecommerce' },
  { label: 'Creators', to: '/solutions/creators' },
  { label: 'Coaches & Consultants', to: '/solutions/coaches' },
  { label: 'Agencies', to: '/solutions/agencies' },
  { label: 'Local Businesses', to: '/solutions/local-businesses' },
];

const resourcesMenu = [
  { label: 'Help Center', to: '/help' },
  { label: 'FAQ', to: '/faq' },
  { label: 'ROI Calculator', to: '/roi-calculator' },
  { label: 'About', to: '/about' },
  { label: 'Contact & Book a Demo', to: '/contact' },
];

const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<'product' | 'solutions' | 'resources' | null>(null);

  const handleLoginNav = () => {
    const hostname = window.location.hostname;
    if (hostname === 'flazly.com' || hostname === 'www.flazly.com') {
      window.location.href = 'https://app.flazly.com/login';
    } else {
      navigate('/login');
    }
  };

  const handleSignupNav = () => {
    const hostname = window.location.hostname;
    if (hostname === 'flazly.com' || hostname === 'www.flazly.com') {
      window.location.href = 'https://app.flazly.com/signup';
    } else {
      navigate('/signup');
    }
  };

  return (
    <nav className="marketing-chrome lp-nav fixed top-0 left-0 right-0 z-50">
      <div className="max-w-6xl mx-auto px-6 h-[72px] flex items-center justify-between">
        <Link to="/" className="flex items-center group gap-1">
          <img src="/Dark theme.png" alt="Flazly Logo" className="hidden dark:block w-11 h-11 object-contain transition-transform duration-300 group-hover:scale-105" />
          <img src="/Light Theme.png" alt="Flazly Logo" className="block dark:hidden w-11 h-11 object-contain transition-transform duration-300 group-hover:scale-105" />
          <span className="lp-wordmark text-[22px]">
            Flaz<span className="text-logo-gradient">ly</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-7">
          <div
            className="relative"
            onMouseEnter={() => setOpenMenu('product')}
            onMouseLeave={() => setOpenMenu(null)}
          >
            <button
              type="button"
              onClick={() => navigate('/features')}
              className="lp-nav-link inline-flex items-center gap-1 cursor-pointer"
              aria-expanded={openMenu === 'product'}
            >
              Product <ChevronDown size={14} />
            </button>
            {openMenu === 'product' && (
              <div className="absolute left-0 top-full pt-2 w-60 z-50">
                <div className="rounded-xl border border-[#E8EBF4] bg-white p-2 shadow-lg">
                  {productMenu.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setOpenMenu(null)}
                      className="block rounded-lg px-3 py-2 text-sm font-medium text-[#0E0B3D] hover:bg-[#F7F9FC]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div
            className="relative"
            onMouseEnter={() => setOpenMenu('solutions')}
            onMouseLeave={() => setOpenMenu(null)}
          >
            <button
              type="button"
              onClick={() => navigate('/solutions/ecommerce')}
              className="lp-nav-link inline-flex items-center gap-1 cursor-pointer"
              aria-expanded={openMenu === 'solutions'}
            >
              Solutions <ChevronDown size={14} />
            </button>
            {openMenu === 'solutions' && (
              <div className="absolute left-0 top-full pt-2 w-56 z-50">
                <div className="rounded-xl border border-[#E8EBF4] bg-white p-2 shadow-lg">
                  {solutionsMenu.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setOpenMenu(null)}
                      className="block rounded-lg px-3 py-2 text-sm font-medium text-[#0E0B3D] hover:bg-[#F7F9FC]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link to="/pricing" className="lp-nav-link">
            Pricing
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setOpenMenu('resources')}
            onMouseLeave={() => setOpenMenu(null)}
          >
            <button
              type="button"
              onClick={() => setOpenMenu((cur) => (cur === 'resources' ? null : 'resources'))}
              className="lp-nav-link inline-flex items-center gap-1 cursor-pointer"
              aria-expanded={openMenu === 'resources'}
            >
              Resources <ChevronDown size={14} />
            </button>
            {openMenu === 'resources' && (
              <div className="absolute left-0 top-full pt-2 w-56 z-50">
                <div className="rounded-xl border border-[#E8EBF4] bg-white p-2 shadow-lg">
                  {resourcesMenu.map((item) => (
                    <Link
                      key={item.label}
                      to={item.to}
                      onClick={() => setOpenMenu(null)}
                      className="block rounded-lg px-3 py-2 text-sm font-medium text-[#0E0B3D] hover:bg-[#F7F9FC]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-5 ml-4">
            <button
              onClick={handleLoginNav}
              className="lp-nav-link cursor-pointer"
            >
              Log in
            </button>
            <button
              onClick={handleSignupNav}
              className="lp-nav-signup px-5 py-2.5 cursor-pointer"
            >
              Start Free
            </button>
          </div>
        </div>

        <button className="md:hidden text-zinc-600 dark:text-zinc-400 p-2 cursor-pointer" aria-label="Toggle Menu" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-t border-[#E8EBF4] shadow-xl"
          >
            <div className="px-6 py-6 flex flex-col gap-4">
              <Link to="/features" className="text-base font-semibold text-[#0E0B3D]" onClick={() => setMobileOpen(false)}>Product Overview</Link>
              <Link to="/how-it-works" className="text-base font-semibold text-[#0E0B3D]" onClick={() => setMobileOpen(false)}>How It Works</Link>
              <Link to="/pricing" className="text-base font-semibold text-[#0E0B3D]" onClick={() => setMobileOpen(false)}>Pricing</Link>
              <Link to="/security" className="text-base font-semibold text-[#0E0B3D]" onClick={() => setMobileOpen(false)}>Security</Link>
              <Link to="/faq" className="text-base font-semibold text-[#0E0B3D]" onClick={() => setMobileOpen(false)}>FAQ</Link>
              <Link to="/help" className="text-base font-semibold text-[#0E0B3D]" onClick={() => setMobileOpen(false)}>Help Center</Link>
              <Link to="/contact" className="text-base font-semibold text-[#0E0B3D]" onClick={() => setMobileOpen(false)}>Contact &amp; Demo</Link>
              <div className="h-px bg-zinc-200 dark:bg-white/5 my-1" />
              <button
                onClick={() => { handleLoginNav(); setMobileOpen(false); }}
                className="lp-btn-secondary w-full py-3"
              >
                Log in
              </button>
              <button
                onClick={() => { handleSignupNav(); setMobileOpen(false); }}
                className="btn-premium-cta py-3.5 w-full text-sm cursor-pointer"
              >
                Start Free
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
