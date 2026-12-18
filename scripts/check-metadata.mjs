#!/usr/bin/env node
/**
 * Validates the metadata invariants of the static export in out/.
 * Run after `npm run build`: node scripts/check-metadata.mjs
 */
import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const outDir = path.join(root, 'out')
const site = JSON.parse(fs.readFileSync(path.join(root, 'metadata.json'), 'utf8'))
const SITE_URL = site.metadataBase.replace(/\/+$/, '')

const OG_IMAGE_URL = `${SITE_URL}/opengraph-image.png`

/** @type {{ file: string, route: string, title: string, description: string }[]} */
const pages = [
  {
    file: 'index.html',
    route: '/',
    title: 'Free Online Video Tools | VideoGrabTool',
    description: 'Free browser-based video utilities: estimate bitrate and file size, make thumbnails, or compress video locally. VideoGrabTool is not a video downloader.',
  },
  {
    file: 'about.html',
    route: '/about',
    title: 'About | VideoGrabTool',
    description: 'Learn how VideoGrabTool provides browser-based video utilities: a calculator, thumbnail maker, and local compressor. Not a video downloader.',
  },
  {
    file: 'contact.html',
    route: '/contact',
    title: 'Contact | VideoGrabTool',
    description: 'Contact VideoGrabTool with feedback, accessibility concerns, or technical issues.',
  },
  {
    file: 'cookies.html',
    route: '/cookies',
    title: 'Cookie Policy | VideoGrabTool',
    description: 'Information about cookies and browser storage used by VideoGrabTool.',
  },
  {
    file: 'disclaimer.html',
    route: '/disclaimer',
    title: 'Disclaimer | VideoGrabTool',
    description: 'Limitations and appropriate use of VideoGrabTool browser utilities.',
  },
  {
    file: 'privacy.html',
    route: '/privacy',
    title: 'Privacy Policy | VideoGrabTool',
    description: 'How VideoGrabTool handles local video files, website requests, analytics, and privacy choices.',
  },
  {
    file: 'refunds.html',
    route: '/refunds',
    title: 'Payments and Refunds | VideoGrabTool',
    description: 'VideoGrabTool currently offers free browser tools and does not take payments.',
  },
  {
    file: 'terms.html',
    route: '/terms',
    title: 'Terms of Use | VideoGrabTool',
    description: 'Terms for using the free VideoGrabTool browser utilities.',
  },
  {
    file: 'video-calculator.html',
    route: '/video-calculator',
    title: 'Video Size & Bitrate Calculator | VideoGrabTool',
    description: 'Calculate a video\u2019s average bitrate or estimate its file size from a target bitrate. Optional video metadata is read locally in your browser.',
  },
  {
    file: 'thumbnail-maker.html',
    route: '/thumbnail-maker',
    title: 'Video Thumbnail Maker & Resizer | VideoGrabTool',
    description: 'Capture a frame from a local video, crop or fit it to common thumbnail dimensions, and download a JPEG or PNG. Processing stays in your browser.',
  },
  {
    file: 'video-compressor.html',
    route: '/video-compressor',
    title: 'Free Video Compressor | VideoGrabTool',
    description: 'Compress a video locally in your browser with FFmpeg WebAssembly. Choose a quality preset, view progress, and download the result without uploading your video.',
  },
  {
    file: 'guides.html',
    route: '/guides',
    title: 'Video Guides | VideoGrabTool',
    description: 'Practical guides to video bitrate, file size, thumbnail dimensions, browser compression, and how the VideoGrabTool utilities are tested.',
  },
  {
    file: 'guides/video-bitrate-and-file-size.html',
    route: '/guides/video-bitrate-and-file-size',
    title: 'Video Bitrate and File Size Guide | VideoGrabTool',
    description: 'Learn how video bitrate, duration, and file size relate, with formulas, worked examples, and the difference between MB and MiB.',
  },
  {
    file: 'guides/video-thumbnail-sizes.html',
    route: '/guides/video-thumbnail-sizes',
    title: 'Video Thumbnail Sizes and Aspect Ratios | VideoGrabTool',
    description: 'Choose thumbnail dimensions and aspect ratios with confidence. Includes JPEG vs PNG guidance and verified specs from YouTube, LinkedIn, and Vimeo.',
  },
  {
    file: 'guides/compress-video-for-web.html',
    route: '/guides/compress-video-for-web',
    title: 'How to Compress Video for the Web | VideoGrabTool',
    description: 'Understand browser-based video compression, codecs, quality presets, and limits, and learn how to prepare a clip for web playback locally.',
  },
  {
    file: 'guides/how-we-test-video-tools.html',
    route: '/guides/how-we-test-video-tools',
    title: 'How We Test Our Video Tools | VideoGrabTool',
    description: 'A plain-language look at how VideoGrabTool processes files locally and what its automated browser, metadata, and build checks actually verify.',
  },
  {
    file: 'open-source-notices.html',
    route: '/open-source-notices',
    title: 'Open-Source Notices | VideoGrabTool',
    description: 'Third-party software notices and license information for VideoGrabTool.',
  },
  {
    file: 'ffmpeg-source.html',
    route: '/ffmpeg-source',
    title: 'FFmpeg WebAssembly Source Information | VideoGrabTool',
    description: 'Version, integrity and upstream source-provenance information for the FFmpeg WebAssembly engine used by VideoGrabTool.',
  },
]

let failures = 0

function check(label, actual, expected) {
  if (actual === expected) return
  failures++
  console.error(`FAIL ${label}\n  expected: ${JSON.stringify(expected)}\n  actual:   ${JSON.stringify(actual)}`)
}

function decode(value) {
  return String(value ?? '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
}

function tag(html, pattern) {
  const match = html.match(pattern)
  return match ? decode(match[1]).trim() : null
}

function canonicalFor(route) {
  return route === '/' ? SITE_URL : `${SITE_URL}${route}`
}

if (!fs.existsSync(outDir)) {
  console.error('out/ not found. Run `npm run build` first.')
  process.exit(1)
}

const titles = new Map()

for (const page of pages) {
  const file = path.join(outDir, page.file)
  if (!fs.existsSync(file)) {
    failures++
    console.error(`FAIL missing output file: out/${page.file}`)
    continue
  }

  const html = fs.readFileSync(file, 'utf8')
  const canonical = canonicalFor(page.route)
  const title = tag(html, /<title>(.*?)<\/title>/)
  const description = tag(html, /<meta name="description" content="(.*?)"/)
  const ogUrl = tag(html, /property="og:url" content="(.*?)"/)
  const ogTitle = tag(html, /property="og:title" content="(.*?)"/)
  const ogDescription = tag(html, /property="og:description" content="(.*?)"/)
  const ogImage = tag(html, /property="og:image" content="(.*?)"/)
  const ogImageWidth = tag(html, /property="og:image:width" content="(.*?)"/)
  const ogImageHeight = tag(html, /property="og:image:height" content="(.*?)"/)
  const ogImageAlt = tag(html, /property="og:image:alt" content="(.*?)"/)
  const twitterCard = tag(html, /name="twitter:card" content="(.*?)"/)
  const twitterTitle = tag(html, /name="twitter:title" content="(.*?)"/)
  const twitterDescription = tag(html, /name="twitter:description" content="(.*?)"/)
  const twitterImage = tag(html, /name="twitter:image" content="(.*?)"/)

  check(`out/${page.file} title`, title, page.title)
  check(`out/${page.file} description`, description, page.description)
  check(`out/${page.file} canonical`, tag(html, /<link rel="canonical" href="(.*?)"/), canonical)
  check(`out/${page.file} og:url`, ogUrl, canonical)
  check(`out/${page.file} og:title`, ogTitle, page.title)
  check(`out/${page.file} og:description`, ogDescription, page.description)
  check(`out/${page.file} og:image`, ogImage, OG_IMAGE_URL)
  check(`out/${page.file} og:image:width`, ogImageWidth, '1200')
  check(`out/${page.file} og:image:height`, ogImageHeight, '630')
  check(`out/${page.file} og:image:alt`, ogImageAlt, 'VideoGrabTool \u2014 free online video calculator, thumbnail maker, and browser video compressor')
  check(`out/${page.file} twitter:card`, twitterCard, 'summary_large_image')
  check(`out/${page.file} twitter:title`, twitterTitle, page.title)
  check(`out/${page.file} twitter:description`, twitterDescription, page.description)
  check(`out/${page.file} twitter:image`, twitterImage, OG_IMAGE_URL)

  if (titles.has(title)) {
    failures++
    console.error(`FAIL duplicate title "${title}" in out/${page.file} and out/${titles.get(title)}`)
  } else {
    titles.set(title, page.file)
  }

  if (html.includes('https://videograbtool.com"') && page.route !== '/') {
    // Catch accidental homepage og:url inheritance on non-home routes.
    check(`out/${page.file} inherited homepage og:url`, ogUrl, canonical)
  }
}

// 404 output must stay out of the index and must not claim the homepage canonical.
for (const notFoundFile of ['404.html', '_not-found.html']) {
  const file = path.join(outDir, notFoundFile)
  if (!fs.existsSync(file)) continue
  const html = fs.readFileSync(file, 'utf8')
  const robotsMetas = [...html.matchAll(/<meta name="robots" content="(.*?)"/g)].map((match) => decode(match[1]).trim())
  check(`out/${notFoundFile} robots meta count`, robotsMetas.length, 1)
  const robots = robotsMetas[0] ?? null
  if (!robots || !robots.includes('noindex')) {
    failures++
    console.error(`FAIL out/${notFoundFile} robots must contain noindex (actual: ${JSON.stringify(robots)})`)
  }
  if (robots && robots.includes('nofollow')) {
    failures++
    console.error(`FAIL out/${notFoundFile} robots must not contain nofollow`)
  }
  check(`out/${notFoundFile} canonical`, tag(html, /<link rel="canonical" href="(.*?)"/), null)
}

// Structured data on the three tool pages must parse and stay truthful.
const toolStructuredData = [
  {
    file: 'video-calculator.html',
    route: '/video-calculator',
    name: 'Video Size & Bitrate Calculator',
    description: 'Calculate a video\u2019s average bitrate or estimate its file size from a target bitrate. Optional video metadata is read locally in your browser.',
  },
  {
    file: 'thumbnail-maker.html',
    route: '/thumbnail-maker',
    name: 'Video Thumbnail Maker & Resizer',
    description: 'Capture a frame from a local video, crop or fit it to common thumbnail dimensions, and download a JPEG or PNG. Processing stays in your browser.',
  },
  {
    file: 'video-compressor.html',
    route: '/video-compressor',
    name: 'Free Video Compressor',
    description: 'Compress a video locally in your browser with FFmpeg WebAssembly. Choose a quality preset, view progress, and download the result without uploading your video.',
  },
]

function jsonLdBlocks(html) {
  return [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map((match) => match[1])
}

for (const page of toolStructuredData) {
  const file = path.join(outDir, page.file)
  if (!fs.existsSync(file)) {
    failures++
    console.error(`FAIL missing output file: out/${page.file}`)
    continue
  }

  const html = fs.readFileSync(file, 'utf8')
  const blocks = jsonLdBlocks(html)
  check(`out/${page.file} JSON-LD block count`, blocks.length, 1)
  if (blocks.length !== 1) continue

  let data
  try {
    data = JSON.parse(blocks[0])
  } catch (error) {
    failures++
    console.error(`FAIL out/${page.file} JSON-LD is not valid JSON: ${error.message}`)
    continue
  }

  const canonical = canonicalFor(page.route)
  check(`out/${page.file} JSON-LD @context`, data['@context'], 'https://schema.org')
  const graph = Array.isArray(data['@graph']) ? data['@graph'] : []
  const application = graph.find((node) => node?.['@type'] === 'SoftwareApplication')
  const breadcrumb = graph.find((node) => node?.['@type'] === 'BreadcrumbList')

  if (!application) {
    failures++
    console.error(`FAIL out/${page.file} JSON-LD is missing SoftwareApplication`)
  } else {
    check(`out/${page.file} JSON-LD name`, application.name, page.name)
    check(`out/${page.file} JSON-LD url`, application.url, canonical)
    check(`out/${page.file} JSON-LD description`, application.description, page.description)
    check(`out/${page.file} JSON-LD applicationCategory`, application.applicationCategory, 'MultimediaApplication')
    check(`out/${page.file} JSON-LD isAccessibleForFree`, application.isAccessibleForFree, true)
    check(`out/${page.file} JSON-LD operatingSystem`, application.operatingSystem, 'Any modern web browser')
    check(`out/${page.file} JSON-LD browserRequirements`, typeof application.browserRequirements, 'string')
    check(`out/${page.file} JSON-LD isPartOf.url`, application.isPartOf?.url, SITE_URL)
    check(`out/${page.file} JSON-LD offers.price`, application.offers?.price, '0')
    check(`out/${page.file} JSON-LD offers.priceCurrency`, application.offers?.priceCurrency, 'USD')

    if (application.aggregateRating || application.review) {
      failures++
      console.error(`FAIL out/${page.file} JSON-LD must not invent ratings or reviews`)
    }
    if (!Array.isArray(application.featureList) || application.featureList.length === 0) {
      failures++
      console.error(`FAIL out/${page.file} JSON-LD featureList must be a non-empty array`)
    }
  }

  if (!breadcrumb) {
    failures++
    console.error(`FAIL out/${page.file} JSON-LD is missing BreadcrumbList`)
  } else {
    const items = Array.isArray(breadcrumb.itemListElement) ? breadcrumb.itemListElement : []
    check(`out/${page.file} breadcrumb item count`, items.length, 2)
    check(`out/${page.file} breadcrumb position 1`, items[0]?.position, 1)
    check(`out/${page.file} breadcrumb position 2`, items[1]?.position, 2)
    check(`out/${page.file} breadcrumb first item`, items[0]?.item, SITE_URL)
    check(`out/${page.file} breadcrumb last item`, items[1]?.item, canonical)
    check(`out/${page.file} breadcrumb last name`, items[1]?.name, page.name)
  }
}

// Structured data on the guides hub and individual guides must parse and stay truthful.
const guidesIndexData = {
  file: 'guides.html',
  route: '/guides',
  description: 'Practical guides to video bitrate, file size, thumbnail dimensions, browser compression, and how the VideoGrabTool utilities are tested.',
  items: [
    { name: 'Video bitrate and file size: how to estimate an export', url: '/guides/video-bitrate-and-file-size' },
    { name: 'Video thumbnail sizes, aspect ratios, and formats', url: '/guides/video-thumbnail-sizes' },
    { name: 'How to compress a video for the web in your browser', url: '/guides/compress-video-for-web' },
    { name: 'How we test our video tools and what we do not claim', url: '/guides/how-we-test-video-tools' },
  ],
}

const guideStructuredData = [
  {
    file: 'guides/video-bitrate-and-file-size.html',
    route: '/guides/video-bitrate-and-file-size',
    name: 'Video bitrate and file size: how to estimate an export',
    description: 'Learn how video bitrate, duration, and file size relate, with formulas, worked examples, and the difference between MB and MiB.',
  },
  {
    file: 'guides/video-thumbnail-sizes.html',
    route: '/guides/video-thumbnail-sizes',
    name: 'Video thumbnail sizes, aspect ratios, and formats',
    description: 'Choose thumbnail dimensions and aspect ratios with confidence. Includes JPEG vs PNG guidance and verified specs from YouTube, LinkedIn, and Vimeo.',
  },
  {
    file: 'guides/compress-video-for-web.html',
    route: '/guides/compress-video-for-web',
    name: 'How to compress a video for the web in your browser',
    description: 'Understand browser-based video compression, codecs, quality presets, and limits, and learn how to prepare a clip for web playback locally.',
  },
  {
    file: 'guides/how-we-test-video-tools.html',
    route: '/guides/how-we-test-video-tools',
    name: 'How we test our video tools and what we do not claim',
    description: 'A plain-language look at how VideoGrabTool processes files locally and what its automated browser, metadata, and build checks actually verify.',
  },
]

function parseJsonLd(file, html) {
  const blocks = jsonLdBlocks(html)
  check(`out/${file} JSON-LD block count`, blocks.length, 1)
  if (blocks.length !== 1) return null
  try {
    return JSON.parse(blocks[0])
  } catch (error) {
    failures++
    console.error(`FAIL out/${file} JSON-LD is not valid JSON: ${error.message}`)
    return null
  }
}

{
  const file = path.join(outDir, guidesIndexData.file)
  if (!fs.existsSync(file)) {
    failures++
    console.error(`FAIL missing output file: out/${guidesIndexData.file}`)
  } else {
    const html = fs.readFileSync(file, 'utf8')
    const data = parseJsonLd(guidesIndexData.file, html)
    if (data) {
      const canonical = canonicalFor(guidesIndexData.route)
      const graph = Array.isArray(data['@graph']) ? data['@graph'] : []
      const collection = graph.find((node) => node?.['@type'] === 'CollectionPage')
      const breadcrumb = graph.find((node) => node?.['@type'] === 'BreadcrumbList')
      check(`out/${guidesIndexData.file} JSON-LD @context`, data['@context'], 'https://schema.org')
      if (!collection) {
        failures++
        console.error(`FAIL out/${guidesIndexData.file} JSON-LD is missing CollectionPage`)
      } else {
        check(`out/${guidesIndexData.file} JSON-LD name`, collection.name, 'Video Guides')
        check(`out/${guidesIndexData.file} JSON-LD url`, collection.url, canonical)
        check(`out/${guidesIndexData.file} JSON-LD description`, collection.description, guidesIndexData.description)
        check(`out/${guidesIndexData.file} JSON-LD isPartOf.url`, collection.isPartOf?.url, SITE_URL)
        const list = collection.mainEntity
        check(`out/${guidesIndexData.file} JSON-LD mainEntity type`, list?.['@type'], 'ItemList')
        const items = Array.isArray(list?.itemListElement) ? list.itemListElement : []
        check(`out/${guidesIndexData.file} JSON-LD item count`, items.length, guidesIndexData.items.length)
        guidesIndexData.items.forEach((expected, index) => {
          check(`out/${guidesIndexData.file} JSON-LD item ${index + 1} position`, items[index]?.position, index + 1)
          check(`out/${guidesIndexData.file} JSON-LD item ${index + 1} name`, items[index]?.name, expected.name)
          check(`out/${guidesIndexData.file} JSON-LD item ${index + 1} url`, items[index]?.url, canonicalFor(expected.url))
        })
      }
      if (!breadcrumb) {
        failures++
        console.error(`FAIL out/${guidesIndexData.file} JSON-LD is missing BreadcrumbList`)
      } else {
        const items = Array.isArray(breadcrumb.itemListElement) ? breadcrumb.itemListElement : []
        check(`out/${guidesIndexData.file} breadcrumb item count`, items.length, 2)
        check(`out/${guidesIndexData.file} breadcrumb position 1`, items[0]?.position, 1)
        check(`out/${guidesIndexData.file} breadcrumb position 2`, items[1]?.position, 2)
        check(`out/${guidesIndexData.file} breadcrumb first item`, items[0]?.item, SITE_URL)
        check(`out/${guidesIndexData.file} breadcrumb last item`, items[1]?.item, canonical)
        check(`out/${guidesIndexData.file} breadcrumb last name`, items[1]?.name, 'Guides')
      }
    }
  }
}

for (const page of guideStructuredData) {
  const file = path.join(outDir, page.file)
  if (!fs.existsSync(file)) {
    failures++
    console.error(`FAIL missing output file: out/${page.file}`)
    continue
  }

  const html = fs.readFileSync(file, 'utf8')
  const data = parseJsonLd(page.file, html)
  if (!data) continue

  const canonical = canonicalFor(page.route)
  const graph = Array.isArray(data['@graph']) ? data['@graph'] : []
  const article = graph.find((node) => node?.['@type'] === 'Article')
  const breadcrumb = graph.find((node) => node?.['@type'] === 'BreadcrumbList')
  check(`out/${page.file} JSON-LD @context`, data['@context'], 'https://schema.org')

  if (!article) {
    failures++
    console.error(`FAIL out/${page.file} JSON-LD is missing Article`)
  } else {
    check(`out/${page.file} JSON-LD headline`, article.headline, page.name)
    check(`out/${page.file} JSON-LD description`, article.description, page.description)
    check(`out/${page.file} JSON-LD url`, article.url, canonical)
    check(`out/${page.file} JSON-LD mainEntityOfPage`, article.mainEntityOfPage, canonical)
    check(`out/${page.file} JSON-LD inLanguage`, article.inLanguage, 'en')
    check(`out/${page.file} JSON-LD isPartOf.url`, article.isPartOf?.url, SITE_URL)
    check(`out/${page.file} JSON-LD publisher.name`, article.publisher?.name, 'VideoGrabTool')
    check(`out/${page.file} JSON-LD publisher.url`, article.publisher?.url, SITE_URL)
    for (const field of ['author', 'datePublished', 'dateModified', 'aggregateRating', 'review']) {
      if (article[field] !== undefined) {
        failures++
        console.error(`FAIL out/${page.file} JSON-LD must not invent ${field}`)
      }
    }
  }

  if (!breadcrumb) {
    failures++
    console.error(`FAIL out/${page.file} JSON-LD is missing BreadcrumbList`)
  } else {
    const items = Array.isArray(breadcrumb.itemListElement) ? breadcrumb.itemListElement : []
    check(`out/${page.file} breadcrumb item count`, items.length, 3)
    check(`out/${page.file} breadcrumb position 1`, items[0]?.position, 1)
    check(`out/${page.file} breadcrumb position 2`, items[1]?.position, 2)
    check(`out/${page.file} breadcrumb position 3`, items[2]?.position, 3)
    check(`out/${page.file} breadcrumb first item`, items[0]?.item, SITE_URL)
    check(`out/${page.file} breadcrumb middle item`, items[1]?.item, canonicalFor('/guides'))
    check(`out/${page.file} breadcrumb middle name`, items[1]?.name, 'Guides')
    check(`out/${page.file} breadcrumb last item`, items[2]?.item, canonical)
    check(`out/${page.file} breadcrumb last name`, items[2]?.name, page.name)
  }
}

// Sitemap routes.
const sitemap = fs.readFileSync(path.join(outDir, 'sitemap.xml'), 'utf8')
const locs = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])
const expectedLocs = pages.map((page) => canonicalFor(page.route))
check('sitemapurl count', locs.length, expectedLocs.length)
for (const loc of expectedLocs) {
  if (!locs.includes(loc)) {
    failures++
    console.error(`FAIL sitemap missing ${loc}`)
  }
}
for (const loc of locs) {
  if (!expectedLocs.includes(loc)) {
    failures++
    console.error(`FAIL sitemap has unexpected ${loc}`)
  }
}

// robots.txt.
const robotsTxt = fs.readFileSync(path.join(outDir, 'robots.txt'), 'utf8')
if (!robotsTxt.includes(`Sitemap: ${SITE_URL}/sitemap.xml`)) {
  failures++
  console.error('FAIL robots.txt missing sitemap URL')
}
if (!/User-Agent: \*\s+Allow: \//i.test(robotsTxt) && !/User-Agent: \*[\s\S]*?Allow: \//i.test(robotsTxt)) {
  failures++
  console.error('FAIL robots.txt missing allow-all rule')
}

// Social image.
const imageFile = path.join(outDir, 'opengraph-image.png')
if (!fs.existsSync(imageFile)) {
  failures++
  console.error('FAIL missing out/opengraph-image.png')
} else {
  const image = fs.readFileSync(imageFile)
  const width = image.readUInt32BE(16)
  const height = image.readUInt32BE(20)
  check('opengraph-image width', width, 1200)
  check('opengraph-image height', height, 630)
  if (image.length > 300 * 1024) {
    failures++
    console.error(`FAIL opengraph-image is ${Math.round(image.length / 1024)} KB (target: under 300 KB)`)
  }
  console.log(`opengraph-image.png: ${width}x${height}, ${(image.length / 1024).toFixed(1)} KB`)
}

if (failures > 0) {
  console.error(`\n${failures} metadata check(s) failed.`)
  process.exit(1)
}

console.log(`\nAll metadata checks passed for ${pages.length} indexable routes.`)
