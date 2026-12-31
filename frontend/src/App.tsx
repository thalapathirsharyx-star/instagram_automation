import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Inbox from './pages/Inbox';
import Leads from './pages/Leads';
import Settings from './pages/Settings';
import MetaIntegration from './pages/MetaIntegration';
import KnowledgeBase from './pages/KnowledgeBase';
// import ProductCatalog from './pages/ProductCatalog';
import UploadDocument from './pages/UploadDocument';
import AddFaq from './pages/AddFaq';
import AddFact from './pages/AddFact';
import Automation from './pages/Automation';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Landing from './pages/Landing';
import FeaturesPage from './pages/FeaturesPage';
import HowItWorksPage from './pages/HowItWorksPage';
import PricingPage from './pages/PricingPage';
import SecurityPage from './pages/SecurityPage';
import ContactPage from './pages/ContactPage';
import FeatureDetailPage from './pages/FeatureDetailPage';
import FAQPage from './pages/FAQPage';
import HelpCenterPage from './pages/HelpCenterPage';
import SolutionPage from './pages/SolutionPage';
import ROICalculatorPage from './pages/ROICalculatorPage';
import AboutPage from './pages/AboutPage';
import { scrollToElement, scrollToTop } from './lib/smoothScroll';
import VerifyEmail from './pages/VerifyEmail';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import { PrivacyPolicy, TermsOfService, DataDeletion, RefundPolicy, Subprocessors } from './pages/Legal';
import SuperAdminDashboard from './pages/SuperAdminDashboard';
import ClientManagement from './pages/ClientManagement';
import AdminUsage from './pages/AdminUsage';
import AdminPricing from './pages/AdminPricing';
import AdminRevenue from './pages/AdminRevenue';
import AdminActivity from './pages/AdminActivity';
import LLMKeys from './pages/LLMKeys';
import AISettings from './pages/AISettings';
import Team from './pages/Team';
import AddTeamMember from './pages/AddTeamMember';
import Billing from './pages/Billing';
import Broadcasts from './pages/Broadcasts';
import CommentsManager from './pages/CommentsManager';
import { Sun, Moon, LogOut } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import RoleRoute from './components/RoleRoute';
import { ToastProvider } from './context/ToastContext';
import { CookieBanner } from './components/CookieBanner';

/** Signed-out account pages: reachable without a session, served on the app domain. */
const ACCOUNT_PATHS = ['/login', '/signup', '/verify-email', '/forgot-password'];
const ACCOUNT_PATH_PREFIXES = ['/ResetPassword/', '/reset-password/'];

const isAccountPath = (pathname: string) =>
  ACCOUNT_PATHS.includes(pathname) || ACCOUNT_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix));

function AppContent() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, login, logout } = useAuth();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  const hostname = window.location.hostname;
  const isLandingDomain = hostname === 'flazly.com' || hostname === 'www.flazly.com' || hostname.startsWith('landing.');

  const handleStopImpersonation = () => {
    const adminToken = localStorage.getItem('admin_token');
    const adminUserJson = localStorage.getItem('admin_user');
    
    if (adminToken && adminUserJson) {
      const adminUser = JSON.parse(adminUserJson);
      // Restore Super Admin session
      login(adminToken, adminUser);
      // Clean up backup storage
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_user');
      // Redirect back to Admin clients list
      navigate('/admin/clients');
    }
  };
  
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Scroll to the hash target if the URL has one, else to the top.
  useEffect(() => {
    if (!location.hash) {
      scrollToTop();
      return;
    }

    const id = decodeURIComponent(location.hash.slice(1));
    // Arriving from another route, the section is not in the DOM yet. A fixed
    // delay guessed at that; this watches for it across a few frames instead,
    // then gives up rather than scrolling to the wrong place.
    let attempts = 0;
    let frame = requestAnimationFrame(function find() {
      const element = document.getElementById(id);
      if (element) {
        scrollToElement(element);
      } else if (attempts++ < 90) {
        frame = requestAnimationFrame(find);
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [location]);

  // Routing for landing page domain (flazly.com) OR unauthenticated root / /landing
  if (isLandingDomain || location.pathname === '/landing' || (location.pathname === '/' && !isAuthenticated)) {
    // Account pages live on the app domain. Emailed links (verification,
    // password reset) can arrive on the marketing domain, so forward the whole
    // path and query instead of only /login and /signup.
    if (isLandingDomain && isAccountPath(location.pathname)) {
      window.location.href = `https://app.flazly.com${location.pathname}${location.search}`;
      return null;
    }

    const landingPublicRoutes = [
      '/', '/landing', '/features', '/features/ai-agent', '/features/automations',
      '/features/smart-inbox', '/features/leads', '/features/broadcasts',
      '/solutions/ecommerce', '/solutions/creators', '/solutions/coaches',
      '/solutions/agencies', '/solutions/local-businesses',
      '/how-it-works', '/pricing', '/security', '/contact', '/faq', '/help',
      '/roi-calculator', '/about',
      '/privacy', '/terms', '/data-deletion', '/refund', '/subprocessors'
    ];
    const isLandingRoute = landingPublicRoutes.includes(location.pathname);

    if (isLandingRoute) {
      return (
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/landing" element={<Landing />} />
          <Route path="/features" element={<FeaturesPage />} />
          <Route path="/features/ai-agent" element={<FeatureDetailPage slug="ai-agent" />} />
          <Route path="/features/automations" element={<FeatureDetailPage slug="automations" />} />
          <Route path="/features/smart-inbox" element={<FeatureDetailPage slug="smart-inbox" />} />
          <Route path="/features/leads" element={<FeatureDetailPage slug="leads" />} />
          <Route path="/features/broadcasts" element={<FeatureDetailPage slug="broadcasts" />} />
          <Route path="/solutions/ecommerce" element={<SolutionPage slug="ecommerce" />} />
          <Route path="/solutions/creators" element={<SolutionPage slug="creators" />} />
          <Route path="/solutions/coaches" element={<SolutionPage slug="coaches" />} />
          <Route path="/solutions/agencies" element={<SolutionPage slug="agencies" />} />
          <Route path="/solutions/local-businesses" element={<SolutionPage slug="local-businesses" />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/security" element={<SecurityPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/faq" element={<FAQPage />} />
          <Route path="/help" element={<HelpCenterPage />} />
          <Route path="/roi-calculator" element={<ROICalculatorPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/data-deletion" element={<DataDeletion />} />
          <Route path="/refund" element={<RefundPolicy />} />
          <Route path="/subprocessors" element={<Subprocessors />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      );
    } else if (isLandingDomain) {
      return <Navigate to="/" replace />;
    }
  }

  // Marketing & legal pages reachable on any domain
  if (location.pathname === '/features') return <FeaturesPage />;
  if (location.pathname === '/features/ai-agent') return <FeatureDetailPage slug="ai-agent" />;
  if (location.pathname === '/features/automations') return <FeatureDetailPage slug="automations" />;
  if (location.pathname === '/features/smart-inbox') return <FeatureDetailPage slug="smart-inbox" />;
  if (location.pathname === '/features/leads') return <FeatureDetailPage slug="leads" />;
  if (location.pathname === '/features/broadcasts') return <FeatureDetailPage slug="broadcasts" />;
  if (location.pathname === '/solutions/ecommerce') return <SolutionPage slug="ecommerce" />;
  if (location.pathname === '/solutions/creators') return <SolutionPage slug="creators" />;
  if (location.pathname === '/solutions/coaches') return <SolutionPage slug="coaches" />;
  if (location.pathname === '/solutions/agencies') return <SolutionPage slug="agencies" />;
  if (location.pathname === '/solutions/local-businesses') return <SolutionPage slug="local-businesses" />;
  if (location.pathname === '/how-it-works') return <HowItWorksPage />;
  if (location.pathname === '/pricing') return <PricingPage />;
  if (location.pathname === '/security') return <SecurityPage />;
  if (location.pathname === '/contact') return <ContactPage />;
  if (location.pathname === '/faq') return <FAQPage />;
  if (location.pathname === '/help') return <HelpCenterPage />;
  if (location.pathname === '/roi-calculator') return <ROICalculatorPage />;
  if (location.pathname === '/about') return <AboutPage />;

  // Routing for legal pages on any domain - render directly without redirecting
  if (location.pathname === '/privacy') {
    return <PrivacyPolicy />;
  }
  if (location.pathname === '/terms') {
    return <TermsOfService />;
  }
  if (location.pathname === '/data-deletion') {
    return <DataDeletion />;
  }
  if (location.pathname === '/refund') {
    return <RefundPolicy />;
  }
  if (location.pathname === '/subprocessors') {
    return <Subprocessors />;
  }
  if (location.pathname === '/landing') {
    return <Landing />;
  }

  const isAppPublicPage = isAccountPath(location.pathname);

  // If user is logged in and tries to access login/signup, redirect to dashboard
  if (isAuthenticated && (location.pathname === '/login' || location.pathname === '/signup')) {
    return <Navigate to={user?.roleCode === 'SUPER_ADMIN' ? "/admin/dashboard" : "/dashboard"} replace />;
  }

  if (isAppPublicPage) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        {/* The reset email builds this exact casing; the lowercase form is an alias. */}
        <Route path="/ResetPassword/:userId" element={<ResetPassword />} />
        <Route path="/reset-password/:userId" element={<ResetPassword />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  const isImpersonating = !!localStorage.getItem('admin_token');

  // The plan is the one piece of account state worth standing in the header: it
  // decides what the person can reach, and a free plan is the prompt to upgrade.
  const plan = user?.company?.plan;
  const isFreePlan = !plan || plan.toUpperCase() === 'FREE';
  const planLabel = user?.roleCode === 'SUPER_ADMIN'
    ? 'Administrator'
    : isFreePlan ? 'Free plan' : `${plan} plan`;
  const planChipClass = user?.roleCode === 'SUPER_ADMIN'
    ? 'chip chip-dot chip-warn'
    : isFreePlan ? 'chip chip-dot' : 'chip chip-dot chip-accent';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', width: '100%', maxWidth: '100vw', overflow: 'hidden' }}>
      {isImpersonating && (
        <div
          className="flex items-center justify-between gap-4 px-5 py-2 text-[13px] bg-signal-warn text-on-signal"
          style={{ flexShrink: 0, zIndex: 9999 }}
        >
          <span>
            You are viewing <strong>{user?.company?.name || 'a client account'}</strong> as an
            administrator. Actions that change their data are blocked.
          </span>
          <button
            onClick={handleStopImpersonation}
            className="shrink-0 rounded-[6px] border border-white/40 px-3 py-1 font-medium transition-colors hover:bg-white/15"
          >
            Return to my account
          </button>
        </div>
      )}
      <div className="crm-layout" style={{ flex: 1, height: '100%', minHeight: 0, width: '100%', maxWidth: '100vw', overflow: 'hidden' }}>
        <a
          href="#crm-main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[999999] focus:px-3 focus:py-1.5 focus:bg-viridian focus:text-white focus:rounded focus:text-xs"
        >
          Skip to main content
        </a>
        <Sidebar />

      <main id="crm-main-content" tabIndex={-1} className="content-area outline-none">
        <header className="top-header relative z-[100]">
          <div className="flex-grow" />
          <div className="top-header-tools flex items-center gap-2">
            <span className={planChipClass}>{planLabel}</span>

            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="btn btn-quiet btn-icon"
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <div className="relative ml-1 pl-3 border-l border-hairline" onMouseLeave={() => setShowProfileDropdown(false)}>
              <button
                className="flex items-center gap-2.5 py-1"
                onMouseEnter={() => setShowProfileDropdown(true)}
                onClick={() => setShowProfileDropdown((open) => !open)}
                aria-haspopup="menu"
                aria-expanded={showProfileDropdown}
              >
                <span className="hidden text-[13px] text-ink-soft sm:block">
                  {user?.email ? user.email.split('@')[0] : 'Guest'}
                </span>
                <span className="avatar-initial" style={{ width: 30, height: 30 }}>
                  {user?.email ? user.email[0] : 'G'}
                </span>
              </button>

              {showProfileDropdown && (
                <div className="absolute right-0 top-full w-56 pt-2 z-50" role="menu">
                  <div className="surface-lifted overflow-hidden">
                    <div className="border-b border-hairline p-3">
                      <div className="truncate text-[13px] font-medium text-ink">{user?.email}</div>
                      <div className="text-[13px] text-ink-soft">{user?.role || 'Member'}</div>
                    </div>
                    <div className="p-1">
                      <button
                        onClick={logout}
                        className="flex w-full items-center gap-2.5 rounded-[6px] px-2.5 py-2 text-[15px] text-ink-soft transition-colors hover:bg-porcelain-deep hover:text-ink"
                        role="menuitem"
                      >
                        <LogOut size={16} />
                        Sign out
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="router-container">
          <Routes>
            {/* Client Routes */}
            <Route path="/dashboard" element={<ProtectedRoute><RoleRoute access="client"><Dashboard /></RoleRoute></ProtectedRoute>} />
            <Route path="/leads" element={<ProtectedRoute><RoleRoute access="client"><Leads /></RoleRoute></ProtectedRoute>} />
            <Route path="/inbox" element={<ProtectedRoute><RoleRoute access="client"><Inbox /></RoleRoute></ProtectedRoute>} />
            <Route path="/comments-manager" element={<ProtectedRoute><RoleRoute access="client"><CommentsManager /></RoleRoute></ProtectedRoute>} />
            <Route path="/knowledge" element={<ProtectedRoute><RoleRoute access="client"><KnowledgeBase /></RoleRoute></ProtectedRoute>} />
            {/* <Route path="/catalog" element={<ProtectedRoute><RoleRoute access="client"><ProductCatalog /></RoleRoute></ProtectedRoute>} /> */}
            <Route path="/knowledge/upload" element={<ProtectedRoute><RoleRoute access="client"><UploadDocument /></RoleRoute></ProtectedRoute>} />
            <Route path="/knowledge/add-faq" element={<ProtectedRoute><RoleRoute access="client"><AddFaq /></RoleRoute></ProtectedRoute>} />
            <Route path="/knowledge/add-fact" element={<ProtectedRoute><RoleRoute access="client"><AddFact /></RoleRoute></ProtectedRoute>} />
            <Route path="/automation" element={<ProtectedRoute><RoleRoute access="client"><Automation /></RoleRoute></ProtectedRoute>} />
            <Route path="/broadcasts" element={<ProtectedRoute><RoleRoute access="client"><Broadcasts /></RoleRoute></ProtectedRoute>} />
            <Route path="/ai-settings" element={<ProtectedRoute><RoleRoute access="owner"><AISettings /></RoleRoute></ProtectedRoute>} />
            
            {/* Admin Routes */}
            <Route path="/admin/dashboard" element={<ProtectedRoute><RoleRoute access="admin"><SuperAdminDashboard /></RoleRoute></ProtectedRoute>} />
            <Route path="/admin/clients" element={<ProtectedRoute><RoleRoute access="admin"><ClientManagement /></RoleRoute></ProtectedRoute>} />
            <Route path="/admin/usage" element={<ProtectedRoute><RoleRoute access="admin"><AdminUsage /></RoleRoute></ProtectedRoute>} />
            <Route path="/admin/pricing" element={<ProtectedRoute><RoleRoute access="admin"><AdminPricing /></RoleRoute></ProtectedRoute>} />
            <Route path="/admin/revenue" element={<ProtectedRoute><RoleRoute access="admin"><AdminRevenue /></RoleRoute></ProtectedRoute>} />
            <Route path="/admin/activity" element={<ProtectedRoute><RoleRoute access="admin"><AdminActivity /></RoleRoute></ProtectedRoute>} />
            <Route path="/admin/llm-keys" element={<ProtectedRoute><RoleRoute access="admin"><LLMKeys /></RoleRoute></ProtectedRoute>} />
            
            <Route path="/meta-integration" element={<ProtectedRoute><RoleRoute access="client"><MetaIntegration /></RoleRoute></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
            <Route path="/team" element={<ProtectedRoute><RoleRoute access="owner"><Team /></RoleRoute></ProtectedRoute>} />
            <Route path="/team/add" element={<ProtectedRoute><RoleRoute access="owner"><AddTeamMember /></RoleRoute></ProtectedRoute>} />
            <Route path="/billing" element={<ProtectedRoute><RoleRoute access="owner"><Billing /></RoleRoute></ProtectedRoute>} />
            
            {/* Redirect logic */}
            <Route path="/" element={<Navigate to={user?.roleCode === 'SUPER_ADMIN' ? "/admin/dashboard" : "/dashboard"} replace />} />
            <Route path="*" element={<Navigate to={user?.roleCode === 'SUPER_ADMIN' ? "/admin/dashboard" : "/dashboard"} replace />} />
          </Routes>
        </div>
      </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <ToastProvider>
          <AppContent />
          <CookieBanner />
        </ToastProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;

