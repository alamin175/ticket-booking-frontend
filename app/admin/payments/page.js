'use client'
import Link from 'next/link'
import { FilterBar, QueryTable, statusOptions, useFilters } from '@/components/admin/table'
import { PageHeader, PageTitle, StatusBadge } from '@/components/shared'
import { useApi } from '@/hooks/use-api'
import { toQuery } from '@/lib/api'
import { formatDateTime, METHODS, money } from '@/lib/format'

export default function PaymentsAdmin() {
  const [f, set] = useFilters({ q: '', status: '', method: '' })
  const query = useApi(`/admin/payments${toQuery(f)}`, { staleTime: 0 })
  return (
    <>
      <PageTitle>Payments</PageTitle>
      <PageHeader title="Payments" description="Every simulated transaction. No real money is involved." />
      <FilterBar f={f} set={set} search="Search transaction, booking or customer" selects={[['status', 'All statuses', statusOptions('PENDING', 'SUCCESS', 'FAILED', 'REFUNDED')], ['method', 'All methods', Object.entries(METHODS)]]} />
      <QueryTable query={query} onPage={(page) => set({ page })} empty="No payments match" columns={[
        { label: 'Transaction', render: (p) => <span className="font-mono font-semibold">{p.txnRef}</span> },
        { label: 'Booking', render: (p) => <Link className="font-semibold text-primary" href={`/admin/bookings/${p.booking.id}`}>{p.booking.reference}</Link> },
        { label: 'Customer', render: (p) => p.booking.user.name },
        { label: 'Method', render: (p) => METHODS[p.method] },
        { label: 'Amount', render: (p) => <b>{money(p.amount)}</b> },
        { label: 'Status', render: (p) => <div><StatusBadge status={p.status} />{p.failureReason && <div className="mt-1 text-xs text-muted-foreground">{p.failureReason}</div>}</div> },
        { label: 'Date', render: (p) => <span className="text-xs">{formatDateTime(p.createdAt)}</span> },
      ]} />
    </>
  )
}
