'use client'
import { use, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Timer, X } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { SeatMap } from '@/components/seat-map'
import { TierPicker } from '@/components/tier-picker'
import { EmptyState, ErrorState, PageLoader, PageTitle, Picture, Spinner } from '@/components/shared'
import { useAction, useApi, useAuth, useInvalidate } from '@/hooks/use-api'
import { post } from '@/lib/api'
import { formatDateTime, money, place, plural } from '@/lib/format'
import { useSelection } from '@/store/selection'

const LIMIT = 8
const NONE = []
const EMPTY = {}

export default function BookPage({ params }) {
  const { id } = use(params)
  const router = useRouter()
  const { user } = useAuth()
  const refresh = useInvalidate()
  // Polling keeps the map live while other people book.
  const query = useApi(`/schedules/${id}`, { refetchInterval: 6000, staleTime: 0 })
  const schedule = query.data
  const storedSeats = useSelection((s) => s.seats[id] || NONE)
  const storedTiers = useSelection((s) => s.tiers[id] || EMPTY)
  const { toggleSeat, setTier, dropSeats, clear } = useSelection.getState()
  const [leaving, setLeaving] = useState(false)

  const book = useAction((body) => post('/bookings', body), {
    onSuccess: (b) => {
      setLeaving(true)
      clear(id)
      router.push(`/checkout/${b.reference}`)
    },
    onError: (err) => {
      if (err.details?.unavailable) dropSeats(id, err.details.unavailable)
      refresh(`/schedules/${id}`)
    },
  })

  if (query.isPending) return <PageLoader />
  if (query.isError) return <div className="container-page py-16"><ErrorState error={query.error} onRetry={query.refetch} /></div>
  if (!schedule.open) return <div className="container-page py-16"><EmptyState title="Booking has closed" action={<Button asChild><Link href={`/listing/${schedule.listing.slug}`}>See other dates</Link></Button>}>This schedule has started or was cancelled.</EmptyState></div>

  const { listing, tiers, sections } = schedule
  const seated = sections.length > 0
  const tierById = new Map(tiers.map((t) => [t.id, t]))
  const chosen = new Set(storedSeats)
  const seats = sections.flatMap((s) => s.seats.filter((x) => chosen.has(x.id) && (x.state === 'AVAILABLE' || x.mine)).map((x) => ({ ...x, section: s.name })))
  const lines = seated
    ? seats.map((s) => ({ key: s.id, label: `Seat ${s.label}`, sub: `${s.section} · ${tierById.get(s.tierId).name}`, price: tierById.get(s.tierId).price, remove: () => toggleSeat(id, s.id) }))
    : tiers.filter((t) => storedTiers[t.id] > 0).map((t) => ({ key: t.id, label: `${t.name} × ${storedTiers[t.id]}`, sub: `${money(t.price)} each`, price: t.price * storedTiers[t.id], remove: () => setTier(id, t.id, 0) }))
  const subtotal = lines.reduce((n, l) => n + l.price, 0)
  const count = seated ? seats.length : tiers.reduce((n, t) => n + (storedTiers[t.id] || 0), 0)

  const toggle = (seat) => {
    if (!chosen.has(seat.id) && seats.length >= LIMIT) return toast.info(`You can book up to ${LIMIT} seats at once`)
    toggleSeat(id, seat.id)
  }
  const proceed = () => {
    if (!user) return router.push(`/login?next=${encodeURIComponent(`/book/${id}`)}`)
    book.mutate({
      scheduleId: Number(id),
      ...(seated ? { seatIds: seats.map((s) => s.id) } : { tiers: tiers.filter((t) => storedTiers[t.id] > 0).map((t) => ({ tierId: t.id, quantity: storedTiers[t.id] })) }),
    })
  }
  const busy = book.isPending || leaving
  const where = schedule.screen ? `${schedule.screen.venue.name}, ${schedule.screen.name}` : schedule.vehicle ? `${schedule.vehicle.operator.name} · ${schedule.vehicle.name}` : place(listing)
  const cta = <Button size="lg" className="h-12 w-full rounded-xl text-base font-bold" disabled={!count || busy} onClick={proceed}>{busy && <Spinner className="size-4" />}{!count ? (seated ? 'Select a seat' : 'Choose tickets') : user ? `Reserve ${plural(count, seated ? 'seat' : 'ticket')}` : 'Sign in to continue'}</Button>

  return (
    <div className="bg-muted pb-28 lg:pb-4">
      <PageTitle>{`Book ${listing.title}`}</PageTitle>
      <div className="container-page py-8">
        <Link href={`/listing/${listing.slug}`} className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"><ArrowLeft className="size-4" /> Back to {listing.title}</Link>
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="surface min-w-0 p-4 sm:p-8">
            <h1 className="text-center text-2xl font-extrabold">{seated ? 'Choose your seats' : listing.type === 'CONCERT' ? 'Choose your zone' : 'Choose your tickets'}</h1>
            <p className="mt-1 mb-7 text-center text-sm text-muted-foreground">Up to {LIMIT} per booking. Availability updates live.</p>
            {seated ? <SeatMap schedule={schedule} selected={new Set(seats.map((s) => s.id))} onToggle={toggle} /> : <TierPicker schedule={schedule} quantities={storedTiers} limit={LIMIT} onChange={(t, q) => setTier(id, t, q)} />}
          </div>
          <aside>
            <div className="surface sticky top-24 overflow-hidden">
              <Picture src={listing.imageUrl} type={listing.type} className="h-32" />
              <div className="p-5">
                <h2 className="text-lg font-extrabold">{listing.title}</h2>
                <p className="text-sm text-muted-foreground">{where}</p>
                <p className="mt-1 text-sm font-semibold">{formatDateTime(schedule.startsAt)}</p>
                <div className="my-5 border-t border-dashed" />
                {!lines.length ? <p className="py-4 text-center text-sm text-muted-foreground">Nothing selected yet</p> : (
                  <ul className="max-h-64 space-y-3 overflow-y-auto">
                    {lines.map((l) => (
                      <li key={l.key} className="flex items-center gap-3 text-sm">
                        <div className="flex-1"><div className="font-semibold">{l.label}</div><div className="text-xs text-muted-foreground">{l.sub}</div></div>
                        <span className="font-bold">{money(l.price)}</span>
                        <button aria-label={`Remove ${l.label}`} onClick={l.remove} className="text-muted-foreground hover:text-destructive"><X className="size-4" /></button>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-5 mb-4 flex justify-between border-t border-dashed pt-4"><span className="font-semibold">Subtotal</span><span className="text-xl font-extrabold">{money(subtotal)}</span></div>
                <div className="hidden lg:block">{cta}</div>
                <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground"><Timer className="size-3.5" /> Held for 10 minutes while you check out</p>
              </div>
            </div>
          </aside>
        </div>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-4 border-t bg-white p-4 lg:hidden"><div><div className="text-xs text-muted-foreground">{plural(count, 'selected ticket')}</div><div className="text-lg font-extrabold">{money(subtotal)}</div></div><div className="flex-1">{cta}</div></div>
    </div>
  )
}
