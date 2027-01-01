import React, { useState, useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import DashboardNavbar from './components/DashboardNavbar';
import { DashboardSkeleton } from './components/Skeleton';
import { scrollToElement, scrollToTop } from './lib/smoothScroll';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import RoleRoute from './components/RoleRoute';
import { ToastProvider } from './context/ToastContext';
import { CookieBanner } from './components/CookieBanner';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Inbox = lazy(() => import('./pages/Inbox'));
const Leads = lazy(() => import('./pages/Leads'));
const Settings = lazy(() => import('./pages/Settings'));
const MetaIntegration = lazy(() => import('./pages/MetaIntegration'));
const KnowledgeBase = lazy(() => import('./pages/KnowledgeBase'));
const UploadDocument = lazy(() => import('./pages/UploadDocument'));
const AddFaq = lazy(() => import('./pages/AddFaq'));
const AddFact = lazy(() => import('./pages/AddFact'));
const Automation = lazy(() => import('./pages/Automation'));
const CommentTriggerForm = lazy(() => import('./pages/CommentTriggerForm'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const Landing = lazy(() => import('./pages/Landing'));
const FeaturesPage = lazy(() => import('./pages/FeaturesPage'));
const HowItWorksPage = lazy(() => import('./pages/HowItWorksPage'));
const PricingPage = lazy(() => import('./pages/PricingPage'));
const SecurityPage = lazy(() => import('./pages/SecurityPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const FeatureDetailPage = lazy(() => import('./pages/FeatureDetailPage'));
const FAQPage = lazy(() => import('./pages/FAQPage'));
const HelpCenterPage = lazy(() => import('./pages/HelpCenterPage'));
const SolutionPage = lazy(() => import('./pages/SolutionPage'));
const ROICalculatorPage = lazy(() => import('./pages/ROICalculatorPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const VerifyEmail = lazy(() => import('./pages/VerifyEmail'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const PrivacyPolicy = lazy(() => import('./pages/Legal').then((m) => ({ default: m.PrivacyPolicy })));
const TermsOfService = lazy(() => import('./pages/Legal').then((m) => ({ default: m.TermsOfService })));
const DataDeletion = lazy(() => import('./pages/Legal').then((m) => ({ default: m.DataDeletion })));
const RefundPolicy = lazy(() => import('./pages/Legal').then((m) => ({ default: m.RefundPolicy })));
const Subprocessors = lazy(() => import('./pages/Legal').then((m) => ({ default: m.Subprocessors })));
const SuperAdminDashboard = lazy(() => import('./pages/SuperAdminDashboard'));
const ClientManagement = lazy(() => import('./pages/ClientManagement'));
const ClientSubscription = lazy(() => import('./pages/ClientSubscription'));
const AdminUsage = lazy(() => import('./pages/AdminUsage'));
const AdminPricing = lazy(() => import('./pages/AdminPricing'));
const AdminRevenue = lazy(() => import('./pages/AdminRevenue'));
const AdminActivity = lazy(() => import('./pages/AdminActivity'));
const LLMKeys = lazy(() => import('./pages/LLMKeys'));
const AISettings = lazy(() => import('./pages/AISettings'));
const Team = lazy(() => import('./pages/Team'));
const AddTeamMember = lazy(() => import('./pages/AddTeamMember'));
const Billing = lazy(() => import('./pages/Billing'));
const Broadcasts = lazy(() => import('./pages/Broadcasts'));
const CommentsManager = lazy(() => import('./pages/CommentsManager'));

const PublicPageFallback: React.FC = () => (
  <div className="flex min-h-screen items-center justify-center bg-canvas text-[14px] text-ink-soft" aria-busy="true">
    Loading…
  </div>
);

function getPublicRouteElement(pathname: string): React.ReactElement | null {
  switch (pathname) {
    case '/features': return <FeaturesPage />;
    case '/features/ai-agent': return <FeatureDetailPage slug="ai-agent" />;
    case '/features/automations': return <FeatureDetailPage slug="automations" />;
    case '/features/smart-inbox': return <FeatureDetailPage slug="smart-inbox" />;
    case '/features/leads': return <FeatureDetailPage slug="leads" />;
    case '/features/broadcasts': return <FeatureDetailPage slug="broadcasts" />;
    case '/solutions/ecommerce': return <SolutionPage slug="ecommerce" />;
    case '/solutions/creators': return <SolutionPage slug="creators" />;
    case '/solutions/coaches': return <SolutionPage slug="coaches" />;
    case '/solutions/agencies': return <SolutionPage slug="agencies" />;
    case '/solutions/local-businesses': return <SolutionPage slug="local-businesses" />;
    case '/how-it-works': return <HowItWorksPage />;
    case '/pricing': return <PricingPage />;
    case '/security': return <SecurityPage />;
    case '/contact': return <ContactPage />;
    case '/faq': return <FAQPage />;
    case '/help': return <HelpCenterPage />;
    case '/roi-calculator': return <ROICalculatorPage />;
    case '/about': return <AboutPage />;
    case '/privacy': return <PrivacyPolicy />;
    case '/terms': return <TermsOfService />;
    case '/data-deletion': return <DataDeletion />;
    case '/refund': return <RefundPolicy />;
    case '/subprocessors': return <Subprocessors />;
    case '/landing': return <Landing />;
    default: return null;
  }
}

/** Signed-out account pages: reachable without a session, served on the app domain. */
const ACCOUNT_PATHS = ['/login', '/signup', '/verify-email', '/forgot-password'];
const ACCOUNT_PATH_PREFIXES = ['/ResetPassword/', '/reset-password/'];

const isAccountPath = (pathname: string) =>
  ACCOUNT_PATHS.includes(pathname) || ACCOUNT_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix));

const SIDEBAR_COLLAPSE_KEY = 'flazly_sidebar_collapsed';

function AppContent() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, login } = useAuth();
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SIDEBAR_COLLAPSE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const toggleSidebarCollapsed = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_COLLAPSE_KEY, String(next));
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  };

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 861px)');
    const handleResize = () => {
      if (mq.matches) setMobileDrawerOpen(false);
    };
    mq.addEventListener('change', handleResize);
    return () => mq.removeEventListener('change', handleResize);
  }, []);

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
        <Suspense fallback={<PublicPageFallback />}>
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
        </Suspense>
      );
    } else if (isLandingDomain) {
      return <Navigate to="/" replace />;
    }
  }

  // Marketing & legal pages reachable on any domain
  const publicRouteElement = getPublicRouteElement(location.pathname);
  if (publicRouteElement) {
    return (
      <Suspense fallback={<PublicPageFallback />}>
        {publicRouteElement}
      </Suspense>
    );
  }

  const isAppPublicPage = isAccountPath(location.pathname);

  // If user is logged in and tries to access login/signup, redirect to dashboard
  if (isAuthenticated && (location.pathname === '/login' || location.pathname === '/signup')) {
    return <Navigate to={user?.roleCode === 'SUPER_ADMIN' ? "/admin/dashboard" : "/dashboard"} replace />;
  }

  if (isAppPublicPage) {
    return (
      <Suspense fallback={<PublicPageFallback />}>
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
      </Suspense>
    );
  }

  const isImpersonating = !!localStorage.getItem('admin_token');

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
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[999999] focus:px-3.5 focus:py-2 focus:bg-[#FDE351] focus:text-[#0A0A0A] focus:font-bold focus:rounded-lg focus:shadow-lg focus:text-xs"
        >
          Skip to main content
        </a>
        <Sidebar
          isCollapsed={sidebarCollapsed}
          mobileOpen={mobileDrawerOpen}
          onCloseMobile={() => setMobileDrawerOpen(false)}
        />

      <main id="crm-main-content" tabIndex={-1} className="content-area outline-none">
        <DashboardNavbar
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={toggleSidebarCollapsed}
          mobileOpen={mobileDrawerOpen}
          onOpenMobile={() => setMobileDrawerOpen(true)}
        />

        <div className="router-container">
          <Suspense fallback={<DashboardSkeleton />}>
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
              <Route path="/automation/triggers/new" element={<ProtectedRoute><RoleRoute access="client"><CommentTriggerForm /></RoleRoute></ProtectedRoute>} />
              <Route path="/automation/triggers/:triggerId" element={<ProtectedRoute><RoleRoute access="client"><CommentTriggerForm /></RoleRoute></ProtectedRoute>} />
              <Route path="/broadcasts" element={<ProtectedRoute><RoleRoute access="client"><Broadcasts /></RoleRoute></ProtectedRoute>} />
              <Route path="/ai-settings" element={<ProtectedRoute><RoleRoute access="owner"><AISettings /></RoleRoute></ProtectedRoute>} />
              
              {/* Admin Routes */}
              <Route path="/admin/dashboard" element={<ProtectedRoute><RoleRoute access="admin"><SuperAdminDashboard /></RoleRoute></ProtectedRoute>} />
              <Route path="/admin/clients" element={<ProtectedRoute><RoleRoute access="admin"><ClientManagement /></RoleRoute></ProtectedRoute>} />
              <Route path="/admin/clients/:companyId/subscription" element={<ProtectedRoute><RoleRoute access="admin"><ClientSubscription /></RoleRoute></ProtectedRoute>} />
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
          </Suspense>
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

