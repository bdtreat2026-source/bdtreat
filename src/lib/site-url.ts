// Canonical public origin for metadataBase, canonical links, robots.txt, and sitemap.xml.
// Uses NEXT_PUBLIC_SITE_URL when configured to a real public host; otherwise defaults
// to https://bdtreat.com so production SEO tags never emit localhost URLs.

const DEFAULT_SITE_URL = 'https://bdtreat.com'

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (raw && !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(raw)) {
    return raw.replace(/\/+$/, '')
  }
  return DEFAULT_SITE_URL
}
