'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

const GA_MEASUREMENT_ID = 'G-WM0P1N2480';
const GA_SCRIPT_ID = 'videograbtool-google-analytics';
const GA_DISABLE_KEY = `ga-disable-${GA_MEASUREMENT_ID}`;
const GA_LOADED_KEY = '__vgtGtagLoaded';
const STORAGE_KEY = 'vgt-analytics-consent';
const OPEN_EVENT = 'vgt:open-analytics-consent';

type ConsentChoice = 'granted' | 'denied';

type AnalyticsRuntime = {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  [key: string]: unknown;
};

function analyticsRuntime(): AnalyticsRuntime {
  return window as unknown as AnalyticsRuntime;
}

function readChoice(): ConsentChoice | null {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === 'granted' || stored === 'denied' ? stored : null;
  } catch {
    return null;
  }
}

function storeChoice(choice: ConsentChoice): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, choice);
    return true;
  } catch {
    return false;
  }
}

function clearStoredChoice(): boolean {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

function loadAnalytics() {
  const runtime = analyticsRuntime();
  runtime[GA_DISABLE_KEY] = false;
  runtime.dataLayer = runtime.dataLayer ?? [];
  if (!runtime.gtag) {
    runtime.gtag = function gtagStub() {
      // Mirrors Google's snippet, which queues the arguments object for gtag.js.
      // eslint-disable-next-line prefer-rest-params
      runtime.dataLayer?.push(arguments);
    };
  }

  if (!document.getElementById(GA_SCRIPT_ID)) {
    runtime[GA_LOADED_KEY] = false;
    const script = document.createElement('script');
    script.id = GA_SCRIPT_ID;
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
    script.addEventListener('load', () => {
      analyticsRuntime()[GA_LOADED_KEY] = true;
    });
    document.head.appendChild(script);
  }

  runtime.gtag('js', new Date());
  runtime.gtag('config', GA_MEASUREMENT_ID);
}

function removeAnalyticsCookies() {
  const names = new Set<string>();
  for (const entry of document.cookie.split(';')) {
    const name = entry.split('=')[0]?.trim();
    if (name && (name === '_ga' || name.startsWith('_ga_') || name === '_gid' || name === '_gat')) {
      names.add(name);
    }
  }
  if (names.size === 0) return;

  const host = window.location.hostname;
  const domains = new Set(['', host, `.${host}`]);
  if (host.startsWith('www.')) {
    const bareHost = host.slice(4);
    domains.add(bareHost);
    domains.add(`.${bareHost}`);
  }

  for (const name of names) {
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; Path=/${domain ? `; Domain=${domain}` : ''}; SameSite=Lax`;
    }
  }
}

function disableAnalytics() {
  const runtime = analyticsRuntime();
  const script = document.getElementById(GA_SCRIPT_ID);

  // Google documents two controls for revocation: gtag('consent', 'update', ...)
  // changes a granted choice to denied while the tag is loaded, and the
  // ga-disable flag is checked before the tag sends data or sets a cookie.
  // Only signal consent mode once the library has loaded; otherwise the queued
  // command could deny analytics after a later in-page accept.
  if (script && runtime[GA_LOADED_KEY] === true && typeof runtime.gtag === 'function') {
    try {
      runtime.gtag('consent', 'update', {
        analytics_storage: 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
      });
    } catch {
      // The documented disable flag below remains the hard stop.
    }
  }

  runtime[GA_DISABLE_KEY] = true;
  script?.remove();
  removeAnalyticsCookies();
}

export function AnalyticsPreferencesButton({ className = 'footer-preferences' }: { className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
    >
      Analytics preferences
    </button>
  );
}

export function AnalyticsConsent() {
  const [choice, setChoice] = useState<ConsentChoice | null>(null);
  const [ready, setReady] = useState(false);
  const [bannerOpen, setBannerOpen] = useState(false);
  const [openedByUser, setOpenedByUser] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const bannerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const loadedOnMount = useRef(false);

  useEffect(() => {
    const stored = readChoice();
    setChoice(stored);
    setReady(true);
    if (stored === null) {
      setBannerOpen(true);
      setAnnouncement('Analytics preferences. Analytics is off by default and only runs if you accept. Use Accept Analytics or Reject Analytics.');
    } else if (stored === 'granted' && !loadedOnMount.current) {
      loadedOnMount.current = true;
      loadAnalytics();
    }

    // Without a stored grant, analytics stays denied. Harden the page against a
    // tag restored from another document state and remove GA4 cookies left over
    // from an earlier grant. `loadAnalytics()` clears the flag on a later accept.
    if (stored !== 'granted') {
      analyticsRuntime()[GA_DISABLE_KEY] = true;
      document.getElementById(GA_SCRIPT_ID)?.remove();
      removeAnalyticsCookies();
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (bannerOpen) root.classList.add('consent-open');
    else root.classList.remove('consent-open');
    return () => root.classList.remove('consent-open');
  }, [bannerOpen]);

  useEffect(() => {
    const openPreferences = () => {
      triggerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setBannerOpen(true);
      setOpenedByUser(true);
    };
    window.addEventListener(OPEN_EVENT, openPreferences);
    return () => window.removeEventListener(OPEN_EVENT, openPreferences);
  }, []);

  useEffect(() => {
    const syncChoice = (event: StorageEvent) => {
      if (event.storageArea && event.storageArea !== window.localStorage) return;
      if (event.key !== STORAGE_KEY && event.key !== null) return;

      const next = event.newValue === 'granted' || event.newValue === 'denied' ? event.newValue : null;
      triggerRef.current = null;
      setChoice(next);
      setBannerOpen(next === null);
      setOpenedByUser(false);
      setStorageWarning(null);

      if (next === 'granted') {
        setAnnouncement('Analytics allowed in another tab.');
        if (document.getElementById(GA_SCRIPT_ID)) analyticsRuntime()[GA_DISABLE_KEY] = false;
        else loadAnalytics();
      } else if (next === 'denied') {
        setAnnouncement('Analytics denied in another tab.');
        disableAnalytics();
      } else {
        setAnnouncement('Analytics preference cleared. Analytics is off by default and only runs if you accept.');
        disableAnalytics();
      }
    };
    window.addEventListener('storage', syncChoice);
    return () => window.removeEventListener('storage', syncChoice);
  }, []);

  useEffect(() => {
    if (bannerOpen && openedByUser) bannerRef.current?.focus();
  }, [bannerOpen, openedByUser]);

  function focusMainContent() {
    const main = document.getElementById('main');
    if (!(main instanceof HTMLElement)) return;
    if (!main.hasAttribute('tabindex')) {
      main.setAttribute('tabindex', '-1');
      main.addEventListener('blur', () => main.removeAttribute('tabindex'), { once: true });
    }
    main.focus();
  }

  function restoreFocus() {
    const target = triggerRef.current;
    triggerRef.current = null;
    requestAnimationFrame(() => {
      if (target && target.isConnected) target.focus();
      else focusMainContent();
    });
  }

  function accept() {
    const alreadyGranted = choice === 'granted';
    const saved = storeChoice('granted');
    setChoice('granted');
    setBannerOpen(false);
    setOpenedByUser(false);
    setAnnouncement('Analytics allowed.');
    setStorageWarning(saved ? null : 'Your analytics preference could not be saved in this browser. Analytics is enabled for this page only and may be off after a reload. Open Analytics preferences to try again.');
    if (!alreadyGranted) loadAnalytics();
    restoreFocus();
  }

  function reject() {
    const saved = storeChoice('denied');
    let warning: string | null = null;
    if (!saved) {
      const existing = readChoice();
      if (existing === 'granted') {
        const removed = clearStoredChoice();
        warning = removed
          ? 'Your rejection could not be saved permanently, but the previous preference was removed. Analytics is disabled now and will stay off after a reload; you may be asked again. Open Analytics preferences to try again.'
          : 'Your rejection could not be saved and the previous preference could not be removed. Analytics is disabled for this page only and may be re-enabled after a reload. Open Analytics preferences to try again.';
      } else if (existing !== 'denied') {
        warning = 'Your rejection could not be saved in this browser. Analytics is disabled for this page and remains off by default after a reload; you may be asked again. Open Analytics preferences to try again.';
      }
    }
    setChoice('denied');
    setBannerOpen(false);
    setOpenedByUser(false);
    setAnnouncement('Analytics denied.');
    setStorageWarning(warning);
    disableAnalytics();
    restoreFocus();
  }

  function close() {
    setBannerOpen(false);
    setOpenedByUser(false);
    restoreFocus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape' && choice !== null) {
      event.preventDefault();
      close();
    }
  }

  const explanation =
    choice === null
      ? 'Analytics is off by default and only runs if you accept. Rejecting keeps it off, and continued browsing does not count as consent. You can change your choice later through Analytics preferences in the footer or on the Cookie Policy page.'
      : choice === 'granted'
        ? 'Analytics is currently allowed. You can change your choice at any time through Analytics preferences in the footer or on the Cookie Policy page.'
        : 'Analytics is currently disabled. You can change your choice at any time through Analytics preferences in the footer or on the Cookie Policy page.';

  return (
    <>
      <p className="consent-sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>
      {storageWarning && (
        <div className="consent-storage-warning" role="alert" aria-atomic="true">
          <p>{storageWarning}</p>
          <button
            type="button"
            className="consent-warning-dismiss"
            onClick={() => setStorageWarning(null)}
          >
            Dismiss
          </button>
        </div>
      )}
      {ready && bannerOpen && (
        <div
          className="consent-banner"
          role="dialog"
          aria-modal="false"
          aria-labelledby="analytics-consent-title"
          aria-describedby="analytics-consent-text"
          tabIndex={-1}
          ref={bannerRef}
          onKeyDown={handleKeyDown}
        >
          <div className="consent-banner-inner">
            <div className="consent-copy">
              <p className="consent-eyebrow">Your choice</p>
              <h2 id="analytics-consent-title">Analytics preferences</h2>
              <p id="analytics-consent-text">
                VideoGrabTool can use Google Analytics to measure aggregate traffic.{' '}
                {explanation}
              </p>
              {choice && (
                <p className="consent-current">
                  Current choice: Analytics {choice === 'granted' ? 'allowed' : 'denied'}.
                </p>
              )}
              <p className="consent-links">
                Read the <Link href="/privacy">Privacy Policy</Link> or <Link href="/cookies">Cookie Policy</Link>.
              </p>
            </div>
            <div className="consent-actions">
              <button type="button" className="consent-accept" onClick={accept}>Accept Analytics</button>
              <button type="button" className="consent-reject" onClick={reject}>Reject Analytics</button>
              {choice && <button type="button" className="consent-close" onClick={close}>Close</button>}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
