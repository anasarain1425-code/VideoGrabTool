
import type { Metadata } from 'next';
import Link from 'next/link';

// Next.js injects <meta name="robots" content="noindex"> for the not-found
// boundary automatically; declaring `robots` here would emit a duplicate tag.
export const metadata: Metadata = {
  title: 'Page Not Found',
  description: 'The page you are looking for could not be found.',
};

export default function NotFound() {
  return (
    <section className="page-content legal-page">
      <h1>Page not found</h1>
      <p>The page you are looking for may have been moved or no longer exists.</p>
      <Link className="primary-button link-button" href="/">
        Return to homepage
      </Link>
    </section>
  );
}
