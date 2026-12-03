'use client'
import { useState } from 'react'
import Link from 'next/link'
import { CalendarCheck, CalendarRange, CircleX, RotateCcw, Ticket, Users, Wallet } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ShareBars, TrendArea, TrendLines } from '@/components/admin/charts'
import { NativeSelect, PageHeader, PageTitle, QueryView, Rows, StatTile, StatusBadge } from '@/components/shared'
import { useApi } from '@/hooks/use-api'
import { dayKey, METHODS, money, TYPES } from '@/lib/format'

const Panel = ({ title, hint, children }) => <section className="surface min-w-0 p-5 sm:p-6"><h2 className="font-extrabold">{title}</h2><p className="mb-4 text-xs text-muted-foreground">{hint}</p>{children}</section>

export default function AdminHome() {
  const [days, setDays] = useState(30)
  const from = dayKey(new Date().getTime() - (days - 1) * 86400000)
  const query = useApi(`/admin/overview?from=${from}`, { staleTime: 0 })
  return (
    <>
      <PageTitle>Admin dashboard</PageTitle>
      <PageHeader title="Dashboard" description="Live figures from the database."><NativeSelect className="w-auto" aria-label="Chart period" value={days} onChange={(e) => setDays(Number(e.target.value))}>{[7, 30, 90].map((d) => <option key={d} value={d}>Last {d} days</option>)}</NativeSelect></PageHeader>
      <QueryView query={query} loading={<Rows count={4} className="h-40" />}>
        {({ totals: t, ...d }) => (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 2xl:grid-cols-6">
              <StatTile icon={Wallet} label="Net revenue" value={money(t.revenue)} hint="All time, after refunds" />
              <StatTile icon={Ticket} label="Bookings" value={t.bookings.toLocaleString()} />
              <StatTile icon={Users} label="Users" value={t.users.toLocaleString()} />
              <StatTile icon={CalendarRange} label="Events and routes" value={t.listings} />
              <StatTile icon={CalendarCheck} label="Active now" value={t.active} hint="Published with dates" />
              <StatTile icon={CircleX} label="Cancelled" value={t.cancelled} />
            </div>
            {t.pendingRefunds > 0 && <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><RotateCcw className="size-5" /><span className="flex-1 font-semibold">{t.pendingRefunds} refund {t.pendingRefunds === 1 ? 'request needs' : 'requests need'} a decision</span><Button asChild size="sm" variant="outline"><Link href="/admin/refunds">Review</Link></Button></div>}
            <div className="grid gap-6 xl:grid-cols-2">
              <Panel title="Revenue trend" hint="Demo payments received per day"><TrendArea data={d.revenue} dataKey="revenue" name="Revenue" format={money} /></Panel>
              <Panel title="Booking trend" hint="By the day the booking was made"><TrendLines data={d.bookings} series={[{ key: 'confirmed', name: 'Confirmed', color: '#6C4CF1' }, { key: 'cancelled', name: 'Cancelled', color: '#E8710A', dash: '5 4' }]} /></Panel>
              <Panel title="Category distribution" hint="Revenue in this period"><ShareBars format={money} rows={d.categories.map((c) => ({ label: TYPES[c.type].label, value: c.revenue, color: TYPES[c.type].color }))} /></Panel>
              <Panel title="Payment distribution" hint="Revenue by demo payment method"><ShareBars format={money} rows={d.methods.map((m) => ({ label: METHODS[m.method], value: m.amount }))} /></Panel>
            </div>
            <section className="surface p-5 sm:p-6">
              <div className="mb-3 flex justify-between"><h2 className="font-extrabold">Latest bookings</h2><Link href="/admin/bookings" className="text-sm font-bold text-primary">View all</Link></div>
              <ul className="divide-y">{d.recent.map((b) => <li key={b.id}><Link href={`/admin/bookings/${b.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 text-sm hover:text-primary"><span className="font-mono font-semibold">{b.reference}</span><span className="min-w-40 flex-1">{b.schedule.listing.title}<span className="text-muted-foreground"> · {b.user.name}</span></span><b>{money(b.total)}</b><StatusBadge status={b.status} /></Link></li>)}</ul>
            </section>
          </div>
        )}
      </QueryView>
    </>
  )
}
