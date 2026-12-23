// Canonical public origin for metadataBase, canonical links, robots.txt, and sitemap.xml.
// Pinned to the production root domain so preview/default Vercel URLs (e.g. *.vercel.app)
// or localhost in NEXT_PUBLIC_SITE_URL can never override canonical tags or sitemap entries.

const CANONICAL_SITE_URL = 'https://bdtreat.com'

export function getSiteUrl(): string {
  return CANONICAL_SITE_URL
}
