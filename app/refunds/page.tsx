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
      <section className="content-section"><h2>No payments in the current version</h2><p>The current VideoGrabTool browser utilities are free. They do not offer subscriptions, paid upgrades, or checkout, and this version does not collect payments.</p></section>
      <section className="content-section"><h2>Questions about an earlier purchase</h2><p>If you have a billing question related to an earlier version of the website, contact <a href="mailto:support@videograbtool.com?subject=Billing%20question">support@videograbtool.com</a> and include the email used for the purchase. Do not send payment card details.</p></section>
    </article>
  );
}
