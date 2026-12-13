import type { Metadata } from 'next';
import { AnalyticsPreferencesButton } from '@/components/analytics-consent';
import { pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  title: 'Cookie Policy',
  description: 'Information about cookies and browser storage used by VideoGrabTool.',
  path: '/cookies',
});

export default function CookiePolicyPage() {
  return (
    <article className="page-content legal-page">
      <p className="eyebrow">Cookies and storage</p>
      <h1>Cookie Policy</h1>
      <p className="last-updated">Last updated: December 13, 2026</p>
      <section className="content-section"><h2>Analytics cookies</h2><p>Google Analytics 4 (measurement ID <code>G-WM0P1N2480</code>) is off by default and is only loaded if you select <strong>Accept Analytics</strong> in the consent banner. If you accept, Google Analytics may set first-party cookies named <code>_ga</code> and <code>_ga_&lt;container-id&gt;</code>, which help distinguish users and sessions for aggregate measurement and can persist between visits until they expire or you delete them.</p><p>If you reject, the site tells the loaded Google Analytics tag to update its consent state to <code>denied</code>, sets Google&apos;s documented analytics disable flag, removes the Google Analytics script tag, and deletes the accessible first-party analytics cookies it recognizes. Google documents that the disable flag is checked when the tag attempts to send data or set a cookie. The site does not intentionally create new analytics cookies after rejection. Events that were already sent before you rejected cannot be recalled. Analytics cookies are not required for the calculator, thumbnail maker, or compressor. You can change your choice at any time with the button below or the <strong>Analytics preferences</strong> button in the footer. Google describes its handling of this data in its <a href="https://policies.google.com/privacy" rel="noreferrer">Privacy Policy</a>.</p><AnalyticsPreferencesButton className="inline-preferences" /></section>
      <section className="content-section"><h2>Analytics consent preference</h2><p>Your analytics choice is saved in this browser as a first-party preference named <code>vgt-analytics-consent</code> with the value <code>granted</code> or <code>denied</code>. It is stored using <code>localStorage</code>, not as a cookie, and contains no personal data. A saved choice persists across reloads and in new tabs on this site until you change it or clear site data. If it is removed, the banner appears again and analytics returns to its default off state.</p><p>Changes made with the site&apos;s preference controls apply immediately. If the preference is changed or removed in another tab, or storage is cleared there with <code>localStorage.clear()</code>, this site detects the browser storage event and applies the same choice here, including disabling analytics when the preference is removed or set to <code>denied</code>. A change made directly in the same tab without using the site&apos;s controls takes effect the next time the page loads, when a missing preference returns analytics to its default off state. If the browser blocks saving the preference, the choice cannot persist: it applies to the current page only, the site shows a warning, and after a reload you may be asked again while analytics stays off by default.</p></section>
      <section className="content-section"><h2>Login and persistent site storage</h2><p>There are no account sessions or login cookies in this browser-only version, and the tools do not create persistent site cookies of their own. The only persistent site preference is the analytics choice described above.</p></section>
      <section className="content-section"><h2>Local browser data</h2><p>When you choose a video, your browser opens a temporary local object URL so the page can read its metadata or display it. The thumbnail maker creates a temporary image URL for the preview and download. These are local browser resources, not uploads or persistent cookies, and are released when replaced or when you leave the page.</p></section>
      <section className="content-section"><h2>Hosting</h2><p>The site is intended for static hosting. The hosting provider may process normal request data to serve and protect the website. See the <a href="https://www.cloudflare.com/privacypolicy/" rel="noreferrer">Cloudflare privacy policy</a>.</p></section>
      <section className="content-section"><h2>Contact</h2><p>Email <a href="mailto:support@videograbtool.com">support@videograbtool.com</a> with questions about this policy.</p></section>
    </article>
  );
}
