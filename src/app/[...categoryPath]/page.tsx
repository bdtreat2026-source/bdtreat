import { notFound } from 'next/navigation'
import { db } from '@/lib/db'
import { StorefrontShell, resolveCategoryPath } from '@/components/layout/StorefrontShell'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { CategoryProductsClient } from '@/components/product/CategoryProductsClient'
import { getCategoryProducts } from '@/lib/category-products'
import type { Metadata } from 'next'

// ISR category page — HTML cached at edge, regenerated every 10 min or when
// `bustCategory`/`bustProduct` fires (which calls revalidateTag).
export const revalidate = 600 // 10 min — matches CATEGORY_PAGE TTL

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoryPath: string[] }>
}): Promise<Metadata> {
  const { categoryPath } = await params
  const fallbackPath = '/' + categoryPath.map((s) => encodeURIComponent(s)).join('/')

  try {
    const resolved = await resolveCategoryPath(categoryPath, 'en').catch(() => null)
    if (resolved && resolved.length > 0) {
      const leaf = resolved[resolved.length - 1]
      const canonicalPath = '/' + resolved.map((c) => encodeURIComponent(c.slug)).join('/')
      const titleText = leaf.seoTitle || leaf.name
      const description =
        leaf.seoDescription ||
        leaf.description ||
        `Order ${leaf.name} online for gift delivery in Bangladesh from BDTreat.com.`

      return {
        title: titleText.includes('BDTreat') ? { absolute: titleText } : titleText,
        description,
        alternates: { canonical: canonicalPath },
        openGraph: {
          title: titleText.includes('BDTreat') ? titleText : `${titleText} — BDTreat.com`,
          description,
          url: canonicalPath,
        },
      }
    }

    if (categoryPath.length === 1) {
      const slug = categoryPath[0]
      const cms = await db.cmsPage
        .findUnique({ where: { slug_locale: { slug, locale: 'en' } } })
        .catch(() => null)
      if (cms) {
        const canonicalPath = `/${encodeURIComponent(cms.slug)}`
        const titleText = cms.metaTitle || cms.title
        const description =
          cms.metaDescription ||
          `${cms.title} — BDTreat.com online gift delivery in Bangladesh.`
        return {
          title: titleText.includes('BDTreat') ? { absolute: titleText } : titleText,
          description,
          alternates: { canonical: canonicalPath },
          openGraph: {
            title: titleText.includes('BDTreat') ? titleText : `${titleText} — BDTreat.com`,
            description,
            url: canonicalPath,
          },
        }
      }
    }
  } catch {
    // Fall through to default metadata below
  }

  return {
    title: 'Send Gifts to Bangladesh',
    description: 'Send gifts to Bangladesh. Gift Delivery in Bangladesh.',
    alternates: { canonical: fallbackPath },
  }
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ categoryPath: string[] }>
}) {
  const { categoryPath } = await params
  const resolved = await resolveCategoryPath(categoryPath, 'en').catch(() => null)

  // CMS fallback
  if ((!resolved || resolved.length === 0) && categoryPath.length === 1) {
    const slug = categoryPath[0]
    const cms = await db.cmsPage.findUnique({ where: { slug_locale: { slug, locale: 'en' } } }).catch(() => null)
    if (cms) {
      return (
        <StorefrontShell withSidebar>
          <div style={{ padding: '12px 16px', maxWidth: 760, margin: '0 auto' }}>
            <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: cms.title }]} />
            <h1 className="category-h1">{cms.title}</h1>
            <div style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--c-text)' }} dangerouslySetInnerHTML={{ __html: cms.body.replace(/\n/g, '<br/>') }} />
          </div>
        </StorefrontShell>
      )
    }
  }

  if (!resolved || resolved.length === 0) notFound()
  const leaf = resolved[resolved.length - 1]

  // Load ALL products for this category SERVER-SIDE (cached). Passed as props
  // to CategoryProductsClient → no loading spinner, full grid on first paint.
  const payload = await getCategoryProducts({ category: leaf.slug, sort: 'default', page: 1, perPage: 48 })
  // Cast to the shape CategoryProductsClient expects.
  const initialProducts = payload.products as any[]

  const crumbs = [
    { label: 'Home', href: '/' },
    ...resolved.map((c, i) => ({
      label: c.name,
      href: '/' + resolved.slice(0, i + 1).map((x) => x.slug).join('/'),
    })),
  ]

  return (
    <StorefrontShell withSidebar activeSlug={resolved[0]?.slug}>
      <Breadcrumb items={crumbs} />
      <h1 className="category-h1">{leaf.name}</h1>
      {leaf.description && <p className="category-desc">{leaf.description}</p>}
      <CategoryProductsClient categorySlug={leaf.slug} categoryName={leaf.name} initialProducts={initialProducts} />
    </StorefrontShell>
  )
}
