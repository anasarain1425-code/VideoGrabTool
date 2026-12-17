# Original production dependency advisories

Baseline: saved `package.json` and `pnpm-lock.yaml` before remediation; `pnpm audit --prod` reported 41 advisories. All package/version/severity/title data below is from that captured registry audit. The final audit after remediation reports zero production advisories.

| Advisory | Package | Installed | Severity | Vulnerability | Patched version |
|---|---|---:|---|---|---|
| GHSA-qx2v-qp2m-jg93 | `postcss` | 8.4.31 | moderate | PostCSS has XSS via Unescaped </style> in its CSS Stringify Output | >=8.5.10 |
| GHSA-4x5r-pxfx-6jf8 | `@babel/core` | 7.29.0 | low | @babel/core: Arbitrary File Read via sourceMappingURL Comment | >=7.29.6 |
| GHSA-f88m-g3jw-g9cj | `sharp` | 0.34.5 | high | sharp inherited vulnerabilities in libvips: CVE-2026-33327, CVE-2026-33328, CVE-2026-35590, CVE-2026-35591 | >=0.35.0 |
| GHSA-6gpp-xcg3-4w24 | `next` | 16.2.6 | high | Next.js: Middleware / Proxy bypass in App Router applications using Turbopack and single locale | >=16.2.11 |
| GHSA-m99w-x7hq-7vfj | `next` | 16.2.6 | high | Next.js: Denial of Service in App Router using Server Actions | >=16.2.11 |
| GHSA-89xv-2m56-2m9x | `next` | 16.2.6 | high | Next.js: Server-Side Request Forgery in Server Actions on custom servers | >=16.2.11 |
| GHSA-68g3-v927-f742 | `next` | 16.2.6 | moderate | Next.js: Cache confusion of response bodies for requests with bodies | >=16.2.11 |
| GHSA-4633-3j49-mh5q | `next` | 16.2.6 | moderate | Next.js: Cache confusion of response bodies for requests with bodies containing invalid UTF-8 byte sequences | >=16.2.11 |
| GHSA-4c39-4ccg-62r3 | `next` | 16.2.6 | moderate | Next.js: Unbounded Server Action payload in Edge runtime | >=16.2.11 |
| GHSA-p9j2-gv94-2wf4 | `next` | 16.2.6 | high | Next.js: Server-Side Request Forgery in rewrites via attacker-controlled destination hostname | >=16.2.11 |
| GHSA-q8wf-6r8g-63ch | `next` | 16.2.6 | moderate | Next.js: Denial of Service in the Image Optimization API using SVGs | >=16.2.11 |
| GHSA-955p-x3mx-jcvp | `next` | 16.2.6 | moderate | Next.js: Unauthenticated disclosure of internal Server Function endpoints | >=16.2.11 |
| GHSA-6g55-p6wh-862q | `postcss` | 8.4.31 | high | PostCSS: Arbitrary file read and information disclosure via attacker-controlled sourceMappingURL in CSS comments | >=8.5.12 |
| GHSA-fxqj-rqcc-2cmp | `postcss` | 8.4.31 | moderate | PostCSS: incomplete fix of GHSA-6g55-p6wh-862q — attacker-controlled sourceMappingURL reads arbitrary .map files when `from` is unset | >=8.5.23 |
| GHSA-28wg-ghj8-5hjv | `nanoid` | 3.3.11 | high | nanoid: non-secure generators can loop indefinitely with negative size | >=3.3.16 |
| GHSA-2v37-7h3g-55p8 | `nanoid` | 3.3.11 | high | nanoid: custom generators can loop indefinitely when size is zero | >=3.3.18 |
| GHSA-r28c-9q8g-f849 | `postcss` | 8.4.31 | high | PostCSS: Path Traversal in Previous Source Map Auto-Loading (sourceMappingURL) leads to Arbitrary .map File Disclosure | >=8.5.18 |
| GHSA-c83g-rgw3-j3cx | `browserslist` | 4.28.1 | high | Browserslist: Unbounded memory growth (no cache eviction) via distinct query results, leading to eventual OOM | >=4.28.7 |
| GHSA-73wf-gq98-2v4g | `browserslist` | 4.28.1 | high | Browserslist: Uncaught crash / prototype write via untrusted browserslist-stats.json custom stats (normalizeStats) | >=4.28.7 |
| GHSA-xwg4-73v4-xw9w | `nanoid` | 3.3.11 | high | nanoid: Integer Overflow or Wraparound | >=3.3.12 |
| GHSA-p293-qw3h-jr36 | `next` | 16.2.6 | critical | Next.js: Unauthenticated Remote Code Execution on windows-hosted servers | >=16.3.3 |
| GHSA-w5vr-8v7q-w6rv | `baseline-browser-mapping` | 2.10.0 | moderate | baseline-browser-mapping process termination on invalid input causes denial of service | >=2.11.0 |
| GHSA-rgj7-g3m4-5g8c | `sharp` | 0.34.5 | high | sharp: Vulnerabilities in libheif: GHSA-g89c-p67h-r497 and GHSA-2jg2-4ch7-h545 | >=0.35.4 |
| GHSA-2xp9-vwfh-vxw4 | `next` | 16.2.6 | critical | Next.js: Unauthenticated Remote Code Execution in Image Optimization API when AVIF files are used | >=16.3.3 |
| GHSA-vcvr-r3jv-pc5j | `next` | 16.2.6 | critical | Next.js: Remote Code Execution in next/og ImageResponse | >=16.3.6 |
| GHSA-68fv-2mgg-jv7q | `source-map-js` | 1.2.1 | high | source-map-js allows event-loop denial of service through indexed source-map section offsets | >=1.2.2 |
| GHSA-wq5f-xc86-pv6w | `sharp` | 0.34.5 | high | sharp : Vulnerability in librsvg dependency CVE-2026-96889 | >=0.35.5 |
| GHSA-4jqv-mc3x-m676 | `next` | 16.2.6 | moderate | Next.js has cache poisoning of SSG and ISR pages in self-hosted applications | >=16.3.8 |
| GHSA-39w2-rjm5-chcv | `next` | 16.2.6 | low | Next.js has information disclosure in development server's Model Context Protocol endpoint | >=16.3.8 |
| GHSA-f87g-xv8r-7p7x | `next` | 16.2.6 | moderate | Next.js has information disclosure in App Router metadata image routes via dynamicParams bypass | >=16.3.8 |
| GHSA-mcj8-r9mp-w47p | `next` | 16.2.6 | moderate | Next.js has cache poisoning in SSG/ISR rendering that leads to cross-user content substitution and persistent denial of service | >=16.3.8 |
| GHSA-cjq9-62q9-8jv4 | `next` | 16.2.6 | high | Next.js has Server-Side Request Forgery in Image Optimization | >=16.3.8 |
| GHSA-2464-fhr4-w9xw | `next` | 16.2.6 | critical | Next.js: Unauthenticated Remote Code Execution in Image Optimization API when SVG files are used | >=16.4.1 |
| GHSA-p3m5-59mp-jv5r | `next` | 16.2.6 | high | Next.js: Denial of Service in App Router using Server Actions | >=16.4.1 |
| GHSA-673q-mjm6-r5xr | `next` | 16.2.6 | critical | Next.js: Unauthenticated Remote Code Execution in `use cache` functions returning typed arrays | >=16.4.1 |
| GHSA-mrhx-c7xc-m3w5 | `zod` | 3.25.76 | high | Zod can exhaust memory while validating oversized constrained collections | >=4.6.6 |
| GHSA-vc7v-qv4w-wrv8 | `next` | 16.2.6 | moderate | Next.js: Cache leak across root param values in nested 'use cache' functions via delayed inner stream metadata | >=16.4.5 |
| GHSA-7qx7-33qx-rqx2 | `next` | 16.2.6 | moderate | Next.js: SVG rejection bypass in the image optimization | >=16.4.5 |
| GHSA-f3mh-rxg3-f5g2 | `next` | 16.2.6 | moderate | Next.js: HttpOnly cookie exposure through internal response header on Next.js Edge runtime routes | >=16.4.5 |
| GHSA-pc58-hwjq-p385 | `next` | 16.2.6 | moderate | Next.js: Cross-client response injection and disclosure in self-hosted Next.js applications forwarding fetched responses | >=16.4.5 |
| GHSA-rhh4-g77r-r9qj | `next` | 16.2.6 | moderate | Next.js: Cross-user cache disclosure and poisoning in Next.js use cache with binary arguments | >=16.4.5 |

The Next.js 16.2.6 findings (including all five criticals) were resolved by upgrading to Next.js 16.5.1. PostCSS was upgraded to 8.5.34. Nano ID, Sharp, Zod, Browserslist, Baseline Browser Mapping, Babel core and source-map-js advisories were resolved by updates to compatible dependencies, removal of the unused direct Zod declaration, and narrow pnpm overrides where needed. Final verification: `pnpm audit --prod` returned exit code 0 and all severity counts were zero.

## Addendum (2026-12-17)

A later `pnpm audit --prod` run reported one moderate advisory: GHSA-rfgr-cjwv-66j6 (node-semver regular expression denial of service in range parsing) on `semver` 6.3.1, reached through `next > styled-jsx > @babel/core > semver`. The vulnerable range is `>=6.0.0 <6.3.2`. A narrow pnpm override, `"semver@<6.3.2": "6.3.2"`, updates only that vulnerable range and leaves the existing `semver@7.8.6` resolution unchanged. After reinstalling, `pnpm audit --prod` reports no known vulnerabilities.
