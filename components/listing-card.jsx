import Link from 'next/link'
import { ArrowRight, Calendar, Film, MapPin } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { Picture, Rating, TypeBadge } from '@/components/shared'
import { duration, formatDate, formatTime, money, place } from '@/lib/format'

const when = (l) => l.nextSchedule && `${formatDate(l.nextSchedule.startsAt)}, ${formatTime(l.nextSchedule.startsAt)}`

export function ListingCard({ listing: l }) {
  return (
    <Link href={`/listing/${l.slug}`} className="group surface flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="relative">
        <Picture src={l.imageUrl} type={l.type} className="aspect-[16/10]" />
        <TypeBadge type={l.type} className="absolute top-3 left-3" />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 font-bold">{l.title}</h3>
          <Rating value={l.rating} />
        </div>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">{l.type === 'MOVIE' ? <Film className="size-4 shrink-0" /> : <MapPin className="size-4 shrink-0" />}<span className="line-clamp-1">{place(l)}</span></p>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground"><Calendar className="size-4 shrink-0" />{when(l) || 'No upcoming dates'}</p>
        <div className="mt-auto flex items-end justify-between pt-4">
          <div><span className="text-xs text-muted-foreground">From</span> <span className="text-lg font-extrabold">{money(l.fromPrice)}</span></div>
          <span className="grid size-9 place-items-center rounded-full bg-secondary text-primary transition group-hover:bg-primary group-hover:text-white"><ArrowRight className="size-4" /></span>
        </div>
      </div>
    </Link>
  )
}

export function ListingRow({ listing: l }) {
  return (
    <Link href={`/listing/${l.slug}`} className="group surface flex overflow-hidden transition hover:shadow-lift">
      <Picture src={l.imageUrl} type={l.type} className="w-28 shrink-0 sm:w-56" />
      <div className="flex min-w-0 flex-1 flex-col gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-primary">{l.category.name}<Rating value={l.rating} count={l.reviewCount} className="text-foreground" /></div>
          <h3 className="mt-1 truncate text-lg font-bold">{l.title}</h3>
          <p className="truncate text-sm text-muted-foreground">{l.tagline}</p>
          <p className="mt-2 text-sm text-muted-foreground">{place(l)} · {when(l)}{l.durationMin ? ` · ${duration(l.durationMin)}` : ''}</p>
        </div>
        <div className="sm:text-right"><span className="text-xs text-muted-foreground">From</span><div className="text-xl font-extrabold">{money(l.fromPrice)}</div></div>
      </div>
    </Link>
  )
}

export function MoviePoster({ listing: l }) {
  return (
    <Link href={`/listing/${l.slug}`} className="group relative block overflow-hidden rounded-2xl shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <Picture src={l.imageUrl} type={l.type} className="aspect-[2/3]" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-4 text-white">
        <div className="mb-1 flex items-center gap-2 text-xs text-white/80"><Rating value={l.rating} className="text-white" /> {l.genre}</div>
        <h3 className="text-lg leading-tight font-extrabold">{l.title}</h3>
        <p className="mt-1 text-xs text-white/70">{l.language} · {duration(l.durationMin)} · {l.ageRating}</p>
      </div>
    </Link>
  )
}

export function RouteCard({ listing: l }) {
  const s = l.nextSchedule
  return (
    <Link href={`/listing/${l.slug}`} className="group surface p-5 transition hover:-translate-y-0.5 hover:shadow-lift">
      <div className="flex items-center justify-between text-xs font-medium text-muted-foreground"><span>{s?.vehicle?.operator.name}</span><Rating value={l.rating} className="text-xs" /></div>
      <div className="mt-3 flex items-center gap-3">
        <div className="text-lg font-extrabold">{l.route.origin.city}</div>
        <div className="relative flex-1 border-t-2 border-dashed border-primary/30"><span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-card px-2 text-[11px] font-semibold text-muted-foreground">{duration(l.route.durationMin)}</span></div>
        <div className="text-lg font-extrabold">{l.route.destination.city}</div>
      </div>
      <div className="mt-4 flex items-center justify-between text-sm"><span className="text-muted-foreground">{when(l)}</span><span className="font-extrabold text-primary">{money(l.fromPrice)}</span></div>
    </Link>
  )
}

export const CardGrid = ({ items }) => (
  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{items.map((l) => <ListingCard key={l.id} listing={l} />)}</div>
)

export const CardSkeletons = ({ count = 8 }) => (
  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-busy>
    {Array.from({ length: count }, (_, i) => (
      <div key={i} className="surface overflow-hidden">
        <Skeleton className="aspect-[16/10] rounded-none" />
        <div className="space-y-3 p-4"><Skeleton className="h-5 w-3/4" /><Skeleton className="h-4 w-1/2" /><Skeleton className="h-6 w-1/3" /></div>
      </div>
    ))}
  </div>
)
