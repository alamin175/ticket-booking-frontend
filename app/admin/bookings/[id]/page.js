'use client'
import { use } from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { bookingPlace, itemLabel, PriceBreakdown } from '@/components/booking-parts'
import { Confirm } from '@/components/confirm'
import { PageHeader, PageTitle, QueryView, StatusBadge } from '@/components/shared'
import { useAction, useApi } from '@/hooks/use-api'
import { patch, post } from '@/lib/api'
import { formatDateTime, METHODS, money } from '@/lib/format'

function View({ b }) {
  const status = useAction((body) => patch(`/admin/bookings/${b.id}/status`, body), { success: 'Booking updated', invalidate: ['/admin'] })
  const verify = useAction((code) => post('/admin/tickets/verify', { code, checkIn: true }), { success: (d) => d.message, invalidate: ['/admin'] })
  const settle = useAction((approve) => post(`/admin/refunds/${b.refund.id}/settle`, { approve }), { success: 'Refund settled', invalidate: ['/admin'] })
  return (
    <>
      <PageTitle>{b.reference}</PageTitle>
      <PageHeader title={b.reference} description={`Created ${formatDateTime(b.createdAt)}`}>
        <StatusBadge status={b.status} />
        {b.status === 'PENDING' && <Confirm title="Confirm this booking?" description="Records a counter payment for the full amount and issues the tickets." action="Confirm booking" onConfirm={() => status.mutate({ status: 'CONFIRMED' })}><Button>Mark as paid</Button></Confirm>}
        {['PENDING', 'CONFIRMED'].includes(b.status) && <Confirm title="Cancel this booking?" description="Seats are released. A paid booking receives a full refund request." action="Cancel booking" onConfirm={() => status.mutate({ status: 'CANCELLED', reason: 'Cancelled by an administrator' })}><Button variant="outline" className="text-destructive">Cancel booking</Button></Confirm>}
      </PageHeader>
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-6">
          <section className="surface p-6"><h2 className="font-extrabold">{b.schedule.listing.title}</h2><p className="text-muted-foreground">{bookingPlace(b)}</p><p className="font-semibold">{formatDateTime(b.schedule.startsAt)}</p>{b.boardingStop && <p className="mt-2 text-sm">Boarding at {b.boardingStop.name}, dropping at {b.droppingStop?.name}</p>}{b.cancelReason && <p className="mt-3 rounded-xl bg-muted p-3 text-sm">{b.cancelReason}</p>}</section>
          <section className="surface p-6">
            <h2 className="mb-2 font-extrabold">Tickets</h2>
            <ul className="divide-y">{b.items.map((i) => <li key={i.id} className="flex flex-wrap items-center gap-3 py-3 text-sm"><div className="min-w-40 flex-1"><div className="font-semibold">{i.passengerName || 'Not entered'}{i.passengerAge !== null && `, ${i.passengerAge}`}</div><div className="text-xs text-muted-foreground">{itemLabel(i)} · {money(i.unitPrice)}</div></div>{i.ticket && <><span className="font-mono text-xs">{i.ticket.code}</span><StatusBadge status={i.ticket.status} />{i.ticket.status === 'VALID' && <Button size="sm" variant="outline" disabled={verify.isPending} onClick={() => verify.mutate(i.ticket.code)}>Check in</Button>}</>}</li>)}</ul>
          </section>
          <section className="surface p-6">
            <h2 className="mb-2 font-extrabold">Demo payments</h2>
            {b.payments.length ? <ul className="divide-y">{b.payments.map((p) => <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"><div><div className="font-mono font-semibold">{p.txnRef}</div><div className="text-xs text-muted-foreground">{METHODS[p.method]}, {p.instrumentLabel} · {formatDateTime(p.createdAt)}{p.failureReason && ` · ${p.failureReason}`}</div></div><div className="flex gap-3"><b>{money(p.amount)}</b><StatusBadge status={p.status} /></div></li>)}</ul> : <p className="text-sm text-muted-foreground">No payment attempts</p>}
          </section>
        </div>
        <div className="space-y-6">
          <section className="surface p-6"><h2 className="mb-3 font-extrabold">Customer</h2><Link href={`/admin/users/${b.user.id}`} className="font-semibold text-primary">{b.user.name}</Link><p className="text-sm text-muted-foreground">{b.user.email}</p><p className="mt-3 text-sm">Contact: {b.contactName}, {b.contactPhone || 'no phone'}<br />{b.contactEmail}</p></section>
          <section className="surface p-6"><h2 className="mb-4 font-extrabold">Price</h2><PriceBreakdown b={b} /></section>
          {b.refund && <section className="surface p-6"><div className="flex justify-between"><h2 className="font-extrabold">Refund</h2><StatusBadge status={b.refund.status} /></div><p className="mt-2 text-sm">{money(b.refund.amount)} ({b.refund.percent}%)</p>{b.refund.status === 'PENDING' && <div className="mt-4 flex gap-2"><Button size="sm" disabled={settle.isPending} onClick={() => settle.mutate(true)}>Approve</Button><Button size="sm" variant="outline" disabled={settle.isPending} onClick={() => settle.mutate(false)}>Reject</Button></div>}</section>}
        </div>
      </div>
    </>
  )
}

export default function BookingAdmin({ params }) {
  const { id } = use(params)
  const query = useApi(`/admin/bookings/${id}`, { staleTime: 0 })
  return <><Link href="/admin/bookings" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"><ArrowLeft className="size-4" /> Bookings</Link><QueryView query={query}>{(b) => <View b={b} />}</QueryView></>
}
