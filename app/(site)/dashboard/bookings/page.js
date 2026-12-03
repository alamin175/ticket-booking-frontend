'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Search, Ticket } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { BookingRow } from '@/components/booking-row'
import { EmptyState, PageHeader, PageTitle, Pagination, QueryView, Rows } from '@/components/shared'
import { useApi } from '@/hooks/use-api'
import { toQuery } from '@/lib/api'
import { cn } from '@/lib/utils'

const FILTERS = ['all', 'upcoming', 'pending', 'completed', 'cancelled']

export default function BookingsPage() {
  const [f, setF] = useState({ filter: 'all', q: '', page: 1 })
  const query = useApi(`/bookings${toQuery(f)}`, { staleTime: 0 })
  return (
    <>
      <PageTitle>My bookings</PageTitle>
      <PageHeader title="My bookings" description="Tickets, payments and refunds in one place." />
      <div className="mb-5 flex flex-wrap gap-3">
        <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-xl bg-white p-1 ring-1 ring-border" role="group" aria-label="Filter bookings">
          {FILTERS.map((x) => <button key={x} aria-pressed={f.filter === x} onClick={() => setF({ ...f, filter: x, page: 1 })} className={cn('rounded-lg px-3.5 py-1.5 text-sm font-semibold capitalize', f.filter === x ? 'bg-primary text-white' : 'text-muted-foreground')}>{x}</button>)}
        </div>
        <div className="relative min-w-48 flex-1"><Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="h-11 bg-white pl-9" maxLength={80} value={f.q} onChange={(e) => setF({ ...f, q: e.target.value, page: 1 })} placeholder="Search by title or booking ID" aria-label="Search bookings" /></div>
      </div>
      <QueryView query={query} loading={<Rows className="h-28" />} empty={<EmptyState icon={Ticket} title="No bookings here" action={<Button asChild><Link href="/explore">Explore tickets</Link></Button>}>Bookings matching this filter will appear here.</EmptyState>}>
        {(d) => <><div className="space-y-3">{d.items.map((b) => <BookingRow key={b.id} b={b} />)}</div><Pagination page={d.page} pages={d.pages} onChange={(page) => setF({ ...f, page })} /></>}
      </QueryView>
    </>
  )
}
