'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Bell, CalendarClock, CircleX, CreditCard, RotateCcw, Ticket } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EmptyState, PageHeader, PageTitle, Pagination, QueryView } from '@/components/shared'
import { useAction, useApi } from '@/hooks/use-api'
import { post } from '@/lib/api'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'

const ICONS = { PAYMENT: CreditCard, BOOKING: CalendarClock, TICKET: Ticket, REFUND: RotateCcw, CANCELLED: CircleX }

export default function NotificationsPage() {
  const [page, setPage] = useState(1)
  const query = useApi(`/notifications?page=${page}`, { staleTime: 0 })
  const readAll = useAction(() => post('/notifications/read-all'), { invalidate: ['/notifications'] })
  const read = useAction((id) => post(`/notifications/${id}/read`), { invalidate: ['/notifications'] })
  return (
    <>
      <PageTitle>Notifications</PageTitle>
      <PageHeader title="Notifications" description={query.data ? `${query.data.unread} unread` : undefined}><Button variant="outline" disabled={!query.data?.unread || readAll.isPending} onClick={() => readAll.mutate()}>Mark all as read</Button></PageHeader>
      <QueryView query={query} empty={<EmptyState icon={Bell} title="No notifications yet">Booking updates and reminders will appear here.</EmptyState>}>
        {(d) => (
          <>
            <div className="surface divide-y overflow-hidden">
              {d.items.map((n) => {
                const Icon = ICONS[n.type] || Bell
                return (
                  <Link key={n.id} href={n.link || '/dashboard'} onClick={() => !n.readAt && read.mutate(n.id)} className={cn('flex gap-4 p-4 transition hover:bg-muted sm:p-5', !n.readAt && 'bg-secondary/40')}>
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary"><Icon className="size-5" /></span>
                    <div className="min-w-0 flex-1"><div className="font-bold">{n.title}</div><div className="text-sm text-muted-foreground">{n.body}</div><div className="mt-1 text-xs text-muted-foreground">{formatDateTime(n.createdAt)}</div></div>
                    {!n.readAt && <span className="mt-2 size-2.5 shrink-0 rounded-full bg-primary" aria-label="Unread" role="img" />}
                  </Link>
                )
              })}
            </div>
            <Pagination page={d.page} pages={d.pages} onChange={setPage} />
          </>
        )}
      </QueryView>
    </>
  )
}
