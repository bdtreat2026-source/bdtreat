import type { Metadata } from 'next'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { CheckoutInvoiceView } from './CheckoutInvoiceView'
import { getCurrentUser } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Checkout — Invoice Information',
  alternates: { canonical: '/checkout/invoice' },
}

export default async function Page() {
  const user = await getCurrentUser()
  return (
    <StorefrontShell withSidebar>
      <div style={{ padding: '12px 16px' }}>
        <CheckoutInvoiceView loggedIn={!!user} />
      </div>
    </StorefrontShell>
  )
}
