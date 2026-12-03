import { Suspense } from 'react'
import { Explorer } from '@/components/explorer'
import { PageHeader, PageLoader, PageTitle } from '@/components/shared'

export default function ExplorePage() {
  return (
    <div className="container-page py-10">
      <PageTitle>Explore tickets</PageTitle>
      <PageHeader title="Explore tickets" description="Everything you can book right now, in one place." />
      <Suspense fallback={<PageLoader />}><Explorer /></Suspense>
    </div>
  )
}
