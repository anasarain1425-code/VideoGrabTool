import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  title: 'Payments and Refunds',
  description: 'VideoGrabTool currently offers free browser tools and does not take payments.',
  path: '/refunds',
});

export default function RefundsPage() {
  return (
    <article className="page-content legal-page">
      <p className="eyebrow">Payments</p>
      <h1>Payments and refunds</h1>
      <p className="last-updated">Last updated: December 18, 2026</p>
      <section className="content-section"><h2>No payments in the current version</h2><p>The current VideoGrabTool browser utilities are free. They do not offer subscriptions, paid upgrades, or checkout, and this version does not collect payments.</p></section>
      <section className="content-section"><h2>Billing questions about an earlier version</h2><p>If an earlier version of VideoGrabTool charged you and you have a billing question, email <a href="mailto:support@videograbtool.com?subject=Billing%20question">support@videograbtool.com</a> and include the email address used for the purchase and the approximate purchase date. Do not send payment card details.</p></section>
      <section className="content-section"><h2>If paid features are added later</h2><p>Any future paid feature would show its price and refund terms on the site before payment was requested. No current page offers a paid plan, a trial that converts to a subscription, or automatic renewal.</p></section>
      <section className="content-section"><h2>Related pages</h2><p>Our <a href="/terms">Terms of Use</a>, <a href="/privacy">Privacy Policy</a>, and <a href="/contact">contact page</a> explain how the site is provided and how to reach us.</p></section>
    </article>
  );
}
