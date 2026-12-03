'use client'
import { use, useState } from 'react'
import Link from 'next/link'
import { CalendarX, Clock, Languages, MapPin, Route, ShieldCheck, Tag, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { CardGrid } from '@/components/listing-card'
import { EmptyState, ErrorState, PageTitle, Pill, Picture, Rating, Stars, SubmitButton, TypeBadge } from '@/components/shared'
import { useAction, useApi } from '@/hooks/use-api'
import { post } from '@/lib/api'
import { dayKey, duration, formatDate, formatDay, formatTime, initials, money, place } from '@/lib/format'
import { cn } from '@/lib/utils'

function Availability({ n }) {
  if (n === 0) return <Pill tone="red">Sold out</Pill>
  return <Pill tone={n <= 10 ? 'amber' : 'green'}>{n} left</Pill>
}

const minPrice = (s) => Math.min(...s.tiers.map((t) => t.price))

// Each category presents its schedules the way people actually shop for it.
function TripRow({ s }) {
  return (
    <div className="surface flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
      <div className="sm:w-44">
        <div className="font-bold">{s.vehicle.operator.name}</div>
        <div className="text-xs text-muted-foreground">{s.vehicle.name}</div>
      </div>
      <div className="flex flex-1 items-center gap-3">
        <div><div className="text-lg font-extrabold">{formatTime(s.startsAt)}</div><div className="text-xs text-muted-foreground">{formatDate(s.startsAt)}</div></div>
        <div className="relative flex-1 border-t-2 border-dashed"><span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-card px-2 text-xs text-muted-foreground">{duration(Math.round((new Date(s.endsAt) - new Date(s.startsAt)) / 60000))}</span></div>
        <div className="text-right"><div className="text-lg font-extrabold">{formatTime(s.endsAt)}</div><div className="text-xs text-muted-foreground">{formatDate(s.endsAt)}</div></div>
      </div>
      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <div className="sm:text-right"><div className="font-extrabold">{money(minPrice(s))}</div><Availability n={s.available} /></div>
        <BookButton s={s}>Select seats</BookButton>
      </div>
    </div>
  )
}

const BookButton = ({ s, children }) =>
  s.available ? <Button asChild className="rounded-full"><Link href={`/book/${s.id}`}>{children}</Link></Button> : <Button disabled className="rounded-full">Sold out</Button>

function Showtimes({ schedules }) {
  const cinemas = Map.groupBy(schedules, (s) => s.screen.venue.name)
  return [...cinemas].map(([name, list]) => (
    <div key={name} className="surface p-5">
      <div className="font-bold">{name}</div>
      <div className="text-sm text-muted-foreground">{list[0].screen.venue.address}, {list[0].screen.venue.city}</div>
      <div className="mt-4 flex flex-wrap gap-3">
        {list.map((s) => (
          <Link key={s.id} href={s.available ? `/book/${s.id}` : '#'} aria-disabled={!s.available} className={cn('rounded-xl border px-4 py-2.5 text-center transition', s.available ? 'hover:border-primary hover:bg-secondary' : 'pointer-events-none opacity-50')}>
            <div className="font-bold text-primary">{formatTime(s.startsAt)}</div>
            <div className="text-[11px] text-muted-foreground">{s.screen.name} · {money(minPrice(s))}</div>
            <div className="text-[11px] text-muted-foreground">{s.available ? `${s.available} seats` : 'Sold out'}</div>
          </Link>
        ))}
      </div>
    </div>
  ))
}

function PassRow({ s, type }) {
  return (
    <div className="surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><div className="text-lg font-bold">{formatDate(s.startsAt)}</div><div className="text-sm text-muted-foreground">{formatTime(s.startsAt)} to {formatTime(s.endsAt)}</div></div>
        <BookButton s={s}>{type === 'CONCERT' ? 'Choose zone' : 'Get tickets'}</BookButton>
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {s.tiers.map((t) => (
          <div key={t.id} className="flex items-center justify-between rounded-xl bg-muted px-4 py-3 text-sm"><div><div className="font-semibold">{t.name}</div><div className="text-xs text-muted-foreground">{t.capacity - t.taken > 0 ? `${t.capacity - t.taken} left` : 'Sold out'}</div></div><div className="font-extrabold">{money(t.price)}</div></div>
        ))}
      </div>
    </div>
  )
}

function Schedules({ listing }) {
  const { type, schedules } = listing
  const days = [...new Set(schedules.map((s) => dayKey(s.startsAt)))]
  const [picked, setPicked] = useState(null)
  const day = days.includes(picked) ? picked : days[0]
  if (!days.length) return <EmptyState icon={CalendarX} title="No upcoming dates">Check back soon for new schedules.</EmptyState>
  const list = schedules.filter((s) => dayKey(s.startsAt) === day)
  return (
    <div className="space-y-4">
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Choose a date">
        {days.map((d) => (
          <button key={d} aria-pressed={d === day} onClick={() => setPicked(d)} className={cn('shrink-0 rounded-xl border px-4 py-2 text-sm font-semibold transition hover:border-primary', d === day && 'border-primary bg-primary text-white')}>{formatDate(`${d}T12:00:00+06:00`)}</button>
        ))}
      </div>
      {type === 'MOVIE' ? <Showtimes schedules={list} /> : list.map((s) => (s.vehicle ? <TripRow key={s.id} s={s} /> : <PassRow key={s.id} s={s} type={type} />))}
    </div>
  )
}

function ReviewForm({ listing }) {
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const save = useAction(() => post(`/listings/${listing.id}/reviews`, { rating, comment }), {
    success: 'Thanks for your review',
    invalidate: [`/listings/${listing.slug}`],
    onSuccess: () => setComment(''),
  })
  return (
    <form className="surface mb-5 p-5" onSubmit={(e) => { e.preventDefault(); save.mutate() }}>
      <div className="mb-3 flex items-center gap-1">
        <span className="mr-2 font-bold">Rate your experience</span>
        {[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" aria-label={`${n} stars`} aria-pressed={rating === n} onClick={() => setRating(n)}><span className={cn('text-2xl', n <= rating ? 'text-amber-400' : 'text-slate-300')}>★</span></button>)}
      </div>
      <Textarea value={comment} onChange={(e) => setComment(e.target.value)} maxLength={600} placeholder="How was it?" aria-label="Your review" required minLength={5} />
      <SubmitButton className="mt-3" pending={save.isPending}>Post review</SubmitButton>
    </form>
  )
}

export default function ListingPage({ params }) {
  const { slug } = use(params)
  const { data: l, isPending, isError, error, refetch } = useApi(`/listings/${encodeURIComponent(slug)}`)
  if (isPending) return <div className="container-page space-y-6 py-10"><Skeleton className="h-80 rounded-3xl" /><Skeleton className="h-40 rounded-2xl" /></div>
  if (isError) {
    return (
      <div className="container-page py-16">
        {error.status === 404 ? <EmptyState title="Listing not found" action={<Button asChild><Link href="/explore">Explore tickets</Link></Button>}>It may have been removed or is no longer on sale.</EmptyState> : <ErrorState error={error} onRetry={refetch} />}
      </div>
    )
  }
  const facts = [
    l.type !== 'MOVIE' && [MapPin, l.route ? 'Route' : 'Location', place(l)],
    l.route && [Route, 'Distance', `${l.route.distanceKm} km`],
    [Clock, 'Duration', duration(l.route?.durationMin || l.durationMin)],
    [Tag, 'Genre', l.genre],
    [Languages, 'Language', l.language && `${l.language}${l.ageRating ? ` (${l.ageRating})` : ''}`],
    [User, l.route ? 'Operator' : 'Organiser', l.organizer],
  ].filter((f) => f && f[2])
  return (
    <>
      <PageTitle>{l.title}</PageTitle>
      <section className="relative bg-ink">
        <Picture src={l.imageUrl} type={l.type} className="absolute! inset-0 opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/45 to-transparent" />
        <div className="container-page relative pt-28 pb-10 text-white sm:pt-44">
          <TypeBadge type={l.type} />
          <h1 className="mt-4 max-w-3xl text-3xl font-extrabold sm:text-5xl">{l.title}</h1>
          <p className="mt-2 text-lg text-white/80">{l.tagline}</p>
          <div className="mt-4 flex flex-wrap items-center gap-5 text-sm"><Rating value={l.rating} count={l.reviewCount} className="[&>span]:text-white/70" /><span className="flex items-center gap-1.5"><MapPin className="size-4" />{place(l)}</span></div>
        </div>
      </section>
      <div className="container-page grid gap-10 py-10 lg:grid-cols-[1fr_330px]">
        <div className="min-w-0 space-y-12">
          <section><h2 className="mb-4 text-2xl font-extrabold">{l.type === 'MOVIE' ? 'Showtimes' : l.route ? 'Departures' : 'Dates and tickets'}</h2><Schedules listing={l} /></section>
          <section><h2 className="mb-3 text-2xl font-extrabold">About</h2><p className="leading-relaxed whitespace-pre-line text-muted-foreground">{l.description}</p></section>
          {l.route?.stops.length > 0 && (
            <section>
              <h2 className="mb-4 text-2xl font-extrabold">Boarding and dropping points</h2>
              <div className="grid gap-5 sm:grid-cols-2">
                {['BOARDING', 'DROPPING'].map((kind) => (
                  <div key={kind} className="surface p-5">
                    <h3 className="mb-3 font-bold">{kind === 'BOARDING' ? 'Boarding' : 'Dropping'}</h3>
                    <ul className="space-y-2 text-sm">{l.route.stops.filter((s) => s.kind === kind).map((s) => <li key={s.id} className="flex justify-between"><span>{s.name}</span><span className="text-muted-foreground">{s.offsetMin ? `+${duration(s.offsetMin)}` : 'At departure'}</span></li>)}</ul>
                  </div>
                ))}
              </div>
            </section>
          )}
          <section>
            <h2 className="mb-4 text-2xl font-extrabold">Reviews</h2>
            {l.canReview && <ReviewForm listing={l} />}
            {l.reviews.length === 0 ? <p className="text-muted-foreground">No reviews yet.</p> : (
              <div className="grid gap-4 sm:grid-cols-2">
                {l.reviews.map((r) => (
                  <div key={r.id} className="surface p-5">
                    <div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-full bg-secondary text-xs font-bold text-primary">{initials(r.user.name)}</span><div><div className="text-sm font-bold">{r.user.name}</div><div className="text-xs text-muted-foreground">{formatDay(r.createdAt)}</div></div><span className="ml-auto"><Stars value={r.rating} /></span></div>
                    <p className="mt-3 text-sm">{r.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
        <aside>
          <div className="surface sticky top-24 p-6">
            <div className="text-sm text-muted-foreground">Tickets from</div>
            <div className="text-3xl font-extrabold">{money(l.fromPrice)}</div>
            <dl className="mt-5 space-y-4 border-t pt-5">
              {facts.map(([Icon, label, value]) => <div key={label} className="flex gap-3"><Icon className="mt-0.5 size-5 shrink-0 text-primary" /><div><dt className="text-xs text-muted-foreground">{label}</dt><dd className="text-sm font-semibold">{value}</dd></div></div>)}
            </dl>
            <p className="mt-5 flex gap-2 rounded-xl bg-muted p-3 text-xs text-muted-foreground"><ShieldCheck className="size-4 shrink-0 text-primary" /> Full refund up to 48 hours before the start, 75% up to 24 hours and 50% up to 6 hours.</p>
          </div>
        </aside>
      </div>
      {l.related.length > 0 && <section className="container-page pt-4"><h2 className="mb-6 text-2xl font-extrabold">You might also like</h2><CardGrid items={l.related} /></section>}
    </>
  )
}
