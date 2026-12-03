'use client'
import Link from 'next/link'
import { Input } from '@/components/ui/input'
import { FilterBar, QueryTable, statusOptions, useFilters } from '@/components/admin/table'
import { PageHeader, PageTitle, StatusBadge } from '@/components/shared'
import { useApi } from '@/hooks/use-api'
import { toQuery } from '@/lib/api'
import { formatDateTime, money, TYPES } from '@/lib/format'

export default function BookingsAdmin() {
  const [f, set] = useFilters({ q: '', status: '', type: '', from: '', to: '' })
  const query = useApi(`/admin/bookings${toQuery(f)}`, { staleTime: 0 })
  return (
    <>
      <PageTitle>Bookings</PageTitle>
      <PageHeader title="Bookings" description={query.data && `${query.data.total.toLocaleString()} bookings`} />
      <FilterBar f={f} set={set} search="Search ID, customer, listing or transaction" selects={[['status', 'All statuses', statusOptions('PENDING', 'CONFIRMED', 'CANCELLED', 'EXPIRED', 'REFUNDED')], ['type', 'All categories', Object.entries(TYPES).map(([k, t]) => [k, t.label])]]}>
        <Input type="date" className="h-10 w-auto bg-white" aria-label="Created from" value={f.from} onChange={(e) => set({ from: e.target.value })} />
        <Input type="date" className="h-10 w-auto bg-white" aria-label="Created to" value={f.to} onChange={(e) => set({ to: e.target.value })} />
      </FilterBar>
      <QueryTable query={query} onPage={(page) => set({ page })} empty="No bookings match" columns={[
        { label: 'Booking', render: (b) => <Link href={`/admin/bookings/${b.id}`} className="font-mono font-bold text-primary">{b.reference}</Link> },
        { label: 'Customer', render: (b) => <div><div className="font-semibold">{b.user.name}</div><div className="text-xs text-muted-foreground">{b.user.email}</div></div> },
        { label: 'Listing', render: (b) => <div>{b.schedule.listing.title}<div className="text-xs text-muted-foreground">{formatDateTime(b.schedule.startsAt)}</div></div> },
        { label: 'Tickets', render: (b) => b._count.items },
        { label: 'Total', render: (b) => <b>{money(b.total)}</b> },
        { label: 'Payment', render: (b) => (b.payments[0] ? <StatusBadge status={b.payments[0].status} /> : 'None') },
        { label: 'Status', render: (b) => <StatusBadge status={b.status} /> },
        { label: 'Created', render: (b) => <span className="text-xs">{formatDateTime(b.createdAt)}</span> },
      ]} />
    </>
  )
}
