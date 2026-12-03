'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { FormDialog } from '@/components/admin/form'
import { FilterBar, QueryTable, statusOptions, useFilters } from '@/components/admin/table'
import { Field, PageHeader, PageTitle, StatusBadge } from '@/components/shared'
import { useAction, useApi } from '@/hooks/use-api'
import { post, toQuery } from '@/lib/api'
import { formatDateTime, money } from '@/lib/format'

export default function RefundsAdmin() {
  const [f, set] = useFilters({ status: '' })
  const [active, setActive] = useState(null)
  const [note, setNote] = useState('')
  const query = useApi(`/admin/refunds${toQuery(f)}`, { staleTime: 0 })
  const settle = useAction((approve) => post(`/admin/refunds/${active.id}/settle`, { approve, note }), { success: 'Refund settled and customer notified', invalidate: ['/admin'], onSuccess: () => setActive(null) })
  return (
    <>
      <PageTitle>Refunds</PageTitle>
      <PageHeader title="Refunds" description="Requests created by cancellations." />
      <FilterBar f={f} set={set} selects={[['status', 'All statuses', statusOptions('PENDING', 'PROCESSED', 'REJECTED')]]} />
      <QueryTable query={query} onPage={(page) => set({ page })} empty="No refunds" columns={[
        { label: 'Booking', render: (r) => <Link className="font-mono font-semibold text-primary" href={`/admin/bookings/${r.booking.id}`}>{r.booking.reference}</Link> },
        { label: 'Customer', render: (r) => r.booking.user.name },
        { label: 'Listing', render: (r) => r.booking.schedule.listing.title },
        { label: 'Amount', render: (r) => <span><b>{money(r.amount)}</b> ({r.percent}%)</span> },
        { label: 'Reason', render: (r) => r.booking.cancelReason },
        { label: 'Requested', render: (r) => <span className="text-xs">{formatDateTime(r.createdAt)}</span> },
        { label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        { label: '', className: 'text-right', render: (r) => r.status === 'PENDING' && <Button size="sm" onClick={() => { setNote(''); setActive(r) }}>Decide</Button> },
      ]} />
      <FormDialog open={Boolean(active)} onOpenChange={(o) => !o && setActive(null)} title="Settle refund" description={active && `${money(active.amount)} for ${active.booking.reference}`}>
        <Field label="Note for the customer (optional)" htmlFor="note"><Textarea id="note" maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
        <div className="flex gap-2"><Button disabled={settle.isPending} onClick={() => settle.mutate(true)}>Approve refund</Button><Button variant="outline" disabled={settle.isPending} onClick={() => settle.mutate(false)}>Reject</Button></div>
      </FormDialog>
    </>
  )
}
