import type { Metadata } from 'next'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import Link from 'next/link'
import { db } from '@/lib/db'
import { ProductGridClient } from '@/components/product/ProductGridClient'

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: 'Full Gift Catalogue',
  description: 'Browse all gift categories, cakes, flowers, sweets, and hampers for delivery in Bangladesh on BDTreat.com.',
  alternates: { canonical: '/catalogue' },
  openGraph: { url: '/catalogue' },
}

export default async function CataloguePage() {
  const categories = await db.category.findMany({
    where: { parentId: null, isActive: true },
    orderBy: { sortOrder: 'asc' },
    include: { i18n: { where: { locale: 'en' } }, children: { include: { i18n: { where: { locale: 'en' } } } } },
  })

  return (
    <StorefrontShell withSidebar>
      <div style={{ padding: '12px 16px' }}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Catalogue' }]} />
        <h1 className="category-h1">Full Catalogue</h1>
        <p className="category-desc">Browse all our gift categories. Click any category to see products.</p>

        {categories.map((cat) => {
          const name = cat.i18n[0]?.name || cat.slug
          return (
            <div key={cat.id} style={{ marginBottom: 18 }}>
              <h2 style={{ fontSize: 18, color: 'var(--c-brand-blue)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ color: 'var(--c-brand-red)', fontWeight: 900 }} aria-hidden="true">➔</span>
                <Link href={`/${cat.slug}`} style={{ color: 'var(--c-brand-blue)' }}>{name}</Link>
              </h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, fontSize: 14, paddingLeft: 22 }}>
                <Link href={`/${cat.slug}`} style={{ color: 'var(--c-brand-blue)', fontWeight: 600 }}>All {name} »</Link>
                {cat.children.map((ch) => {
                  const chName = ch.i18n[0]?.name || ch.slug
                  return (
                    <span key={ch.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <span className="muted">|</span>
                      <span style={{ color: 'var(--c-brand-red)', fontSize: 12 }} aria-hidden="true">➔</span>
                      <Link href={`/${cat.slug}/${ch.slug}`} style={{ color: 'var(--c-brand-blue)', fontWeight: 500 }}>{chName}</Link>
                    </span>
                  )
                })}
              </div>
            </div>
          )
        })}

        <h2 className="category-h1 mt-4">All Products</h2>
        <ProductGridClient url="/api/products?sort=default" />
      </div>
    </StorefrontShell>
  )
}
