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
