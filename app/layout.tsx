
import type { Metadata } from 'next';
import Script from 'next/script';
import './globals.css';
import jsonMetadata from '../metadata.json';
import { SiteFooter, SiteHeader } from '@/components/site-chrome';

export const metadata: Metadata = {
  ...jsonMetadata,
  metadataBase: new URL(jsonMetadata.metadataBase),
  alternates: { canonical: '/' },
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
        <div className="site-shell">
          <SiteHeader />
          <main id="main" className="site-main">{children}</main>
          <SiteFooter />
        </div>

        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-WM0P1N2480"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){window.dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-WM0P1N2480');
          `}
        </Script>
      </body>
    </html>
  );
}
