'use client'
import { use } from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { AutoForm } from '@/components/admin/form'
import { DataTable } from '@/components/admin/table'
import { EmptyState, PageHeader, PageTitle, QueryView, StatusBadge } from '@/components/shared'
import { useAction, useApi } from '@/hooks/use-api'
import { put } from '@/lib/api'
import { formatDateTime, formatDay, money } from '@/lib/format'

const fields = [
  { name: 'name', label: 'Name', required: true, maxLength: 80 },
  { name: 'phone', label: 'Phone', maxLength: 20 },
  { name: 'city', label: 'City', maxLength: 60 },
  { name: 'role', label: 'Role', type: 'select', required: true, options: [['USER', 'Customer'], ['ADMIN', 'Administrator']] },
  { name: 'isActive', label: 'Account', type: 'switch', text: 'Active', hint: 'Deactivating signs the user out immediately' },
]

export default function UserAdmin({ params }) {
  const { id } = use(params)
  const query = useApi(`/admin/users/${id}`, { staleTime: 0 })
  const save = useAction((body) => put(`/admin/users/${id}`, body), { success: 'User saved', invalidate: ['/admin'], onError: () => true })
  return (
    <>
      <PageTitle>User</PageTitle>
      <Link href="/admin/users" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"><ArrowLeft className="size-4" /> Users</Link>
      <QueryView query={query}>
        {(u) => (
          <>
            <PageHeader title={u.name} description={`${u.email}, joined ${formatDay(u.createdAt)}`} />
            <div className="surface p-6"><AutoForm fields={fields} row={u} onSubmit={(b) => save.mutateAsync(b)} /></div>
            <h2 className="mt-10 mb-4 text-xl font-extrabold">Booking history</h2>
            {u.bookings.length ? <DataTable rows={u.bookings} columns={[
              { label: 'Booking', render: (b) => <Link className="font-mono font-semibold text-primary" href={`/admin/bookings/${b.id}`}>{b.reference}</Link> },
              { label: 'Listing', render: (b) => b.schedule.listing.title },
              { label: 'Date', render: (b) => formatDateTime(b.schedule.startsAt) },
              { label: 'Total', render: (b) => money(b.total) },
              { label: 'Status', render: (b) => <StatusBadge status={b.status} /> },
            ]} /> : <EmptyState title="No bookings yet" />}
          </>
        )}
      </QueryView>
    </>
  )
}
