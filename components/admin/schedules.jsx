'use client'
import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { AutoForm, FormDialog } from '@/components/admin/form'
import { DataTable } from '@/components/admin/table'
import { Confirm } from '@/components/confirm'
import { EmptyState, QueryView, StatusBadge } from '@/components/shared'
import { useAction, useApi } from '@/hooks/use-api'
import { del, post, put } from '@/lib/api'
import { formatDateTime, money, plural } from '@/lib/format'
import { cn } from '@/lib/utils'

function TiersInput({ value, onChange, seated }) {
  const set = (i, patch) => onChange(value.map((t, n) => (n === i ? { ...t, ...patch } : t)))
  if (seated && !value.length) return <p className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">Choose a vehicle or screen to set a price for each seat class.</p>
  return (
    <div className="space-y-2">
      {value.map((t, i) => (
        <div key={t.id || i} className={cn('grid gap-2', seated ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-[1.2fr_1.4fr_100px_100px_36px]')}>
          <Input aria-label="Name" placeholder="Name" maxLength={40} value={t.name} disabled={seated} onChange={(e) => set(i, { name: e.target.value })} />
          {!seated && <Input aria-label="Description" placeholder="Description" maxLength={160} value={t.description || ''} onChange={(e) => set(i, { description: e.target.value })} />}
          <Input aria-label={`${t.name || 'Ticket'} price`} type="number" min="0" placeholder="Price" value={t.price} onChange={(e) => set(i, { price: e.target.value })} />
          {!seated && <Input aria-label={`${t.name || 'Ticket'} capacity`} type="number" min="1" placeholder="Capacity" value={t.capacity ?? ''} onChange={(e) => set(i, { capacity: e.target.value })} />}
          {!seated && <Button type="button" variant="ghost" size="icon" aria-label="Remove ticket type" disabled={value.length === 1} onClick={() => onChange(value.filter((_, n) => n !== i))}><Trash2 /></Button>}
        </div>
      ))}
      {!seated && <Button type="button" size="sm" variant="outline" onClick={() => onChange([...value, { name: '', price: '', capacity: '', description: '' }])}><Plus /> Add ticket type</Button>}
    </div>
  )
}

function ScheduleForm({ listing, schedule, onDone }) {
  const transport = listing.type === 'BUS' || listing.type === 'TRAIN'
  const seated = transport || listing.type === 'MOVIE'
  const owner = transport ? 'vehicleId' : 'screenId'
  const { data: owners = [] } = useApi(seated ? `/admin/${transport ? 'vehicles' : 'screens'}` : null)
  const options = owners.filter((o) => !transport || o.operator.mode === listing.type).map((o) => [o.id, transport ? `${o.operator.name}, ${o.name} (${o.registrationNo})` : `${o.venue.name}, ${o.name}`])
  const tiersFor = (id) => [...new Set(owners.find((o) => o.id === Number(id))?.sections.map((s) => s.seatClass) || [])]
  const save = useAction((body) => (schedule ? put(`/admin/schedules/${schedule.id}`, body) : post(`/admin/listings/${listing.id}/schedules`, body)), { success: 'Schedule saved', invalidate: ['/admin', '/listings', '/schedules', '/home'], onSuccess: onDone, onError: () => true })
  const fields = [
    { name: 'startsAt', label: 'Starts at (Bangladesh time)', type: 'datetime', required: true },
    { name: 'endsAt', label: 'Ends at', type: 'datetime', hint: 'Leave empty to use the listing duration' },
    ...(seated && !schedule ? [{ name: owner, label: transport ? 'Vehicle' : 'Screen', type: 'select', options, required: true, wide: true }] : []),
    {
      name: 'tiers', label: seated ? 'Price per seat class (BDT)' : 'Ticket types and prices (BDT)', type: 'custom', wide: true,
      default: seated ? [] : [{ name: 'Standard', price: '', capacity: 100, description: '' }],
      read: (s) => s.tiers.map(({ id, name, price, capacity, description }) => ({ id, name, price, capacity, description })),
      render: (v, set, values) => {
        const rows = seated && !schedule ? tiersFor(values[owner]).map((name) => v.find((t) => t.name === name) || { name, price: '' }) : v
        return <TiersInput value={rows} onChange={set} seated={seated} />
      },
    },
  ]
  return <AutoForm fields={fields} row={schedule} onSubmit={(body) => save.mutateAsync(body)} submitLabel="Save schedule" />
}

function SeatBlocker({ scheduleId }) {
  const path = `/admin/schedules/${scheduleId}/seats`
  const query = useApi(path, { staleTime: 0 })
  const toggle = useAction((id) => post(`${path}/${id}/toggle`), { invalidate: [path, '/schedules'] })
  return (
    <QueryView query={query}>
      {(seats) => [...Map.groupBy(seats, (s) => s.section)].map(([name, list]) => (
        <div key={name}>
          <p className="mb-2 text-sm font-bold">{name}</p>
          <div className="flex flex-wrap gap-1.5">
            {list.map((s) => <button key={s.id} disabled={s.state === 'HELD' || s.state === 'BOOKED'} aria-pressed={s.state === 'UNAVAILABLE'} aria-label={`Seat ${s.label}, ${s.state.toLowerCase()}`} onClick={() => toggle.mutate(s.id)} className={cn('h-8 min-w-10 rounded border px-1 text-xs font-semibold', s.state === 'AVAILABLE' ? 'border-emerald-300 bg-emerald-50' : s.state === 'UNAVAILABLE' ? 'border-rose-300 bg-rose-100 line-through' : 'bg-slate-200 text-slate-500')}>{s.label}</button>)}
          </div>
        </div>
      ))}
    </QueryView>
  )
}

export function Schedules({ listing }) {
  const [editing, setEditing] = useState(null)
  const [seatsFor, setSeatsFor] = useState(null)
  const invalidate = ['/admin', '/listings', '/schedules', '/home']
  const cancel = useAction((id) => post(`/admin/schedules/${id}/cancel`), { success: (d) => `Schedule cancelled, ${plural(d.cancelledBookings, 'booking')} refunded or released`, invalidate })
  const remove = useAction((id) => del(`/admin/schedules/${id}`), { success: 'Schedule deleted', invalidate })
  const where = (s) => (s.vehicle ? `${s.vehicle.operator.name}, ${s.vehicle.registrationNo}` : s.screen ? `${s.screen.venue.name}, ${s.screen.name}` : `${s.tiers.reduce((n, t) => n + t.taken, 0)} of ${s.tiers.reduce((n, t) => n + t.capacity, 0)} taken`)
  return (
    <section className="mt-10">
      <div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-extrabold">Schedules and prices</h2><Button onClick={() => setEditing({})}><Plus /> Add schedule</Button></div>
      {!listing.schedules.length ? <EmptyState title="No schedules yet">Add at least one schedule before publishing.</EmptyState> : (
        <DataTable rows={listing.schedules} columns={[
          { label: 'Starts', render: (s) => <span className="font-semibold">{formatDateTime(s.startsAt)}</span> },
          { label: listing.route ? 'Vehicle' : listing.type === 'MOVIE' ? 'Screen' : 'Capacity', render: where },
          { label: 'Prices', className: 'whitespace-normal', render: (s) => s.tiers.map((t) => `${t.name} ${money(t.price)}`).join(', ') },
          { label: 'Confirmed', render: (s) => s._count.bookings },
          { label: 'Status', render: (s) => <StatusBadge status={s.status} /> },
          { label: '', className: 'text-right', render: (s) => s.status === 'ACTIVE' && (
            <div className="flex justify-end gap-1">
              {s._count.seats > 0 && <Button size="sm" variant="ghost" onClick={() => setSeatsFor(s.id)}>Seats</Button>}
              <Button size="sm" variant="ghost" onClick={() => setEditing(s)}>Edit</Button>
              <Confirm title="Cancel this schedule?" description="Every open booking is cancelled, and paid bookings receive a full refund request." action="Cancel schedule" onConfirm={() => cancel.mutate(s.id)}><Button size="sm" variant="ghost">Cancel</Button></Confirm>
              <Confirm title="Delete this schedule?" description="Only schedules without bookings can be deleted." action="Delete" onConfirm={() => remove.mutate(s.id)}><Button size="sm" variant="ghost" className="text-destructive">Delete</Button></Confirm>
            </div>
          ) },
        ]} />
      )}
      <FormDialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)} title={editing?.id ? 'Edit schedule' : 'Add schedule'} wide>{editing && <ScheduleForm listing={listing} schedule={editing.id ? editing : null} onDone={() => setEditing(null)} />}</FormDialog>
      <FormDialog open={Boolean(seatsFor)} onOpenChange={(o) => !o && setSeatsFor(null)} title="Block seats" description="Select a seat to take it off sale or put it back. Held and booked seats are locked." wide>{seatsFor && <SeatBlocker scheduleId={seatsFor} />}</FormDialog>
    </section>
  )
}
