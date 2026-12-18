import Link from 'next/link';
import type { ReactNode } from 'react';
import { JsonLd } from '@/components/json-ld';
import { GUIDES, type Guide } from '@/lib/guides';
import { guideStructuredData } from '@/lib/structured-data';

type GuideShellProps = {
  guide: Guide;
  children: ReactNode;
  /** Optional line for guides whose facts were checked against outside documentation. */
  checkedLabel?: string;
};

/** Shared article frame for individual guides: breadcrumb, header, related links, JSON-LD. */
export function GuideShell({ guide, children, checkedLabel }: GuideShellProps) {
  const related = GUIDES.filter((item) => item.path !== guide.path);

  return (
    <article className="page-content guide-page">
      <JsonLd
        data={guideStructuredData({
          name: guide.heading,
          path: guide.path,
          description: guide.description,
        })}
      />
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/guides">Guides</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{guide.navLabel}</span>
      </nav>
      <header className="guide-intro">
        <p className="eyebrow">Guide · {guide.topic}</p>
        <h1>{guide.heading}</h1>
        <p className="lead-copy">{guide.description}</p>
        {checkedLabel && <p className="guide-meta">{checkedLabel}</p>}
      </header>

      {children}

      <aside className="guide-related" aria-labelledby="related-guides-heading">
        <h2 id="related-guides-heading">Related guides</h2>
        <div className="guide-links">
          {related.map((item) => (
            <Link className="guide-link" href={item.path} key={item.path}>
              <strong>{item.navLabel}</strong>
              <span>{item.description}</span>
            </Link>
          ))}
        </div>
      </aside>
    </article>
  );
}

type GuideTocProps = {
  items: { href: string; label: string }[];
};

/** Compact in-page table of contents for longer guides. */
export function GuideToc({ items }: GuideTocProps) {
  return (
    <nav className="guide-toc" aria-label="In this guide">
      <h2>In this guide</h2>
      <ol>
        {items.map((item) => (
          <li key={item.href}>
            <a href={item.href}>{item.label}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
