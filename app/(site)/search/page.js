import { Suspense } from 'react'
import { Explorer } from '@/components/explorer'
import { PageHeader, PageLoader, PageTitle } from '@/components/shared'

export default function SearchPage() {
  return (
    <div className="container-page py-10">
      <PageTitle>Search results</PageTitle>
      <PageHeader title="Search results" description="Refine with the filters to find the right ticket." />
      <Suspense fallback={<PageLoader />}><Explorer /></Suspense>
    </div>
  )
}
