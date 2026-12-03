'use client'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FilterBar, QueryTable, statusOptions, useFilters } from '@/components/admin/table'
import { Confirm } from '@/components/confirm'
import { PageHeader, PageTitle, Pill, Picture, StatusBadge } from '@/components/shared'
import { useAction, useApi } from '@/hooks/use-api'
import { del, patch, toQuery } from '@/lib/api'
import { money, TYPES } from '@/lib/format'

export default function ListingsAdmin() {
  const [f, set] = useFilters({ q: '', type: '', status: '' })
  const query = useApi(`/admin/listings${toQuery(f)}`, { staleTime: 0 })
  const invalidate = ['/admin', '/listings', '/home', '/categories']
  const status = useAction(({ id, status: s }) => patch(`/admin/listings/${id}/status`, { status: s }), { success: 'Status updated', invalidate })
  const remove = useAction((id) => del(`/admin/listings/${id}`), { success: 'Listing deleted', invalidate })
  return (
    <>
      <PageTitle>Events and listings</PageTitle>
      <PageHeader title="Events and listings" description="Everything customers can book."><Button asChild><Link href="/admin/listings/new"><Plus /> Add listing</Link></Button></PageHeader>
      <FilterBar f={f} set={set} search="Search by title" selects={[['type', 'All categories', Object.entries(TYPES).map(([k, t]) => [k, t.label])], ['status', 'All statuses', statusOptions('DRAFT', 'PUBLISHED', 'ARCHIVED')]]} />
      <QueryTable query={query} onPage={(page) => set({ page })} empty="No listings match" columns={[
        { label: 'Listing', render: (r) => <Link href={`/admin/listings/${r.id}`} className="flex items-center gap-3 font-semibold hover:text-primary"><Picture src={r.imageUrl} type={r.type} className="h-11 w-16 shrink-0 rounded-lg" />{r.title}</Link> },
        { label: 'Category', render: (r) => <Pill>{TYPES[r.type].label}</Pill> },
        { label: 'From', render: (r) => (r.fromPrice ? money(r.fromPrice) : 'Not set') },
        { label: 'Schedules', render: (r) => r._count.schedules },
        { label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        { label: '', className: 'text-right', render: (r) => (
          <div className="flex justify-end gap-1">
            <Button asChild size="sm" variant="ghost"><Link href={`/admin/listings/${r.id}`}>Edit</Link></Button>
            {r.status === 'PUBLISHED' ? <Button size="sm" variant="ghost" onClick={() => status.mutate({ id: r.id, status: 'DRAFT' })}>Unpublish</Button> : <Button size="sm" variant="ghost" onClick={() => status.mutate({ id: r.id, status: 'PUBLISHED' })}>Publish</Button>}
            {r.status !== 'ARCHIVED' && <Button size="sm" variant="ghost" onClick={() => status.mutate({ id: r.id, status: 'ARCHIVED' })}>Archive</Button>}
            <Confirm title="Delete this listing?" description="Listings with bookings cannot be deleted; archive them instead." action="Delete" onConfirm={() => remove.mutate(r.id)}><Button size="sm" variant="ghost" className="text-destructive">Delete</Button></Confirm>
          </div>
        ) },
      ]} />
    </>
  )
}
