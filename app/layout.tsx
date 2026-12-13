
import type { Metadata } from 'next';
import './globals.css';
import jsonMetadata from '../metadata.json';
import { AnalyticsConsent } from '@/components/analytics-consent';
import { SiteFooter, SiteHeader } from '@/components/site-chrome';
import { OG_IMAGE, SITE_NAME, SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  ...jsonMetadata,
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: SITE_NAME,
    images: [OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    images: [OG_IMAGE.url],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <a className="skip-link" href="#main">Skip to content</a>
        <AnalyticsConsent />
        <div className="site-shell">
          <SiteHeader />
          <main id="main" className="site-main">{children}</main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
