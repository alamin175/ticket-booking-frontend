'use client'
import { useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { keepPreviousData } from '@tanstack/react-query'
import { LayoutGrid, List, Search, SearchX, SlidersHorizontal, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { CardSkeletons, ListingCard, ListingRow } from '@/components/listing-card'
import { EmptyState, Field, NativeSelect, Pagination, QueryView } from '@/components/shared'
import { useApi } from '@/hooks/use-api'
import { toQuery } from '@/lib/api'
import { formatDay, money, plural, today, typeBySlug } from '@/lib/format'
import { cn } from '@/lib/utils'

const KEYS = ['q', 'category', 'city', 'from', 'to', 'date', 'minPrice', 'maxPrice', 'sort', 'page']

// All filters live in the URL, so results can be shared and the back button works.
export function Explorer({ category }) {
  const params = useSearchParams()
  const router = useRouter()
  const path = usePathname()
  const f = Object.fromEntries(KEYS.map((k) => [k, params.get(k) || '']))
  if (category) f.category = category
  const [view, setView] = useState('grid')
  const query = useApi(`/listings${toQuery({ ...f, pageSize: 12 })}`, { placeholderData: keepPreviousData })
  const { data: cities = [] } = useApi('/locations', { staleTime: 300000 })
  const { data: categories = [] } = useApi('/categories', { staleTime: 300000 })

  const go = (next) => {
    const q = { ...f, page: '', ...next }
    if (category) delete q.category
    router.push(`${path}${toQuery(q)}`, { scroll: Boolean(next.page) })
  }
  const priceLabel = f.minPrice && f.maxPrice ? `${money(f.minPrice)} to ${money(f.maxPrice)}` : f.minPrice ? `From ${money(f.minPrice)}` : `Up to ${money(f.maxPrice)}`
  const chips = [
    f.q && ['q', `“${f.q}”`],
    !category && f.category && ['category', categories.find((c) => c.slug === f.category)?.name || f.category],
    f.city && ['city', f.city],
    f.from && ['from', `From ${f.from}`],
    f.to && ['to', `To ${f.to}`],
    f.date && ['date', formatDay(`${f.date}T12:00:00+06:00`)],
    (f.minPrice || f.maxPrice) && ['price', priceLabel],
  ].filter(Boolean)
  const type = typeBySlug(f.category)
  const travel = type === 'BUS' || type === 'TRAIN' || f.from || f.to

  const citySelect = (key, label) => (
    <Field label={label} htmlFor={`filter-${key}`}>
      <NativeSelect id={`filter-${key}`} value={f[key]} onChange={(e) => go({ [key]: e.target.value })}>
        <option value="">Any city</option>
        {cities.map((c) => <option key={c}>{c}</option>)}
      </NativeSelect>
    </Field>
  )
  const filters = (
    <div className="space-y-6">
      {!category && (
        <Field label="Category">
          <div className="grid gap-1">
            {[{ slug: '', name: 'All categories' }, ...categories].map((c) => (
              <button key={c.slug} aria-pressed={f.category === c.slug} onClick={() => go({ category: c.slug, from: '', to: '' })} className={cn('flex justify-between rounded-lg px-3 py-2 text-left text-sm transition hover:bg-muted', f.category === c.slug && 'bg-secondary font-bold text-secondary-foreground hover:bg-secondary')}>
                {c.name}{c.count !== undefined && <span className="text-muted-foreground">{c.count}</span>}
              </button>
            ))}
          </div>
        </Field>
      )}
      {travel ? <>{citySelect('from', 'Leaving from')}{citySelect('to', 'Going to')}</> : citySelect('city', 'Location')}
      <Field label="Date" htmlFor="filter-date">
        <Input id="filter-date" type="date" className="h-10" min={today()} value={f.date} onChange={(e) => go({ date: e.target.value })} suppressHydrationWarning />
      </Field>
      <Field label="Price range (BDT)">
        <form
          key={`${f.minPrice}-${f.maxPrice}`}
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            const d = new FormData(e.currentTarget)
            go({ minPrice: d.get('min'), maxPrice: d.get('max') })
          }}
        >
          <Input name="min" type="number" min="0" max="1000000" placeholder="Min" aria-label="Minimum price" defaultValue={f.minPrice} />
          <Input name="max" type="number" min="0" max="1000000" placeholder="Max" aria-label="Maximum price" defaultValue={f.maxPrice} />
          <Button type="submit" variant="secondary">Go</Button>
        </form>
      </Field>
    </div>
  )

  return (
    <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
      <aside className="hidden lg:block"><div className="surface sticky top-24 p-5">{filters}</div></aside>
      <div className="min-w-0">
        <div className="flex flex-wrap gap-2">
          <form
            key={f.q}
            className="relative min-w-52 flex-1"
            role="search"
            onSubmit={(e) => {
              e.preventDefault()
              go({ q: new FormData(e.currentTarget).get('q').trim() })
            }}
          >
            <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input name="q" defaultValue={f.q} maxLength={100} className="h-11 rounded-xl pl-10" placeholder="Search titles, places, operators" aria-label="Search" />
          </form>
          <NativeSelect aria-label="Sort by" className="h-11 w-auto rounded-xl" value={f.sort || 'recommended'} onChange={(e) => go({ sort: e.target.value })}>
            <option value="recommended">Recommended</option>
            <option value="date">Soonest first</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="newest">Newly added</option>
          </NativeSelect>
          <div className="flex rounded-xl border p-1">
            {[['grid', LayoutGrid], ['list', List]].map(([v, Icon]) => (
              <button key={v} onClick={() => setView(v)} aria-pressed={view === v} aria-label={`${v} view`} className={cn('grid size-9 place-items-center rounded-lg text-muted-foreground', view === v && 'bg-secondary text-primary')}><Icon className="size-4" /></button>
            ))}
          </div>
          <Sheet>
            <SheetTrigger asChild><Button variant="outline" className="h-11 rounded-xl lg:hidden"><SlidersHorizontal /> Filters</Button></SheetTrigger>
            <SheetContent className="overflow-y-auto p-6" aria-describedby={undefined}><SheetTitle>Filters</SheetTitle>{filters}</SheetContent>
          </Sheet>
        </div>
        <div className="my-5 flex min-h-8 flex-wrap items-center gap-2">
          <span className="mr-2 text-sm text-muted-foreground" aria-live="polite">{query.data && `${plural(query.data.total, 'result')} found`}</span>
          {chips.map(([key, label]) => (
            <button key={key} onClick={() => go(key === 'price' ? { minPrice: '', maxPrice: '' } : { [key]: '' })} className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground" aria-label={`Remove filter ${label}`}>{label}<X className="size-3" /></button>
          ))}
          {chips.length > 1 && <button onClick={() => router.push(path)} className="text-xs font-semibold text-primary underline">Clear all</button>}
        </div>
        <QueryView
          query={query}
          loading={<CardSkeletons count={6} />}
          empty={<EmptyState icon={SearchX} title="No tickets match your search" action={<Button onClick={() => router.push(path)}>Clear filters</Button>}>Try another date, a wider price range or a different city.</EmptyState>}
        >
          {(data) => (
            <div className={cn('transition-opacity', query.isPlaceholderData && 'opacity-50')}>
              {view === 'grid'
                ? <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{data.items.map((l) => <ListingCard key={l.id} listing={l} />)}</div>
                : <div className="space-y-4">{data.items.map((l) => <ListingRow key={l.id} listing={l} />)}</div>}
              <Pagination page={data.page} pages={data.pages} onChange={(page) => go({ page })} />
            </div>
          )}
        </QueryView>
      </div>
    </div>
  )
}
