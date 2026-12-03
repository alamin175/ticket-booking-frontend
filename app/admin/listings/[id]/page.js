'use client'
import { use } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AutoForm } from '@/components/admin/form'
import { Schedules } from '@/components/admin/schedules'
import { ErrorState, PageHeader, PageLoader, PageTitle, StatusBadge } from '@/components/shared'
import { useAction, useApi } from '@/hooks/use-api'
import { patch, post, put } from '@/lib/api'
import { TYPES } from '@/lib/format'

const isTravel = (v) => v.type === 'BUS' || v.type === 'TRAIN'

export default function ListingEditor({ params }) {
  const { id } = use(params)
  const isNew = id === 'new'
  const router = useRouter()
  const { data: routes = [] } = useApi('/admin/routes')
  const { data: venues = [] } = useApi('/admin/venues')
  const query = useApi(isNew ? null : `/admin/listings/${id}`, { staleTime: 0 })
  const invalidate = ['/admin', '/listings', '/home', '/categories']
  const save = useAction((body) => (isNew ? post('/admin/listings', body) : put(`/admin/listings/${id}`, body)), { success: isNew ? 'Listing created. Now add a schedule.' : 'Listing saved', invalidate, onSuccess: (l) => isNew && router.replace(`/admin/listings/${l.id}`), onError: () => true })
  const status = useAction((s) => patch(`/admin/listings/${id}/status`, { status: s }), { success: 'Status updated', invalidate })
  if (!isNew && query.isPending) return <PageLoader />
  if (query.isError) return <ErrorState error={query.error} onRetry={query.refetch} />
  const l = isNew ? null : query.data
  const show = (fn) => (v) => v.type && fn(v)
  const fields = [
    { name: 'type', label: 'Category', type: 'select', required: true, options: Object.entries(TYPES).map(([k, t]) => [k, t.label]) },
    { name: 'title', label: 'Title', required: true, maxLength: 120 },
    { name: 'tagline', label: 'Tagline', maxLength: 160, wide: true },
    { name: 'routeId', label: 'Route', type: 'select', wide: true, show: show(isTravel), options: (v) => routes.filter((r) => r.mode === v.type).map((r) => [r.id, `${r.origin.name} → ${r.destination.name}`]) },
    { name: 'venueId', label: 'Venue', type: 'select', wide: true, show: show((v) => v.type === 'CONCERT' || v.type === 'EVENT'), options: venues.filter((v) => v.type !== 'CINEMA').map((v) => [v.id, `${v.name}, ${v.city}`]) },
    { name: 'genre', label: 'Genre', maxLength: 60, show: show((v) => !isTravel(v)) },
    { name: 'durationMin', label: 'Duration (minutes)', type: 'number', show: show((v) => !isTravel(v)) },
    { name: 'language', label: 'Language', maxLength: 40, show: show((v) => v.type === 'MOVIE') },
    { name: 'ageRating', label: 'Age rating', maxLength: 20, show: show((v) => v.type === 'MOVIE') },
    { name: 'organizer', label: 'Operator or organiser', maxLength: 100 },
    { name: 'city', label: 'City', maxLength: 60, show: show((v) => !isTravel(v)), hint: 'Optional, helps location search' },
    { name: 'description', label: 'Description', type: 'textarea', required: true, wide: true },
    { name: 'imageUrl', label: 'Banner or poster', type: 'image', wide: true },
    { name: 'featured', label: 'Featured', type: 'switch', text: 'Show in the featured section' },
    { name: 'trending', label: 'Trending', type: 'switch', text: 'Rank higher in lists' },
  ]
  return (
    <>
      <PageTitle>{isNew ? 'New listing' : l.title}</PageTitle>
      <Link href="/admin/listings" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"><ArrowLeft className="size-4" /> Events and listings</Link>
      <PageHeader title={isNew ? 'New listing' : l.title}>
        {l && <div className="flex items-center gap-2"><StatusBadge status={l.status} />{l.status === 'PUBLISHED' ? <><Button variant="outline" onClick={() => status.mutate('DRAFT')}>Unpublish</Button><Button asChild variant="outline"><Link href={`/listing/${l.slug}`}><ExternalLink /> View</Link></Button></> : <Button onClick={() => status.mutate('PUBLISHED')}>Publish</Button>}</div>}
      </PageHeader>
      <div className="surface p-5 sm:p-7"><AutoForm key={id} fields={fields} row={l} onSubmit={(body) => save.mutateAsync(body)} submitLabel={isNew ? 'Create listing' : 'Save changes'} /></div>
      {l && <Schedules listing={l} />}
    </>
  )
}
