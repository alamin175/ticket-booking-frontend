'use client'
import Link from 'next/link'
import { ArrowRight, Armchair, QrCode, Search, ShieldCheck, Sparkles, Wallet } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { CardGrid, CardSkeletons, MoviePoster, RouteCard } from '@/components/listing-card'
import { SearchBox } from '@/components/search-box'
import { ErrorState, Picture, Rating, Stars, TypeBadge } from '@/components/shared'
import { useApi } from '@/hooks/use-api'
import { compact, formatDate, initials, money, place, plural, TYPES } from '@/lib/format'
import { cn } from '@/lib/utils'

function Section({ title, subtitle, href, children, className }) {
  return (
    <section className={cn('container-page mt-20', className)}>
      <div className="mb-7 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold sm:text-3xl">{title}</h2>
          {subtitle && <p className="mt-1.5 text-muted-foreground">{subtitle}</p>}
        </div>
        {href && <Link href={href} className="group flex shrink-0 items-center gap-1 text-sm font-bold text-primary">View all <ArrowRight className="size-4 transition group-hover:translate-x-1" /></Link>}
      </div>
      {children}
    </section>
  )
}

function Featured({ listing: l, large }) {
  return (
    <Link href={`/listing/${l.slug}`} className={cn('group relative block min-h-64 overflow-hidden rounded-3xl shadow-soft transition hover:shadow-lift', large && 'md:col-span-2 md:row-span-2')}>
      <Picture src={l.imageUrl} type={l.type} className="absolute! inset-0" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/30 to-transparent" />
      <TypeBadge type={l.type} className="absolute top-4 left-4" />
      <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-6">
        <h3 className={cn('font-extrabold', large ? 'text-2xl sm:text-4xl' : 'text-xl')}>{l.title}</h3>
        {large && <p className="mt-2 max-w-md text-white/80">{l.tagline}</p>}
        <div className="mt-3 flex items-center justify-between gap-3 text-sm">
          <span className="truncate text-white/80">{place(l)} · {formatDate(l.nextSchedule?.startsAt)}</span>
          <span className="shrink-0 rounded-full bg-white px-3 py-1 font-bold text-ink">{money(l.fromPrice)}</span>
        </div>
      </div>
    </Link>
  )
}

const steps = [
  [Search, 'Find it', 'Search five categories by city, date and price.'],
  [Armchair, 'Choose your seat', 'Live maps show exactly what is free. We hold your choice while you check out.'],
  [Wallet, 'Pay safely', 'Finish with a demo card or wallet. No real money moves.'],
  [QrCode, 'Go', 'Show the QR ticket on your phone or print the PDF.'],
]

export default function HomePage() {
  const { data, isPending, isError, error, refetch } = useApi('/home')
  return (
    <>
      <title>Ticketly: book bus, train, movie and event tickets</title>
      <section className="relative bg-ink">
        <div className="absolute inset-0 overflow-hidden">
          <Picture src="/uploads/seed/confetti.jpg" className="size-full" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/65 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
        </div>
        <div className="container-page relative pt-16 pb-28 text-white sm:pt-24 sm:pb-36">
          <div className="max-w-2xl animate-rise">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold ring-1 ring-white/20 backdrop-blur"><Sparkles className="size-4 text-violet-300" /> Journeys, films and live nights</span>
            <h1 className="mt-6 text-4xl leading-[1.08] font-extrabold sm:text-6xl">Every great day out starts with a <span className="bg-gradient-to-r from-violet-300 to-fuchsia-300 bg-clip-text text-transparent">ticket</span>.</h1>
            <p className="mt-5 max-w-xl text-lg text-white/80">Pick your exact seat, book in minutes and carry one QR ticket for everything.</p>
          </div>
        </div>
      </section>
      <div className="container-page relative z-10 -mt-20"><SearchBox /></div>

      {isError ? <div className="container-page mt-16"><ErrorState error={error} onRetry={refetch} /></div> : isPending ? (
        <div className="container-page mt-20 space-y-8"><Skeleton className="h-80 rounded-3xl" /><CardSkeletons count={4} /></div>
      ) : (
        <>
          <section className="container-page mt-14">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {data.categories.map((c) => {
                const Icon = TYPES[c.type].icon
                return (
                  <Link key={c.id} href={`/category/${c.slug}`} className="group surface flex items-center gap-3 p-4 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lift">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary transition group-hover:bg-primary group-hover:text-white"><Icon className="size-5" /></span>
                    <span className="text-sm leading-tight font-bold">{c.name}</span>
                  </Link>
                )
              })}
            </div>
          </section>

          {data.featured.length > 0 && (
            <Section title="Featured this week" subtitle="Hand-picked experiences worth planning around." href="/explore" className="mt-16">
              <div className="grid gap-5 md:grid-cols-3">{data.featured.map((l, i) => <Featured key={l.id} listing={l} large={i === 0} />)}</div>
            </Section>
          )}
          {data.destinations.length > 0 && (
            <Section title="Popular destinations" subtitle="Where everyone is heading next.">
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
                {data.destinations.map((d) => (
                  <Link key={d.city} href={`/search?to=${encodeURIComponent(d.city)}`} className="group relative block overflow-hidden rounded-2xl">
                    <Picture src={d.imageUrl} className="aspect-[4/5]" />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/90 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-4 text-white"><div className="font-bold">{d.city}</div><div className="text-xs text-white/75">{plural(d.trips, 'route')} from {money(d.fromPrice)}</div></div>
                  </Link>
                ))}
              </div>
            </Section>
          )}
          {data.movies.length > 0 && (
            <Section title="Trending movies" subtitle="Now showing at a cinema near you." href="/category/movies">
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">{data.movies.map((l) => <MoviePoster key={l.id} listing={l} />)}</div>
            </Section>
          )}
          {data.concerts.length > 0 && <Section title="Upcoming concerts" subtitle="Live music, from jazz rooms to open fields." href="/category/concerts"><CardGrid items={data.concerts} /></Section>}
          {data.buses.length > 0 && (
            <section className="mt-20 bg-muted py-16">
              <Section title="Popular bus routes" subtitle="Daily departures with live seat maps." href="/category/bus" className="mt-0">
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{data.buses.map((l) => <RouteCard key={l.id} listing={l} />)}</div>
              </Section>
            </section>
          )}
          {data.recommended.length > 0 && <Section title="Recommended for you" subtitle="What other people booked most recently."><CardGrid items={data.recommended} /></Section>}

          <Section title="How it works" subtitle="From idea to entry gate in four steps.">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map(([Icon, title, text], i) => (
                <div key={title} className="surface relative p-6">
                  <span className="absolute top-5 right-6 text-4xl font-extrabold text-secondary" aria-hidden>{i + 1}</span>
                  <span className="grid size-12 place-items-center rounded-2xl brand-gradient text-white"><Icon className="size-6" /></span>
                  <h3 className="mt-5 font-bold">{title}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{text}</p>
                </div>
              ))}
            </div>
          </Section>

          <section className="container-page mt-20">
            <div className="grid grid-cols-2 gap-8 rounded-3xl bg-ink p-8 text-white sm:p-12 lg:grid-cols-4">
              {[[compact(data.stats.listings), 'Live listings'], [compact(data.stats.tickets), 'Tickets issued'], [compact(data.stats.users), 'Customers'], [data.stats.rating ? data.stats.rating.toFixed(1) : 'New', 'Average rating']].map(([v, label]) => (
                <div key={label}><div className="text-3xl font-extrabold sm:text-5xl">{v}</div><div className="mt-1 text-sm text-white/70">{label}</div></div>
              ))}
            </div>
          </section>

          {data.testimonials.length > 0 && (
            <Section title="What our customers say" subtitle="Reviews left on Ticketly listings.">
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {data.testimonials.map((t) => (
                  <figure key={t.id} className="surface flex flex-col p-6">
                    <Stars value={t.rating} />
                    <blockquote className="mt-4 flex-1 leading-relaxed">{t.comment}</blockquote>
                    <figcaption className="mt-6 flex items-center gap-3">
                      <span className="grid size-10 place-items-center rounded-full bg-secondary text-sm font-bold text-primary">{initials(t.user.name)}</span>
                      <span><span className="block text-sm font-bold">{t.user.name}</span><span className="block text-xs text-muted-foreground">{t.listing.title}</span></span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </Section>
          )}
          <section className="container-page mt-20">
            <div className="flex flex-col items-start justify-between gap-6 rounded-3xl brand-gradient p-8 text-white sm:p-12 lg:flex-row lg:items-center">
              <div>
                <h2 className="text-2xl font-extrabold sm:text-3xl">Your first trip is 10% lighter</h2>
                <p className="mt-2 flex items-center gap-2 text-white/85"><ShieldCheck className="size-5 shrink-0" /> Use code WELCOME10 at checkout. One use per customer.</p>
              </div>
              <Button asChild size="lg" className="h-12 rounded-full bg-white px-8 font-bold text-primary hover:bg-white/90"><Link href="/explore">Start exploring</Link></Button>
            </div>
          </section>
        </>
      )}
    </>
  )
}
