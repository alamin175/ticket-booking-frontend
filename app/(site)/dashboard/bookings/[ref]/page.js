'use client'
import { use } from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { bookingPlace, Countdown, itemLabel, PriceBreakdown, QrTicket, TicketActions } from '@/components/booking-parts'
import { Confirm } from '@/components/confirm'
import { PageTitle, QueryView, Rows, StatusBadge } from '@/components/shared'
import { useAction, useApi } from '@/hooks/use-api'
import { useNow } from '@/hooks/use-now'
import { post } from '@/lib/api'
import { formatDateTime, METHODS, money } from '@/lib/format'

function Detail({ b }) {
  const now = useNow()
  const cancel = useAction(() => post(`/bookings/${b.reference}/cancel`, { reason: 'Cancelled by customer' }), { success: 'Booking cancelled', invalidate: ['/bookings', '/dashboard', '/notifications'] })
  const used = b.items.some((i) => i.ticket?.status === 'USED')
  const canCancel = b.status === 'PENDING' || (b.status === 'CONFIRMED' && !used && now && new Date(b.schedule.startsAt) > now)
  const paid = b.payments.find((p) => p.status === 'SUCCESS')?.amount || 0
  const refund = Math.floor((paid * (b.refundPercent || 0)) / 100)
  return (
    <div className="space-y-6">
      <div className="surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div><div className="flex flex-wrap items-center gap-3"><h1 className="text-2xl font-extrabold">{b.schedule.listing.title}</h1><StatusBadge status={b.status} /></div><p className="mt-1 text-muted-foreground">{bookingPlace(b)}</p><p className="font-semibold">{formatDateTime(b.schedule.startsAt)}</p><p className="mt-1 text-sm text-muted-foreground">Booking ID {b.reference}, made {formatDateTime(b.createdAt)}</p></div>
          {b.status === 'PENDING' && <Countdown until={b.expiresAt} />}
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {b.status === 'CONFIRMED' && <TicketActions b={b} />}
          {b.status === 'PENDING' && <Button asChild><Link href={`/checkout/${b.reference}`}>Complete payment</Link></Button>}
          {canCancel && (
            <Confirm title="Cancel this booking?" description={b.status === 'PENDING' ? 'Your seats will be released immediately.' : refund > 0 ? `You will be refunded ${money(refund)} (${b.refundPercent}% of ${money(paid)}) after review. Your tickets stop working immediately.` : 'It is too close to the start for a refund. Your tickets stop working immediately.'} action="Cancel booking" onConfirm={() => cancel.mutate()}>
              <Button variant="outline" className="text-destructive" disabled={cancel.isPending}>Cancel booking</Button>
            </Confirm>
          )}
        </div>
        {b.cancelReason && <p className="mt-4 rounded-xl bg-muted p-3 text-sm">{b.cancelReason}</p>}
      </div>
      {b.refund && (
        <div className="surface flex flex-wrap items-center justify-between gap-3 p-6">
          <div><h2 className="font-extrabold">Refund of {money(b.refund.amount)}</h2><p className="text-sm text-muted-foreground">{b.refund.percent}% of the amount paid, requested {formatDateTime(b.refund.createdAt)}{b.refund.processedAt && `, settled ${formatDateTime(b.refund.processedAt)}`}</p>{b.refund.note && <p className="mt-1 text-sm">{b.refund.note}</p>}</div>
          <StatusBadge status={b.refund.status} />
        </div>
      )}
      {b.status === 'CONFIRMED' && <section className="print-area space-y-5">{b.items.map((i) => i.ticket && <QrTicket key={i.id} b={b} item={i} />)}</section>}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="surface p-6"><h2 className="mb-4 font-extrabold">Price</h2><PriceBreakdown b={b} /></section>
        <section className="surface p-6">
          <h2 className="mb-4 font-extrabold">Passengers</h2>
          <ul className="space-y-3 text-sm">{b.items.map((i) => <li key={i.id} className="flex justify-between gap-3"><span className="font-semibold">{i.passengerName || 'Not entered yet'}</span><span className="text-right text-muted-foreground">{itemLabel(i)}</span></li>)}</ul>
        </section>
      </div>
      {b.payments.length > 0 && (
        <section className="surface p-6">
          <h2 className="mb-4 font-extrabold">Demo payments</h2>
          <ul className="divide-y">{b.payments.map((p) => <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"><div><div className="font-mono font-semibold">{p.txnRef}</div><div className="text-xs text-muted-foreground">{METHODS[p.method]} · {formatDateTime(p.createdAt)}{p.failureReason && ` · ${p.failureReason}`}</div></div><div className="flex items-center gap-3"><span className="font-bold">{money(p.amount)}</span><StatusBadge status={p.status} /></div></li>)}</ul>
        </section>
      )}
    </div>
  )
}

export default function BookingPage({ params }) {
  const { ref } = use(params)
  const query = useApi(`/bookings/${ref}`, { staleTime: 0 })
  return (
    <>
      <PageTitle>{`Booking ${ref}`}</PageTitle>
      <Link href="/dashboard/bookings" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"><ArrowLeft className="size-4" /> My bookings</Link>
      <QueryView query={query} loading={<Rows className="h-40" count={3} />}>{(b) => <Detail b={b} />}</QueryView>
    </>
  )
}
