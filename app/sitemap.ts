import type { MetadataRoute } from 'next'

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
  '/open-source-notices',
  '/ffmpeg-source',
]

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL ?? 'https://videograbtool.com').replace(/\/$/, '')

  return publicPages.map((page) => ({
    url: `${baseUrl}${page}`,
    changeFrequency: page === '' ? 'weekly' : 'yearly',
    priority: page === '' ? 1 : 0.5,
  }))
}
