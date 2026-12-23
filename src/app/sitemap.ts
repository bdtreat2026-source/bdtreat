import type { MetadataRoute } from 'next'
import { db } from '@/lib/db'
import { cached } from '@/lib/cache'
import { tag } from '@/lib/cache-tags'
import { getSiteUrl } from '@/lib/site-url'

export const dynamic = 'force-dynamic'

type CachedSitemapEntry = {
  path: string
  lastModified: string
  changeFrequency: NonNullable<MetadataRoute.Sitemap[number]['changeFrequency']>
  priority: number
}

const STATIC_ROUTES: Omit<CachedSitemapEntry, 'lastModified'>[] = [
  { path: '/', changeFrequency: 'daily', priority: 1.0 },
  { path: '/catalogue', changeFrequency: 'daily', priority: 0.9 },
  { path: '/saleitems', changeFrequency: 'daily', priority: 0.8 },
  { path: '/testimonials', changeFrequency: 'weekly', priority: 0.6 },
  { path: '/contact-us', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/track-order', changeFrequency: 'monthly', priority: 0.5 },
]

function encodePathSegments(segments: string[]): string {
  return '/' + segments.map((segment) => encodeURIComponent(segment)).join('/')
}

async function loadSitemapEntries(): Promise<CachedSitemapEntry[]> {
  const nowIso = new Date().toISOString()
  const entries: CachedSitemapEntry[] = []
  const seenPaths = new Set<string>()

  const addEntry = (entry: CachedSitemapEntry) => {
    if (seenPaths.has(entry.path)) return
    seenPaths.add(entry.path)
    entries.push(entry)
  }

  for (const route of STATIC_ROUTES) {
    addEntry({ ...route, lastModified: nowIso })
  }

  const [categories, products, cmsPages] = await Promise.all([
    db.category.findMany({
      where: { isActive: true },
      select: { id: true, slug: true, parentId: true },
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    }),
    db.product.findMany({
      where: { isActive: true, NOT: { sku: { startsWith: 'ADD-' } } },
      select: { slug: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    }),
    db.cmsPage.findMany({
      where: { locale: 'en' },
      select: { slug: true },
      orderBy: { slug: 'asc' },
    }),
  ])

  // Build full nested category URL paths (e.g. /flowers/roses)
  const categoryById = new Map(categories.map((c) => [c.id, c]))
  for (const category of categories) {
    const segments: string[] = []
    const visited = new Set<number>()
    let current: (typeof categories)[number] | undefined = category
    let validChain = true

    while (current) {
      if (visited.has(current.id)) {
        validChain = false
        break
      }
      visited.add(current.id)
      segments.unshift(current.slug)
      if (current.parentId == null) break
      current = categoryById.get(current.parentId)
      if (!current) {
        // Parent is inactive or missing; skip orphaned child path
        validChain = false
        break
      }
    }

    if (!validChain || segments.length === 0) continue

    addEntry({
      path: encodePathSegments(segments),
      lastModified: nowIso,
      changeFrequency: 'daily',
      priority: segments.length === 1 ? 0.85 : 0.8,
    })
  }

  for (const product of products) {
    if (!product.slug) continue
    addEntry({
      path: `/product/${encodeURIComponent(product.slug)}`,
      lastModified: product.createdAt.toISOString(),
      changeFrequency: 'weekly',
      priority: 0.8,
    })
  }

  for (const page of cmsPages) {
    if (!page.slug) continue
    addEntry({
      path: `/${encodeURIComponent(page.slug)}`,
      lastModified: nowIso,
      changeFrequency: 'monthly',
      priority: 0.6,
    })
  }

  return entries
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl()
  let entries: CachedSitemapEntry[]
  try {
    entries = await cached(
      'seo:sitemap:v1',
      [tag.products(), tag.category(), tag.categoryPage()],
      10 * 60_000,
      loadSitemapEntries,
    )
  } catch (err) {
    console.error('[sitemap] Failed to load dynamic DB entries; serving static routes only:', err)
    const nowIso = new Date().toISOString()
    entries = STATIC_ROUTES.map((route) => ({ ...route, lastModified: nowIso }))
  }

  return entries.map((entry) => ({
    url: entry.path === '/' ? siteUrl : `${siteUrl}${entry.path}`,
    lastModified: entry.lastModified,
    changeFrequency: entry.changeFrequency,
    priority: entry.priority,
  }))
}
