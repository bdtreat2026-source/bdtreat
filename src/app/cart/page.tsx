import type { Metadata } from 'next'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { CartView } from './CartView'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Shopping Cart',
  alternates: { canonical: '/cart' },
}

export default function Page() {
  return (
    <StorefrontShell withSidebar>
      <CartView />
    </StorefrontShell>
  )
}
