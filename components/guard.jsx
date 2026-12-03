'use client'
import { useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { ShieldX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EmptyState, ErrorState, PageLoader } from '@/components/shared'
import { useAuth } from '@/hooks/use-api'

// A convenience for visitors only: every API endpoint enforces access on its own.
export function Guard({ admin, children }) {
  const { user, isPending, isError, refetch } = useAuth()
  const router = useRouter()
  const path = usePathname()
  const signedOut = !isPending && !isError && !user
  useEffect(() => {
    if (signedOut) router.replace(`/login?next=${encodeURIComponent(path)}`)
  }, [signedOut, router, path])
  if (isError) return <div className="container-page py-16"><ErrorState onRetry={refetch} /></div>
  if (!user) return <PageLoader />
  if (admin && user.role !== 'ADMIN') {
    return <div className="container-page py-16"><EmptyState icon={ShieldX} title="Administrators only" action={<Button asChild><Link href="/dashboard">Go to my dashboard</Link></Button>}>Your account does not have access to this area.</EmptyState></div>
  }
  return children
}
