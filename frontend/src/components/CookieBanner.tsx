import React, { useState, useEffect } from 'react';
import { Cookie, ShieldCheck, X, Check, SlidersHorizontal } from 'lucide-react';
import { getConsentPreferences, saveConsentPreferences } from '../lib/consent';

export const CookieBanner: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [preferences, setPreferences] = useState({
    functional: false,
    analytics: false,
    marketing: false,
  });

  useEffect(() => {
    const existing = getConsentPreferences();
    if (!existing) {
      // Delay slightly for smooth page entrance
      const timer = setTimeout(() => setIsVisible(true), 800);
      return () => clearTimeout(timer);
    } else {
      setPreferences({
        functional: existing.functional,
        analytics: existing.analytics,
        marketing: existing.marketing,
      });
    }

    const handleOpenPreferences = () => {
      const current = getConsentPreferences();
      if (current) {
        setPreferences({
          functional: current.functional,
          analytics: current.analytics,
          marketing: current.marketing,
        });
      }
      setShowCustomize(true);
      setIsVisible(true);
    };

    window.addEventListener('open-cookie-preferences', handleOpenPreferences);
    return () => window.removeEventListener('open-cookie-preferences', handleOpenPreferences);
  }, []);

  const handleAcceptAll = () => {
    saveConsentPreferences({ functional: true, analytics: true, marketing: true });
    setIsVisible(false);
    setShowCustomize(false);
  };

  const handleRejectOptional = () => {
    saveConsentPreferences({ functional: false, analytics: false, marketing: false });
    setIsVisible(false);
    setShowCustomize(false);
  };

  const handleSaveCustom = () => {
    saveConsentPreferences(preferences);
    setIsVisible(false);
    setShowCustomize(false);
  };

  if (!isVisible) return null;

  return (
    <>
      {/* Banner */}
      <aside
        aria-label="Cookie consent banner"
        role="region"
        className="mockup-dark lp-dark-panel fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-[99999] bg-[#121826]/95 dark:bg-[#0d1117]/95 backdrop-blur-xl border border-zinc-700/80 dark:border-white/10 rounded-2xl p-5 shadow-2xl text-white font-inter"
      >
        <div className="flex items-start gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center shrink-0 mt-0.5">
            <Cookie size={18} />
          </div>
          <div className="flex-1 text-xs">
            <h3 className="font-semibold text-sm text-white mb-1" style={{ color: '#ffffff' }}>Privacy & Cookie Preferences</h3>
            <p className="text-zinc-300 leading-relaxed mb-3">
              We use necessary cookies to maintain secure sessions and evaluate essential features. With your permission, we also use optional cookies to improve performance. Read our{' '}
              <a href="/privacy" className="text-sky-400 hover:underline underline-offset-2">
                Privacy Policy
              </a>.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleAcceptAll}
                className="px-3.5 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs transition-colors shadow-sm cursor-pointer"
              >
                Accept All
              </button>
              <button
                type="button"
                onClick={handleRejectOptional}
                className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 font-medium text-xs transition-colors cursor-pointer"
              >
                Reject Optional
              </button>
              <button
                type="button"
                onClick={() => setShowCustomize(true)}
                className="px-2.5 py-1.5 rounded-lg text-zinc-400 hover:text-white font-medium text-xs flex items-center gap-1 transition-colors cursor-pointer ml-auto"
              >
                <SlidersHorizontal size={13} />
                Customize
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Customize Modal */}
      {showCustomize && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-modal-title"
          className="fixed inset-0 z-[100000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        >
          <div className="mockup-dark lp-dark-panel bg-[#18181b] border border-zinc-700 rounded-2xl max-w-lg w-full p-6 text-white shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-5">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="text-sky-400 shrink-0" size={22} />
                <h2 id="cookie-modal-title" className="text-lg font-bold text-white !text-white" style={{ color: '#ffffff' }}>
                  Customize Cookie Preferences
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowCustomize(false)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer"
                aria-label="Close preferences modal"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-zinc-400 mb-6 leading-relaxed">
              Manage your preferences for different categories of cookies. Strictly necessary cookies cannot be disabled as they are required for account login, security, and session integrity.
            </p>

            <div className="space-y-4 text-xs">
              {/* Essential */}
              <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 flex items-center justify-between gap-4">
                <div className="flex-1 pr-2">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-white text-sm" style={{ color: '#ffffff' }}>Strictly Necessary Cookies</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">Always Active</span>
                  </div>
                  <p className="text-zinc-400 leading-relaxed">
                    Required for user authentication, CSRF tokens, session state, and security controls.
                  </p>
                </div>
                <div
                  role="switch"
                  aria-checked="true"
                  aria-disabled="true"
                  aria-label="Strictly Necessary Cookies (Always Active)"
                  className="relative inline-flex h-6 w-11 shrink-0 cursor-not-allowed rounded-full p-0.5 bg-emerald-500/80"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none inline-block h-5 w-5 translate-x-5 transform rounded-full bg-white shadow-md"
                  />
                </div>
              </div>

              {/* Functional */}
              <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 flex items-center justify-between gap-4">
                <div className="flex-1 pr-2">
                  <label htmlFor="functional-toggle" className="font-semibold text-white text-sm block mb-1 cursor-pointer" style={{ color: '#ffffff' }}>
                    Functional & Preferences
                  </label>
                  <p className="text-zinc-400 leading-relaxed">
                    Remembers your UI theme (dark/light mode), sidebar collapse status, and dashboard filter selections.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  id="functional-toggle"
                  aria-checked={preferences.functional}
                  onClick={() => setPreferences((prev) => ({ ...prev, functional: !prev.functional }))}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full p-0.5 transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                    preferences.functional ? 'bg-sky-500' : 'bg-zinc-700 hover:bg-zinc-600'
                  }`}
                >
                  <span className="sr-only">Toggle Functional and Preferences cookies</span>
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition duration-200 ease-in-out ${
                      preferences.functional ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Analytics */}
              <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 flex items-center justify-between gap-4">
                <div className="flex-1 pr-2">
                  <label htmlFor="analytics-toggle" className="font-semibold text-white text-sm block mb-1 cursor-pointer" style={{ color: '#ffffff' }}>
                    Analytics & Diagnostics
                  </label>
                  <p className="text-zinc-400 leading-relaxed">
                    Helps us understand platform interaction frequency and aggregate performance metrics without tracking across external sites.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  id="analytics-toggle"
                  aria-checked={preferences.analytics}
                  onClick={() => setPreferences((prev) => ({ ...prev, analytics: !prev.analytics }))}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full p-0.5 transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                    preferences.analytics ? 'bg-sky-500' : 'bg-zinc-700 hover:bg-zinc-600'
                  }`}
                >
                  <span className="sr-only">Toggle Analytics and Diagnostics cookies</span>
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition duration-200 ease-in-out ${
                      preferences.analytics ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Marketing */}
              <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 flex items-center justify-between gap-4">
                <div className="flex-1 pr-2">
                  <label htmlFor="marketing-toggle" className="font-semibold text-white text-sm block mb-1 cursor-pointer" style={{ color: '#ffffff' }}>
                    Marketing & Campaigns
                  </label>
                  <p className="text-zinc-400 leading-relaxed">
                    Used to measure the efficacy of promotional campaigns and prevent displaying duplicate marketing notifications.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  id="marketing-toggle"
                  aria-checked={preferences.marketing}
                  onClick={() => setPreferences((prev) => ({ ...prev, marketing: !prev.marketing }))}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full p-0.5 transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                    preferences.marketing ? 'bg-sky-500' : 'bg-zinc-700 hover:bg-zinc-600'
                  }`}
                >
                  <span className="sr-only">Toggle Marketing and Campaign cookies</span>
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition duration-200 ease-in-out ${
                      preferences.marketing ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-zinc-800">
              <button
                type="button"
                onClick={handleRejectOptional}
                className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold transition-colors cursor-pointer"
              >
                Reject Optional
              </button>
              <button
                type="button"
                onClick={handleSaveCustom}
                className="px-5 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold transition-colors cursor-pointer"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CookieBanner;
