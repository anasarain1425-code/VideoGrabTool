
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Page Not Found',
  description: 'The page you are looking for could not be found.',
  robots: {
    index: false,
    follow: true,
  },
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
