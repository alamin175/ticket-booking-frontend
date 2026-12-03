'use client'
import Link from 'next/link'
import { CalendarCheck, CalendarClock, CalendarX, Ticket, Wallet } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BookingRow } from '@/components/booking-row'
import { EmptyState, PageHeader, PageTitle, QueryView, StatTile } from '@/components/shared'
import { useApi, useAuth } from '@/hooks/use-api'
import { money, TYPES } from '@/lib/format'

export default function DashboardPage() {
  const { user } = useAuth()
  const query = useApi('/dashboard', { staleTime: 0 })
  return (
    <>
      <PageTitle>Dashboard</PageTitle>
      <PageHeader title={`Hello, ${user.name.split(' ')[0]}`} description="Here is what is coming up."><Button asChild><Link href="/explore">Book tickets</Link></Button></PageHeader>
      <QueryView query={query}>
        {(d) => {
          const max = Math.max(1, ...d.spending.map((s) => s.amount))
          return (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 xl:grid-cols-5">
                <StatTile icon={Ticket} label="Total bookings" value={d.total} />
                <StatTile icon={CalendarClock} label="Upcoming" value={d.upcoming} />
                <StatTile icon={CalendarCheck} label="Completed" value={d.completed} />
                <StatTile icon={CalendarX} label="Cancelled" value={d.cancelled} />
                <StatTile icon={Wallet} label="Total spent" value={money(d.spent)} hint="After refunds" />
              </div>
              <section>
                <div className="mb-3 flex justify-between"><h2 className="text-lg font-extrabold">Next up</h2><Link href="/dashboard/bookings" className="text-sm font-bold text-primary">All bookings</Link></div>
                {d.next.length ? <div className="space-y-3">{d.next.map((b) => <BookingRow key={b.id} b={b} />)}</div> : <EmptyState icon={Ticket} title="Nothing planned yet" action={<Button asChild><Link href="/explore">Find something to do</Link></Button>}>Your upcoming trips and events will appear here.</EmptyState>}
              </section>
              {d.spending.length > 0 && (
                <section className="surface p-6">
                  <h2 className="mb-5 text-lg font-extrabold">Spending by category</h2>
                  <div className="space-y-4">
                    {d.spending.map((s) => (
                      <div key={s.type} className="grid grid-cols-[80px_1fr_80px] items-center gap-3 text-sm">
                        <span className="font-semibold">{TYPES[s.type].label}</span>
                        <div className="h-3 rounded-r bg-muted"><div className="h-full rounded-r bg-primary" style={{ width: `${(s.amount / max) * 100}%` }} /></div>
                        <span className="text-right font-bold">{money(s.amount)}</span>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )
        }}
      </QueryView>
    </>
  )
}
