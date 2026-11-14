/**
 * Cookie and Tracking Consent Management
 * Enforces GDPR, ePrivacy Directive, and CCPA compliance requirements.
 */

export interface ConsentPreferences {
  essential: boolean; // Always true
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
  timestamp: string;
}

const CONSENT_STORAGE_KEY = 'flazly_cookie_consent';

export const DEFAULT_CONSENT: ConsentPreferences = {
  essential: true,
  functional: false,
  analytics: false,
  marketing: false,
  timestamp: '',
};

export const getConsentPreferences = (): ConsentPreferences | null => {
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_CONSENT, ...parsed, essential: true };
  } catch {
    return null;
  }
};

export const saveConsentPreferences = (prefs: Partial<ConsentPreferences>): ConsentPreferences => {
  const updated: ConsentPreferences = {
    essential: true,
    functional: !!prefs.functional,
    analytics: !!prefs.analytics,
    marketing: !!prefs.marketing,
    timestamp: new Date().toISOString(),
  };

  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('cookie-consent-updated', { detail: updated }));
  } catch (err) {
    console.error('Failed to persist consent preferences:', err);
  }

  return updated;
};

export const hasUserConsented = (): boolean => {
  return getConsentPreferences() !== null;
};
