import type { MetadataRoute } from 'next'
import { GUIDES } from '@/lib/guides'
import { SITE_URL } from '@/lib/site'

export const dynamic = 'force-static'

const publicPages = [
  '',
  '/about',
  '/contact',
  '/cookies',
  '/disclaimer',
  '/privacy',
  '/terms',
  '/refunds',
  '/video-calculator',
  '/thumbnail-maker',
  '/video-compressor',
  '/guides',
  ...GUIDES.map((guide) => guide.path),
  '/open-source-notices',
  '/ffmpeg-source',
]

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPages.map((page) => ({
    url: `${SITE_URL}${page}`,
    changeFrequency: page === '' ? 'weekly' : 'yearly',
    priority: page === '' ? 1 : 0.5,
  }))
}
