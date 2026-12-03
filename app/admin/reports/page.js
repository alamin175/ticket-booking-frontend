'use client'
import { useState } from 'react'
import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Columns, ShareBars, TrendArea, TrendLines } from '@/components/admin/charts'
import { DataTable } from '@/components/admin/table'
import { EmptyState, Field, PageHeader, PageTitle, QueryView, StatusBadge } from '@/components/shared'
import { useAction, useApi } from '@/hooks/use-api'
import { download } from '@/lib/api'
import { dayKey, formatDay, METHODS, money, today, TYPES } from '@/lib/format'
import { cn } from '@/lib/utils'

const day = { label: 'Day', render: (r) => formatDay(`${r.day}T12:00:00+06:00`) }
const num = (key, label) => ({ label, className: 'text-right', render: (r) => r[key].toLocaleString('en-US') })
const cash = (key, label) => ({ label, className: 'text-right', render: (r) => money(r[key]) })
const type = { label: 'Category', render: (r) => TYPES[r.type].label }

const REPORTS = {
  revenue: { label: 'Revenue', columns: [day, num('payments', 'Payments'), cash('revenue', 'Revenue'), cash('refunds', 'Refunds'), cash('net', 'Net')], chart: (r) => <TrendArea data={r} dataKey="net" name="Net revenue" format={money} />, totals: [['revenue', 'Revenue', money], ['refunds', 'Refunds', money], ['net', 'Net revenue', money]] },
  bookings: { label: 'Bookings', columns: [day, num('total', 'Total'), num('confirmed', 'Confirmed'), num('cancelled', 'Cancelled'), num('expired', 'Expired'), num('pending', 'Pending')], chart: (r) => <TrendLines data={r} series={[{ key: 'confirmed', name: 'Confirmed', color: '#6C4CF1' }, { key: 'cancelled', name: 'Cancelled', color: '#E8710A', dash: '5 4' }]} />, totals: [['total', 'Bookings', String], ['confirmed', 'Confirmed', String], ['cancelled', 'Cancelled', String]] },
  popular: { label: 'Popular events', columns: [{ label: 'Listing', render: (r) => <b>{r.title}</b> }, type, num('bookings', 'Bookings'), num('tickets', 'Tickets'), cash('sales', 'Sales')], chart: (r) => <ShareBars format={String} rows={r.slice(0, 8).map((x) => ({ label: x.title, value: x.tickets }))} />, totals: [['tickets', 'Tickets', String], ['sales', 'Sales', money]] },
  tickets: { label: 'Ticket sales', columns: [type, { label: 'Ticket type', render: (r) => r.tier }, num('sold', 'Sold'), num('used', 'Used'), cash('sales', 'Sales')], chart: (r) => <ShareBars format={String} rows={r.slice(0, 8).map((x) => ({ label: `${TYPES[x.type].label}: ${x.tier}`, value: x.sold }))} />, totals: [['sold', 'Sold', String], ['used', 'Used', String], ['sales', 'Sales', money]] },
  payments: { label: 'Payments', columns: [day, { label: 'Transaction', render: (r) => <span className="font-mono text-xs">{r.transaction}</span> }, { label: 'Booking', render: (r) => r.booking }, { label: 'Customer', render: (r) => r.customer }, { label: 'Method', render: (r) => METHODS[r.method] }, { label: 'Status', render: (r) => <StatusBadge status={r.status} /> }, cash('amount', 'Amount')] },
  users: { label: 'User registrations', columns: [day, num('registrations', 'Registrations')], chart: (r) => <Columns data={r} dataKey="registrations" name="Registrations" />, totals: [['registrations', 'Registrations', String]] },
}

export default function ReportsPage() {
  const [name, setName] = useState('revenue')
  const [range, setRange] = useState(() => ({ from: dayKey(new Date().getTime() - 29 * 86400000), to: today() }))
  const [all, setAll] = useState(false)
  const path = `/admin/reports/${name}?from=${range.from}&to=${range.to}`
  const query = useApi(path, { staleTime: 0 })
  const csv = useAction(() => download(`${path}&format=csv`, `ticketly-${name}-${range.from}-to-${range.to}.csv`), { success: 'Report downloaded' })
  const preset = (days) => setRange({ from: dayKey(new Date().getTime() - (days - 1) * 86400000), to: today() })
  const report = REPORTS[name]
  const daily = ['revenue', 'bookings', 'users'].includes(name)
  return (
    <>
      <PageTitle>Reports</PageTitle>
      <PageHeader title="Reports" description="Filter by date and export to CSV."><Button disabled={csv.isPending} onClick={() => csv.mutate()}><Download /> Export CSV</Button></PageHeader>
      <div className="surface mb-5 flex flex-wrap items-end gap-3 p-4">
        <Field label="From" htmlFor="from"><Input id="from" type="date" className="h-10" value={range.from} onChange={(e) => e.target.value && setRange({ ...range, from: e.target.value })} /></Field>
        <Field label="To" htmlFor="to"><Input id="to" type="date" className="h-10" value={range.to} onChange={(e) => e.target.value && setRange({ ...range, to: e.target.value })} /></Field>
        {[7, 30, 90, 365].map((d) => <Button key={d} variant="outline" className="h-10" onClick={() => preset(d)}>{d === 365 ? '1 year' : `${d} days`}</Button>)}
      </div>
      <div className="no-scrollbar mb-5 flex gap-1 overflow-x-auto" role="group" aria-label="Report">{Object.entries(REPORTS).map(([k, r]) => <button key={k} aria-pressed={name === k} onClick={() => { setName(k); setAll(false) }} className={cn('shrink-0 rounded-full px-4 py-2 text-sm font-semibold', name === k ? 'bg-primary text-white' : 'bg-white text-muted-foreground ring-1 ring-border')}>{r.label}</button>)}</div>
      <QueryView key={name} query={query}>
        {({ rows }) => {
          if (!rows.length) return <EmptyState title="No data in this period">Choose a wider date range.</EmptyState>
          const ordered = daily ? [...rows].reverse() : rows
          return (
            <div className="space-y-5">
              {report.totals && <div className="grid gap-4 sm:grid-cols-3">{report.totals.map(([k, label, f]) => <div key={k} className="surface p-5"><div className="text-sm text-muted-foreground">{label}</div><div className="text-2xl font-extrabold">{f(rows.reduce((n, r) => n + r[k], 0))}</div></div>)}</div>}
              {report.chart && <section className="surface p-6">{report.chart(rows)}</section>}
              <DataTable rows={all ? ordered : ordered.slice(0, 25)} rowKey={daily ? 'day' : name === 'payments' ? 'transaction' : 'id'} columns={report.columns} />
              {ordered.length > 25 && !all && <div className="text-center"><Button variant="outline" onClick={() => setAll(true)}>Show all {ordered.length} rows</Button></div>}
            </div>
          )
        }}
      </QueryView>
    </>
  )
}
