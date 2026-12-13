import type { Metadata } from 'next'
import jsonMetadata from '@/metadata.json'

export const SITE_URL = jsonMetadata.metadataBase.replace(/\/+$/, '')
export const SITE_NAME = 'VideoGrabTool'
export const SITE_DESCRIPTION = jsonMetadata.description
export const SITE_KEYWORDS = jsonMetadata.keywords
export const DEFAULT_TITLE = jsonMetadata.title.default
export const TITLE_TEMPLATE = jsonMetadata.title.template

export type OgImage = {
  url: string
  width: number
  height: number
  alt: string
  type?: string
}

export const OG_IMAGE: OgImage = {
  url: `${SITE_URL}/opengraph-image.png`,
  width: 1200,
  height: 630,
  type: 'image/png',
  alt: 'VideoGrabTool — free online video calculator, thumbnail maker, and browser video compressor',
}

/** Builds an absolute site URL without duplicate or trailing slashes. */
export function absoluteUrl(path = '/'): string {
  if (!path || path === '/') return SITE_URL
  return `${SITE_URL}/${path.replace(/^\/+/, '').replace(/\/+$/, '')}`
}

/** Applies the site title template to a page title. */
export function formatTitle(title: string): string {
  return TITLE_TEMPLATE.replace('%s', title)
}

type PageMetadataInput = {
  /** Short page title; the root layout title template appends the brand. */
  title: string
  /** Page-specific description. Defaults to the site description. */
  description?: string
  /** Route path beginning with a slash. Use '/' for the homepage. */
  path?: string
  /** Social image. Defaults to the shared VideoGrabTool image. */
  image?: OgImage
  type?: 'website' | 'article'
  /**
   * Emit the branded title verbatim. Required for the homepage, whose metadata
   * lives in the same segment as the root layout title template.
   */
  absoluteTitle?: boolean
}

/**
 * Single source of truth for per-page metadata. Keeps the canonical URL,
 * Open Graph URL, and Twitter metadata aligned for every indexable route.
 */
export function pageMetadata({
  title,
  description = SITE_DESCRIPTION,
  path = '/',
  image = OG_IMAGE,
  type = 'website',
  absoluteTitle = false,
}: PageMetadataInput): Metadata {
  const canonical = absoluteUrl(path)
  const socialTitle = formatTitle(title)

  return {
    title: absoluteTitle ? { absolute: socialTitle } : title,
    description,
    alternates: { canonical },
    openGraph: {
      type,
      locale: 'en_US',
      url: canonical,
      siteName: SITE_NAME,
      title: socialTitle,
      description,
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description,
      images: [
        {
          url: image.url,
          width: image.width,
          height: image.height,
          type: image.type,
          alt: image.alt,
        },
      ],
    },
  }
}
