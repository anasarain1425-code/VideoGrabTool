export type Guide = {
  /** Route beginning with a slash. */
  path: string
  /** Short page title; the root layout template appends the brand. */
  metaTitle: string
  /** On-page heading and structured-data article headline. */
  heading: string
  /** Short label for breadcrumbs, navigation cards, and related links. */
  navLabel: string
  /** Page description and visible lead paragraph. */
  description: string
  /** Topic label shown next to the “Guide” eyebrow. */
  topic: string
}

export function getGuide(path: string): Guide {
  const guide = GUIDES.find((item) => item.path === path)
  if (!guide) throw new Error(`Unknown guide path: ${path}`)
  return guide
}

export const GUIDES: Guide[] = [
  {
    path: '/guides/video-bitrate-and-file-size',
    metaTitle: 'Video Bitrate and File Size Guide',
    heading: 'Video bitrate and file size: how to estimate an export',
    navLabel: 'Bitrate and file size',
    description:
      'Learn how video bitrate, duration, and file size relate, with formulas, worked examples, and the difference between MB and MiB.',
    topic: 'Planning exports',
  },
  {
    path: '/guides/video-thumbnail-sizes',
    metaTitle: 'Video Thumbnail Sizes and Aspect Ratios',
    heading: 'Video thumbnail sizes, aspect ratios, and formats',
    navLabel: 'Thumbnail sizes',
    description:
      'Choose thumbnail dimensions and aspect ratios with confidence. Includes JPEG vs PNG guidance and verified specs from YouTube, LinkedIn, and Vimeo.',
    topic: 'Thumbnails',
  },
  {
    path: '/guides/compress-video-for-web',
    metaTitle: 'How to Compress Video for the Web',
    heading: 'How to compress a video for the web in your browser',
    navLabel: 'Compress video for the web',
    description:
      'Understand browser-based video compression, codecs, quality presets, and limits, and learn how to prepare a clip for web playback locally.',
    topic: 'Compression',
  },
  {
    path: '/guides/how-we-test-video-tools',
    metaTitle: 'How We Test Our Video Tools',
    heading: 'How we test our video tools and what we do not claim',
    navLabel: 'How we test the tools',
    description:
      'A plain-language look at how VideoGrabTool processes files locally and what its automated browser, metadata, and build checks actually verify.',
    topic: 'Testing and limits',
  },
]
