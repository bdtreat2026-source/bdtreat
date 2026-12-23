import type { Metadata } from 'next'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { AuthForm } from '@/components/AuthForm'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Register',
  alternates: { canonical: '/register' },
}

export default function Page() {
  return (
    <StorefrontShell>
      <AuthForm mode="register" />
    </StorefrontShell>
  )
}
