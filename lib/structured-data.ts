import { SITE_NAME, SITE_URL, absoluteUrl } from './site'

export type ToolPageStructuredDataInput = {
  /** Page title, used for both the application and the final breadcrumb name. */
  name: string
  /** Route beginning with a slash. */
  path: string
  description: string
  /** Features the page actually offers. */
  featureList: string[]
  browserRequirements: string
}

/**
 * Builds the SoftwareApplication + BreadcrumbList JSON-LD for a tool page.
 *
 * The site takes no payments and each tool is usable without an account, so a
 * zero-price offer and `isAccessibleForFree` describe the real product. No
 * ratings, reviews, download counts, or other unverified claims are included.
 */
export function toolPageStructuredData({
  name,
  path,
  description,
  featureList,
  browserRequirements,
}: ToolPageStructuredDataInput) {
  const url = absoluteUrl(path)

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name,
        url,
        description,
        applicationCategory: 'MultimediaApplication',
        operatingSystem: 'Any modern web browser',
        browserRequirements,
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        featureList,
        isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: SITE_URL },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name, item: url },
        ],
      },
    ],
  }
}

export type GuideStructuredDataInput = {
  /** On-page guide heading, used for the article headline and final breadcrumb name. */
  name: string
  /** Route beginning with a slash. */
  path: string
  description: string
}

/**
 * Builds the Article + BreadcrumbList JSON-LD for an individual guide.
 *
 * Guides have no named author or publication date recorded in this repository,
 * so those fields are omitted rather than invented.
 */
export function guideStructuredData({ name, path, description }: GuideStructuredDataInput) {
  const url = absoluteUrl(path)

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: name,
        description,
        url,
        mainEntityOfPage: url,
        inLanguage: 'en',
        isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: SITE_URL },
        publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Guides', item: absoluteUrl('/guides') },
          { '@type': 'ListItem', position: 3, name, item: url },
        ],
      },
    ],
  }
}

export type GuidesIndexStructuredDataInput = {
  description: string
  guides: { name: string; path: string }[]
}

/** Builds the CollectionPage + ItemList + BreadcrumbList JSON-LD for the guides hub. */
export function guidesIndexStructuredData({ description, guides }: GuidesIndexStructuredDataInput) {
  const url = absoluteUrl('/guides')

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'Video Guides',
        description,
        url,
        inLanguage: 'en',
        isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: SITE_URL },
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: guides.map((guide, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: guide.name,
            url: absoluteUrl(guide.path),
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Guides', item: url },
        ],
      },
    ],
  }
}
