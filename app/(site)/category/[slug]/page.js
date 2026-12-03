'use client'
import { Suspense, use } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Explorer } from '@/components/explorer'
import { EmptyState, ErrorState, PageLoader, PageTitle, Picture } from '@/components/shared'
import { useApi } from '@/hooks/use-api'
import { plural } from '@/lib/format'

export default function CategoryPage({ params }) {
  const { slug } = use(params)
  const { data, isPending, isError, error, refetch } = useApi('/categories')
  if (isPending) return <PageLoader />
  if (isError) return <div className="container-page py-16"><ErrorState error={error} onRetry={refetch} /></div>
  const category = data.find((c) => c.slug === slug)
  if (!category) return <div className="container-page py-16"><EmptyState title="Category not found" action={<Button asChild><Link href="/explore">Explore all tickets</Link></Button>} /></div>
  return (
    <>
      <PageTitle>{category.name}</PageTitle>
      <section className="relative bg-ink">
        <Picture src={category.imageUrl} type={category.type} className="absolute! inset-0 opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink to-transparent" />
        <div className="container-page relative py-16 text-white sm:py-20">
          <p className="text-sm font-semibold text-violet-200">{plural(category.count, 'listing')} available</p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-5xl">{category.name}</h1>
          <p className="mt-3 max-w-xl text-white/80">{category.description}</p>
        </div>
      </section>
      <div className="container-page py-10"><Suspense fallback={<PageLoader />}><Explorer category={slug} /></Suspense></div>
    </>
  )
}
