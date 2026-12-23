import type { Metadata } from 'next'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { TrackOrderView } from './TrackOrderView'
import { Suspense } from 'react'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Track Your Order',
  description: 'Check the live delivery status of your BDTreat.com gift order in Bangladesh.',
  alternates: { canonical: '/track-order' },
  openGraph: { url: '/track-order' },
}

export default function Page() {
  return (
    <StorefrontShell>
      <Suspense fallback={<div style={{ padding: 20 }}>Loading…</div>}>
        <TrackOrderView />
      </Suspense>
    </StorefrontShell>
  )
}
