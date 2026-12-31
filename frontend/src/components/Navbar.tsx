import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import {
  BookOpen,
  Bot,
  Calculator,
  ChevronDown,
  Compass,
  Database,
  HelpCircle,
  Info,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  Send,
  Shield,
  ShoppingBag,
  Sparkles,
  Users,
  Workflow,
  X,
} from 'lucide-react';

type DropdownKey = 'product' | 'solutions' | 'resources';

interface NavMenuItem {
  label: string;
  desc: string;
  to: string;
  icon: React.ReactNode;
}

const productMenu: NavMenuItem[] = [
  { label: 'Product Overview', desc: 'All modules in one place', to: '/features', icon: <Compass size={15} /> },
  { label: 'How It Works', desc: '5-step Meta setup & flow', to: '/how-it-works', icon: <Sparkles size={15} /> },
  { label: 'AI Agent & Knowledge Base', desc: 'PDF, FAQ & story OCR replies', to: '/features/ai-agent', icon: <Bot size={15} /> },
  { label: 'Automations & Comment-to-DM', desc: 'Keyword triggers & moderation', to: '/features/automations', icon: <Workflow size={15} /> },
  { label: 'Smart Inbox', desc: 'Human takeover & team seats', to: '/features/smart-inbox', icon: <MessageSquare size={15} /> },
  { label: 'Leads & Integrations', desc: 'Sheets, HubSpot & webhooks', to: '/features/leads', icon: <Database size={15} /> },
  { label: 'Broadcasts', desc: 'Segmented follow-ups', to: '/features/broadcasts', icon: <Send size={15} /> },
  { label: 'Security', desc: 'Meta OAuth & data controls', to: '/security', icon: <Shield size={15} /> },
];

const solutionsMenu: NavMenuItem[] = [
  { label: 'E-commerce', desc: 'Story replies & product Q&A', to: '/solutions/ecommerce', icon: <ShoppingBag size={15} /> },
  { label: 'Creators', desc: 'Reel keyword-to-DM links', to: '/solutions/creators', icon: <Sparkles size={15} /> },
  { label: 'Coaches & Consultants', desc: 'Pre-call lead qualification', to: '/solutions/coaches', icon: <MessageSquare size={15} /> },
  { label: 'Agencies', desc: 'Multi-account team inbox', to: '/solutions/agencies', icon: <Users size={15} /> },
  { label: 'Local Businesses', desc: 'After-hours replies & capture', to: '/solutions/local-businesses', icon: <MapPin size={15} /> },
];

const resourcesMenu: NavMenuItem[] = [
  { label: 'Help Center', desc: 'Connection checklist & fixes', to: '/help', icon: <BookOpen size={15} /> },
  { label: 'FAQ', desc: 'Accounts, plans & Meta rules', to: '/faq', icon: <HelpCircle size={15} /> },
  { label: 'ROI Calculator', desc: 'Estimate recovered DM revenue', to: '/roi-calculator', icon: <Calculator size={15} /> },
  { label: 'About', desc: 'Why we built Flazly', to: '/about', icon: <Info size={15} /> },
  { label: 'Contact & Book a Demo', desc: 'Talk to our team', to: '/contact', icon: <Mail size={15} /> },
];

const dropdownMotion = {
  initial: { opacity: 0, y: 6, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: 4, scale: 0.98 },
  transition: { duration: 0.16, ease: [0.22, 1, 0.36, 1] as const },
};

interface NavDropdownProps {
  menuKey: DropdownKey;
  label: string;
  panelTitle: string;
  items: NavMenuItem[];
  isOpen: boolean;
  alignClass: string;
  gridClass: string;
  onOpen: (key: DropdownKey | null) => void;
  onTriggerClick: () => void;
}

/** Shared obsidian + butter-yellow floating dropdown matching the top nav pill. */
const NavDropdown: React.FC<NavDropdownProps> = ({
  menuKey,
  label,
  panelTitle,
  items,
  isOpen,
  alignClass,
  gridClass,
  onOpen,
  onTriggerClick,
}) => (
  <div
    className="relative"
    onMouseEnter={() => onOpen(menuKey)}
    onMouseLeave={() => onOpen(null)}
    onKeyDown={(e) => {
      if (e.key === 'Escape') onOpen(null);
    }}
  >
    <button
      type="button"
      onClick={onTriggerClick}
      className={`lp-nav-link inline-flex items-center gap-1 cursor-pointer ${
        isOpen ? '!bg-white/[0.12] !text-[#FDE351]' : ''
      }`}
      aria-expanded={isOpen}
    >
      {label}{' '}
      <ChevronDown
        size={13}
        className={`transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
      />
    </button>
    <AnimatePresence>
      {isOpen && (
        <motion.div {...dropdownMotion} className={`absolute top-full pt-3 z-50 ${alignClass}`}>
          <div className="rounded-2xl border border-white/15 bg-[#101010]/98 backdrop-blur-xl p-2.5 shadow-[0_24px_56px_-12px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)] text-left">
            <div className="px-2.5 pt-1 pb-2 mb-1.5 border-b border-white/10 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#A3A198]">
              {panelTitle}
            </div>
            <div className={gridClass}>
              {items.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => onOpen(null)}
                  className="group flex items-start gap-3 rounded-xl px-2.5 py-2.5 transition-colors duration-150 hover:bg-white/[0.08]"
                >
                  <span className="w-8 h-8 rounded-lg bg-white/[0.06] border border-white/10 text-[#FDE351] flex items-center justify-center shrink-0 mt-0.5 transition-colors duration-150 group-hover:bg-[#FDE351] group-hover:text-[#0A0A0A] group-hover:border-[#D8B020]">
                    {item.icon}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[13.5px] font-semibold text-[#F5F2EA] group-hover:text-[#FDE351] transition-colors leading-snug">
                      {item.label}
                    </span>
                    <span className="block text-xs text-[#A3A198] leading-snug mt-0.5">
                      {item.desc}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
);

const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<DropdownKey | null>(null);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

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
    <>
      <div className="fz-top-rule overflow-hidden" aria-hidden="true">
        <motion.div
          className="h-full bg-[#0A0A0A]/85 origin-left"
          style={{ scaleX }}
        />
      </div>
      <nav className="marketing-chrome lp-nav fixed top-0 left-0 right-0 z-50 pt-4 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-center">
          {/* Desktop Floating Dark Pill */}
          <div className="hidden md:flex justify-center w-full">
            <div className="fz-nav-pill mockup-dark inline-flex items-center gap-1">
            <Link to="/" className="flex items-center gap-2 pl-2 pr-3 py-1 group shrink-0">
              <img
                src="/Dark theme.png"
                alt="Flazly Logo"
                className="w-7 h-7 object-contain transition-transform duration-300 group-hover:scale-105"
              />
              <span className="lp-wordmark text-[18px] text-white">
                Flaz<span className="text-[#FDE351]">ly</span>
              </span>
            </Link>

            <span className="h-4 w-px bg-white/15 mx-0.5 shrink-0" aria-hidden="true" />

            <NavDropdown
              menuKey="product"
              label="Product"
              panelTitle="Product Suite"
              items={productMenu}
              isOpen={openMenu === 'product'}
              alignClass="left-0 w-[500px]"
              gridClass="grid grid-cols-2 gap-1"
              onOpen={setOpenMenu}
              onTriggerClick={() => {
                setOpenMenu(null);
                navigate('/features');
              }}
            />

            <NavDropdown
              menuKey="solutions"
              label="Solutions"
              panelTitle="Solutions by Business"
              items={solutionsMenu}
              isOpen={openMenu === 'solutions'}
              alignClass="left-0 w-76"
              gridClass="space-y-0.5"
              onOpen={setOpenMenu}
              onTriggerClick={() => {
                setOpenMenu(null);
                navigate('/solutions/ecommerce');
              }}
            />

            <Link to="/pricing" className="lp-nav-link">
              Pricing
            </Link>

            <NavDropdown
              menuKey="resources"
              label="Resources"
              panelTitle="Guides & Support"
              items={resourcesMenu}
              isOpen={openMenu === 'resources'}
              alignClass="right-0 w-76"
              gridClass="space-y-0.5"
              onOpen={setOpenMenu}
              onTriggerClick={() => setOpenMenu((cur) => (cur === 'resources' ? null : 'resources'))}
            />

            <span className="h-4 w-px bg-white/15 mx-1 shrink-0" aria-hidden="true" />

            <button
              onClick={handleLoginNav}
              className="lp-nav-link cursor-pointer whitespace-nowrap"
            >
              Log in
            </button>
              <button
                onClick={handleSignupNav}
                className="lp-nav-signup px-4 py-2 cursor-pointer whitespace-nowrap"
              >
                Start Free
              </button>
            </div>
          </div>

          {/* Mobile Compact Floating Dark Bar */}
          <div className="flex md:hidden w-full">
            <div className="fz-nav-pill mockup-dark flex items-center justify-between w-full px-3 py-1.5">
              <Link to="/" className="flex items-center gap-2">
                <img src="/Dark theme.png" alt="Flazly Logo" className="w-7 h-7 object-contain" />
                <span className="lp-wordmark text-[18px] text-white">
                  Flaz<span className="text-[#FDE351]">ly</span>
                </span>
              </Link>
              <button
                className="text-white p-1.5 cursor-pointer"
                aria-label="Toggle Menu"
                onClick={() => setMobileOpen(!mobileOpen)}
              >
                {mobileOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mockup-dark md:hidden pointer-events-auto mt-2 mx-auto max-w-6xl rounded-2xl bg-[#101010]/98 backdrop-blur-xl border border-white/15 shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-6 flex flex-col gap-3.5">
                <Link to="/features" className="text-base font-semibold text-[#F5F2EA] hover:text-[#FDE351] transition-colors" onClick={() => setMobileOpen(false)}>Product Overview</Link>
                <Link to="/how-it-works" className="text-base font-semibold text-[#F5F2EA] hover:text-[#FDE351] transition-colors" onClick={() => setMobileOpen(false)}>How It Works</Link>
                <Link to="/solutions/ecommerce" className="text-base font-semibold text-[#F5F2EA] hover:text-[#FDE351] transition-colors" onClick={() => setMobileOpen(false)}>Solutions</Link>
                <Link to="/pricing" className="text-base font-semibold text-[#F5F2EA] hover:text-[#FDE351] transition-colors" onClick={() => setMobileOpen(false)}>Pricing</Link>
                <Link to="/security" className="text-base font-semibold text-[#F5F2EA] hover:text-[#FDE351] transition-colors" onClick={() => setMobileOpen(false)}>Security</Link>
                <Link to="/faq" className="text-base font-semibold text-[#F5F2EA] hover:text-[#FDE351] transition-colors" onClick={() => setMobileOpen(false)}>FAQ</Link>
                <Link to="/help" className="text-base font-semibold text-[#F5F2EA] hover:text-[#FDE351] transition-colors" onClick={() => setMobileOpen(false)}>Help Center</Link>
                <Link to="/contact" className="text-base font-semibold text-[#F5F2EA] hover:text-[#FDE351] transition-colors" onClick={() => setMobileOpen(false)}>Contact &amp; Demo</Link>
                <div className="h-px bg-white/12 my-1" />
                <button
                  onClick={() => { handleLoginNav(); setMobileOpen(false); }}
                  className="w-full py-3 rounded-xl border border-white/15 bg-white/[0.05] text-sm font-semibold text-[#F5F2EA] hover:bg-white/[0.1] transition-colors cursor-pointer"
                >
                  Log in
                </button>
                <button
                  onClick={() => { handleSignupNav(); setMobileOpen(false); }}
                  className="btn-premium-cta py-3.5 w-full text-sm font-bold cursor-pointer"
                >
                  Start Free
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </>
  );
};

export default Navbar;
