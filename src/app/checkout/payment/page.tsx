import type { Metadata } from 'next'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { CheckoutPaymentView } from './CheckoutPaymentView'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Checkout — Payment',
  alternates: { canonical: '/checkout/payment' },
}

export default function Page() {
  return (
    <StorefrontShell withSidebar>
      <div style={{ padding: '12px 16px' }}>
        <CheckoutPaymentView />
      </div>
    </StorefrontShell>
  )
}
