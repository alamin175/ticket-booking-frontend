import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { bookingPlace } from '@/components/booking-parts'
import { Picture, StatusBadge } from '@/components/shared'
import { formatDateTime, money, plural } from '@/lib/format'

export function BookingRow({ b }) {
  return (
    <Link href={`/dashboard/bookings/${b.reference}`} className="group surface flex items-center gap-4 p-3 transition hover:shadow-lift sm:p-4">
      <Picture src={b.schedule.listing.imageUrl} type={b.schedule.listing.type} className="hidden size-20 shrink-0 rounded-xl sm:block" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2"><span className="font-bold">{b.schedule.listing.title}</span><StatusBadge status={b.status} /></div>
        <div className="truncate text-sm text-muted-foreground">{bookingPlace(b)}</div>
        <div className="text-sm">{formatDateTime(b.schedule.startsAt)}</div>
        <div className="mt-0.5 text-xs text-muted-foreground">{b.reference} · {plural(b.items.length, 'ticket')}{b.refund && ` · Refund ${b.refund.status.toLowerCase()}`}</div>
      </div>
      <div className="text-right font-extrabold">{money(b.total)}</div>
      <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
    </Link>
  )
}
