'use client'
import { useState } from 'react'
import { Clock, Download, Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Spinner, StatusBadge } from '@/components/shared'
import { useAction } from '@/hooks/use-api'
import { useNow } from '@/hooks/use-now'
import { download } from '@/lib/api'
import { formatDateTime, formatFullDate, formatTime, money, TYPES } from '@/lib/format'
import { cn } from '@/lib/utils'

export function bookingPlace(b) {
  const { listing, screen, vehicle } = b.schedule
  if (listing.route) return `${listing.route.origin.name} → ${listing.route.destination.name}${vehicle ? `, ${vehicle.operator.name}` : ''}`
  if (screen) return `${screen.venue.name}, ${screen.name}, ${screen.venue.city}`
  return listing.venue ? `${listing.venue.name}, ${listing.venue.city}` : listing.city || ''
}
export const itemLabel = (i) => (i.seatLabel ? `${i.sectionName} / ${i.seatLabel} (${i.tierName})` : i.tierName)

export function Countdown({ until, className }) {
  const now = useNow()
  if (!now) return null
  const left = Math.max(0, Math.floor((new Date(until) - now) / 1000))
  const h = Math.floor(left / 3600)
  const text = `${h ? `${h}:` : ''}${String(Math.floor((left % 3600) / 60)).padStart(h ? 2 : 1, '0')}:${String(left % 60).padStart(2, '0')}`
  return <span role="timer" className={cn('inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-bold tabular-nums', left < 120 ? 'bg-rose-100 text-rose-700' : 'bg-secondary text-secondary-foreground', className)}><Clock className="size-4" />{text}</span>
}

export function PriceBreakdown({ b }) {
  const row = (label, value, cls) => <div className={cn('flex justify-between text-sm', cls)}><dt>{label}</dt><dd className="font-semibold">{value}</dd></div>
  return (
    <dl className="space-y-2.5">
      {row(`Tickets (${b.items.length})`, money(b.subtotal))}
      {b.discount > 0 && row(`Coupon ${b.coupon?.code || ''}`, `−${money(b.discount)}`, 'text-emerald-700')}
      {row('Service fee', money(b.fee), 'text-muted-foreground')}
      <div className="flex items-baseline justify-between border-t border-dashed pt-3"><dt className="font-bold">Total</dt><dd className="text-2xl font-extrabold">{money(b.total)}</dd></div>
    </dl>
  )
}

export function QrTicket({ b, item }) {
  const Icon = TYPES[b.schedule.listing.type].icon
  const inactive = item.ticket.status !== 'VALID'
  const cell = (label, value) => value && <div className="min-w-0"><div className="text-[11px] text-muted-foreground">{label}</div><div className="text-sm font-bold break-words">{value}</div></div>
  return (
    <article className="relative flex flex-col overflow-hidden rounded-3xl border bg-white shadow-soft sm:flex-row">
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3 brand-gradient px-6 py-4 text-white">
          <span className="flex items-center gap-2 font-extrabold">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.svg" alt="" className="size-7 rounded-lg ring-1 ring-white/40" /> Ticketly
          </span>
          <span className="flex items-center gap-1.5 text-sm font-semibold"><Icon className="size-4" /> {TYPES[b.schedule.listing.type].label}</span>
        </div>
        <div className="p-6">
          <h3 className="text-xl font-extrabold">{b.schedule.listing.title}</h3>
          <p className="text-sm text-muted-foreground">{bookingPlace(b)}</p>
          <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 md:grid-cols-3">
            {cell('Date', formatFullDate(b.schedule.startsAt))}
            {cell('Time', formatTime(b.schedule.startsAt))}
            {cell(item.seatLabel ? 'Seat' : 'Ticket', itemLabel(item))}
            {cell('Passenger', item.passengerName)}
            {cell('Booking ID', b.reference)}
            {cell('Price', money(item.unitPrice))}
            {cell('Boarding', b.boardingStop?.name)}
            {cell('Dropping', b.droppingStop?.name)}
          </div>
        </div>
      </div>
      <div className="relative flex flex-col items-center justify-center gap-2 border-t-2 border-dashed p-6 sm:w-56 sm:border-t-0 sm:border-l-2">
        <span className="absolute -top-3 -left-3 size-6 rounded-full border bg-muted" aria-hidden />
        <span className="absolute -top-3 -right-3 size-6 rounded-full border bg-muted sm:top-auto sm:right-auto sm:-bottom-3 sm:-left-3" aria-hidden />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.ticket.qr} alt={`QR code for ticket ${item.ticket.code}`} className={cn('size-36', inactive && 'opacity-25 grayscale')} />
        <div className="font-mono text-xs font-bold">{item.ticket.code}</div>
        <StatusBadge status={item.ticket.status} />
      </div>
    </article>
  )
}

export function TicketActions({ b }) {
  const pdf = useAction(() => download(`/bookings/${b.reference}/ticket.pdf`, `ticketly-${b.reference}.pdf`))
  return (
    <>
      <Button onClick={() => pdf.mutate()} disabled={pdf.isPending}>{pdf.isPending ? <Spinner className="size-4" /> : <Download />} Download PDF</Button>
      <Button variant="outline" onClick={() => window.print()}><Printer /> Print</Button>
    </>
  )
}

export function BookingSummary({ b, children }) {
  const [open, setOpen] = useState(false)
  const items = open ? b.items : b.items.slice(0, 3)
  return (
    <div className="surface p-6">
      <h2 className="text-lg font-extrabold">{b.schedule.listing.title}</h2>
      <p className="mt-0.5 text-sm text-muted-foreground">{bookingPlace(b)}</p>
      <p className="mt-1 text-sm font-semibold">{formatDateTime(b.schedule.startsAt)}</p>
      <ul className="my-5 space-y-2 border-y border-dashed py-4 text-sm">
        {items.map((i) => <li key={i.id} className="flex justify-between gap-3"><span>{itemLabel(i)}</span><span className="font-semibold">{money(i.unitPrice)}</span></li>)}
        {b.items.length > 3 && <li><button className="text-xs font-semibold text-primary" onClick={() => setOpen(!open)}>{open ? 'Show less' : `Show ${b.items.length - 3} more`}</button></li>}
      </ul>
      <PriceBreakdown b={b} />
      {children}
    </div>
  )
}
