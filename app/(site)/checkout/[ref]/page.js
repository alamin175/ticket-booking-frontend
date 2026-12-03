'use client'
import { use, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { Check, CircleCheckBig, CreditCard, FlaskConical, Hourglass, Smartphone, TicketPercent, TimerOff, X } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { BookingSummary, Countdown, itemLabel, QrTicket, TicketActions } from '@/components/booking-parts'
import { Confirm } from '@/components/confirm'
import { Guard } from '@/components/guard'
import { EmptyState, ErrorState, Field, NativeSelect, PageLoader, PageTitle, Spinner, SubmitButton } from '@/components/shared'
import { TextField } from '@/components/text-field'
import { useAction, useApi, useInvalidate } from '@/hooks/use-api'
import { useNow } from '@/hooks/use-now'
import { del, post, put } from '@/lib/api'
import { formatDateTime, money } from '@/lib/format'
import { detailsSchema } from '@/lib/schemas'
import { cn } from '@/lib/utils'

const STEPS = ['Passengers', 'Review', 'Payment', 'Tickets']

function Steps({ current }) {
  return (
    <ol className="flex items-center gap-2 sm:gap-3">
      {STEPS.map((s, i) => (
        <li key={s} aria-current={i === current ? 'step' : undefined} className="flex items-center gap-2 sm:gap-3">
          <span className={cn('grid size-8 place-items-center rounded-full text-sm font-bold', i < current ? 'bg-emerald-600 text-white' : i === current ? 'bg-primary text-white' : 'bg-white text-muted-foreground ring-1 ring-border')}>{i < current ? <Check className="size-4" /> : i + 1}</span>
          <span className={cn('hidden text-sm font-semibold md:inline', i !== current && 'text-muted-foreground')}>{s}</span>
          {i < STEPS.length - 1 && <span className="h-px w-4 bg-border sm:w-8" />}
        </li>
      ))}
    </ol>
  )
}

function Details({ b, onSaved }) {
  const { route, type } = b.schedule.listing
  const travel = type === 'BUS' || type === 'TRAIN'
  const stops = (kind) => route?.stops.filter((s) => s.kind === kind) || []
  const first = (kind, id) => String(id || stops(kind)[kind === 'BOARDING' ? 0 : stops(kind).length - 1]?.id || '')
  const form = useForm({
    resolver: zodResolver(detailsSchema(travel)),
    defaultValues: {
      contactName: b.contactName || '', contactEmail: b.contactEmail || '', contactPhone: b.contactPhone || '',
      boardingStopId: first('BOARDING', b.boardingStopId), droppingStopId: first('DROPPING', b.droppingStopId),
      passengers: b.items.map((i, n) => ({ itemId: i.id, name: i.passengerName || (n === 0 ? b.contactName || '' : ''), age: i.passengerAge === null ? '' : String(i.passengerAge), gender: i.passengerGender || '' })),
    },
  })
  const save = useAction((v) => put(`/bookings/${b.reference}/details`, v), { onSuccess: onSaved })
  const errors = form.formState.errors
  return (
    <form onSubmit={form.handleSubmit((v) => save.mutate(v))} className="space-y-6" noValidate>
      <section className="surface p-6">
        <h2 className="mb-5 text-lg font-extrabold">Contact details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField form={form} name="contactName" label="Full name" autoComplete="name" />
          <TextField form={form} name="contactPhone" label="Phone" type="tel" autoComplete="tel" placeholder="+880" />
          <TextField form={form} name="contactEmail" label="Email" type="email" autoComplete="email" className="sm:col-span-2" />
        </div>
      </section>
      {travel && (
        <section className="surface p-6">
          <h2 className="mb-5 text-lg font-extrabold">Boarding and dropping</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {[['boardingStopId', 'Boarding point', 'BOARDING'], ['droppingStopId', 'Dropping point', 'DROPPING']].map(([name, label, kind]) => stops(kind).length > 0 && (
              <Field key={name} label={label} htmlFor={name}><NativeSelect id={name} className="h-11" {...form.register(name)}>{stops(kind).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</NativeSelect></Field>
            ))}
          </div>
        </section>
      )}
      <section className="surface p-6">
        <h2 className="mb-5 text-lg font-extrabold">{travel ? 'Passengers' : 'Ticket holders'}</h2>
        <div className="space-y-6">
          {b.items.map((item, i) => (
            <div key={item.id} className="border-b pb-6 last:border-0 last:pb-0">
              <p className="mb-3 text-sm font-bold text-primary">{itemLabel(item)}</p>
              <div className={cn('grid gap-4', travel && 'sm:grid-cols-[1fr_100px_140px]')}>
                <TextField form={form} name={`passengers.${i}.name`} label="Name" />
                {travel && <TextField form={form} name={`passengers.${i}.age`} label="Age" inputMode="numeric" />}
                {travel && <Field label="Gender" htmlFor={`gender-${i}`} error={errors.passengers?.[i]?.gender?.message}><NativeSelect id={`gender-${i}`} className="h-11" aria-invalid={Boolean(errors.passengers?.[i]?.gender)} {...form.register(`passengers.${i}.gender`)}><option value="">Select</option><option>Male</option><option>Female</option><option>Other</option></NativeSelect></Field>}
              </div>
            </div>
          ))}
        </div>
      </section>
      <SubmitButton pending={save.isPending} size="lg" className="h-12 rounded-xl px-8">Continue to review</SubmitButton>
    </form>
  )
}

function Review({ b, setBooking, onBack, onNext }) {
  const [code, setCode] = useState('')
  const apply = useAction(() => post(`/bookings/${b.reference}/coupon`, { code }), { success: 'Coupon applied', onSuccess: (d) => { setBooking(d); setCode('') } })
  const remove = useAction(() => del(`/bookings/${b.reference}/coupon`), { onSuccess: setBooking })
  const line = (label, value) => value && <div className="flex justify-between gap-4 text-sm"><dt className="text-muted-foreground">{label}</dt><dd className="text-right font-semibold">{value}</dd></div>
  return (
    <div className="space-y-6">
      <section className="surface p-6">
        <div className="mb-4 flex justify-between"><h2 className="text-lg font-extrabold">Review your booking</h2><button className="text-sm font-semibold text-primary" onClick={onBack}>Edit details</button></div>
        <dl className="space-y-2.5">{line('Contact', b.contactName)}{line('Email', b.contactEmail)}{line('Phone', b.contactPhone)}{line('Boarding', b.boardingStop?.name)}{line('Dropping', b.droppingStop?.name)}</dl>
        <ul className="mt-5 divide-y border-t">{b.items.map((i) => <li key={i.id} className="flex justify-between gap-4 py-3 text-sm"><span className="font-semibold">{i.passengerName}</span><span className="text-right text-muted-foreground">{itemLabel(i)}{i.passengerAge !== null && `, ${i.passengerAge} yrs`}</span></li>)}</ul>
      </section>
      <section className="surface p-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold"><TicketPercent className="size-5 text-primary" /> Coupon</h2>
        {b.coupon ? (
          <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800"><span><b>{b.coupon.code}</b> saves you {money(b.discount)}</span><button aria-label="Remove coupon" onClick={() => remove.mutate()} disabled={remove.isPending}><X className="size-4" /></button></div>
        ) : (
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); apply.mutate() }}><Input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Try WELCOME10" aria-label="Coupon code" maxLength={40} className="h-11" /><SubmitButton variant="secondary" className="h-11" pending={apply.isPending} disabled={!code.trim() || apply.isPending}>Apply</SubmitButton></form>
        )}
      </section>
      <div className="flex gap-3"><Button variant="outline" size="lg" className="h-12 rounded-xl" onClick={onBack}>Back</Button><Button size="lg" className="h-12 rounded-xl px-8" onClick={onNext}>Continue to payment</Button></div>
    </div>
  )
}

const OPTIONS = [
  { id: 'DEMO_CARD', label: 'Demo card', icon: CreditCard, items: [['card-success', 'Demo Visa •••• 4242', 'Payment succeeds'], ['card-declined', 'Demo Visa •••• 0002', 'Declined by issuer'], ['card-insufficient', 'Demo Mastercard •••• 9995', 'Insufficient funds']] },
  { id: 'DEMO_MOBILE', label: 'Demo mobile banking', icon: Smartphone, items: [['wallet-success', 'Demo wallet 01700-000001', 'Payment succeeds'], ['wallet-failed', 'Demo wallet 01700-000002', 'Request times out']] },
  { id: 'PAY_LATER', label: 'Pay later', icon: Hourglass, items: [] },
]
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

function Payment({ b, reload, onBack }) {
  const [method, setMethod] = useState('DEMO_CARD')
  const [instrument, setInstrument] = useState('card-success')
  const [failure, setFailure] = useState('')
  const router = useRouter()
  const option = OPTIONS.find((o) => o.id === method)
  const pay = useAction(
    async () => {
      setFailure('')
      const later = method === 'PAY_LATER'
      const started = await post(`/bookings/${b.reference}/payments`, { instrument: later ? 'pay-later' : instrument, idempotencyKey: crypto.randomUUID() })
      if (later) return started
      await wait(1400) // lets the demo gateway screen be seen
      return post(`/payments/${started.txnRef}/confirm`)
    },
    {
      onSuccess: async (p) => {
        if (p.method === 'PAY_LATER') {
          toast.success('Seats reserved. Pay before the deadline to get your tickets.')
          router.push(`/dashboard/bookings/${b.reference}`)
        } else if (p.status === 'FAILED') setFailure(p.failureReason)
        await reload()
      },
      onError: (e) => { setFailure(e.message); reload(); return true },
    },
  )
  return (
    <div className="space-y-6">
      <div className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><FlaskConical className="size-5 shrink-0" /><p><b>Demonstration payment.</b> No real money moves and no card information is collected. Pick an instrument to simulate its outcome.</p></div>
      <section className="surface relative overflow-hidden p-6">
        {pay.isPending && <div className="absolute inset-0 z-10 grid place-items-center bg-white/95 text-center" role="status"><div><Spinner className="mx-auto size-10 text-primary" /><p className="mt-4 font-bold">Contacting the demo gateway</p><p className="text-sm text-muted-foreground">Please keep this page open</p></div></div>}
        <h2 className="mb-5 text-lg font-extrabold">Payment method</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {OPTIONS.map(({ id, label, icon: Icon, items }) => {
            const off = id === 'PAY_LATER' && !b.payLaterAvailable
            return <button key={id} disabled={off} aria-pressed={method === id} onClick={() => { setMethod(id); setFailure(''); if (items.length) setInstrument(items[0][0]) }} className={cn('flex items-center gap-3 rounded-2xl border-2 p-4 text-left text-sm font-bold transition disabled:opacity-45', method === id ? 'border-primary bg-secondary' : 'hover:border-primary/40')}><Icon className="size-5 shrink-0 text-primary" /><span>{label}{off && <span className="block text-xs font-normal text-muted-foreground">Not available for this booking</span>}</span></button>
          })}
        </div>
        {method === 'PAY_LATER' ? <p className="mt-6 rounded-xl bg-muted p-4 text-sm">We will hold your seats for up to 12 hours. Tickets are issued once you pay. If you do not pay in time, the seats are released automatically.</p> : (
          <fieldset className="mt-6 space-y-2">
            <legend className="sr-only">Demo instrument</legend>
            {option.items.map(([id, label, outcome]) => (
              <label key={id} className={cn('flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition', instrument === id ? 'border-primary bg-secondary/40' : 'hover:bg-muted')}>
                <input type="radio" name="instrument" className="size-4 accent-primary" checked={instrument === id} onChange={() => setInstrument(id)} />
                <span className="flex-1 font-mono text-sm font-semibold">{label}</span><span className="text-xs text-muted-foreground">{outcome}</span>
              </label>
            ))}
          </fieldset>
        )}
        {failure && <div role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"><b>Payment failed.</b> {failure}. Your seats stay reserved while the timer runs, so you can try again.</div>}
      </section>
      <div className="flex gap-3"><Button variant="outline" size="lg" className="h-12 rounded-xl" onClick={onBack}>Back</Button><Button size="lg" className="h-12 rounded-xl px-8" onClick={() => pay.mutate()} disabled={pay.isPending}>{method === 'PAY_LATER' ? 'Reserve and pay later' : `Pay ${money(b.total)} (demo)`}</Button></div>
    </div>
  )
}

function Success({ b }) {
  const payment = b.payments.find((p) => p.status === 'SUCCESS')
  return (
    <div className="container-page max-w-4xl! py-10">
      <div className="surface mb-8 p-8 text-center">
        <CircleCheckBig className="mx-auto size-16 animate-in text-emerald-600 zoom-in-50 duration-500" />
        <h1 className="mt-4 text-3xl font-extrabold">Booking confirmed</h1>
        <p className="mt-2 text-muted-foreground">Booking ID <b className="text-foreground">{b.reference}</b>. Your tickets are ready.</p>
        {payment && <p className="mt-1 text-sm text-muted-foreground">Demo transaction {payment.txnRef} for {money(payment.amount)}</p>}
        <div className="mt-6 flex flex-wrap justify-center gap-2"><TicketActions b={b} /><Button asChild variant="outline"><Link href="/dashboard/bookings">My bookings</Link></Button></div>
      </div>
      <div className="print-area space-y-6">{b.items.map((i) => i.ticket && <QrTicket key={i.id} b={b} item={i} />)}</div>
    </div>
  )
}

function Checkout({ reference }) {
  const path = `/bookings/${reference}`
  const query = useApi(path, { staleTime: 0 })
  const client = useQueryClient()
  const refresh = useInvalidate()
  const router = useRouter()
  const now = useNow()
  const [step, setStepState] = useState(null)
  const setStep = (n) => {
    setStepState(n)
    window.scrollTo({ top: 0 })
  }
  const cancel = useAction(() => post(`${path}/cancel`), { success: 'Reservation cancelled', invalidate: ['/bookings', '/schedules', '/dashboard'], onSuccess: (b) => router.push(`/listing/${b.schedule.listing.slug}`) })
  if (query.isPending) return <PageLoader />
  if (query.isError) return <div className="container-page py-16"><ErrorState error={query.error} onRetry={query.refetch} /></div>
  const b = query.data
  if (b.status === 'CONFIRMED') return <Success b={b} />
  const expired = b.status === 'PENDING' && now > 0 && new Date(b.expiresAt) <= now
  if (b.status !== 'PENDING' || expired) {
    return (
      <div className="container-page py-16">
        <EmptyState icon={TimerOff} title={expired || b.status === 'EXPIRED' ? 'Your reservation expired' : 'This booking was cancelled'} action={<Button asChild><Link href={`/listing/${b.schedule.listing.slug}`}>Choose again</Link></Button>}>The seats have been released for other customers.</EmptyState>
      </div>
    )
  }
  const setBooking = (d) => client.setQueryData([path], d)
  const reload = async () => {
    await query.refetch()
    refresh('/bookings?', '/dashboard', '/notifications', '/schedules')
  }
  const complete = b.contactPhone && b.items.every((i) => i.passengerName)
  const current = step ?? (complete ? 1 : 0)
  return (
    <div className="container-page py-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4"><Steps current={current} /><Countdown until={b.expiresAt} /></div>
      <h1 className="sr-only">Checkout</h1>
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0">
          {current === 0 && <Details b={b} onSaved={(d) => { setBooking(d); setStep(1) }} />}
          {current === 1 && <Review b={b} setBooking={setBooking} onBack={() => setStep(0)} onNext={() => setStep(2)} />}
          {current === 2 && <Payment b={b} reload={reload} onBack={() => setStep(1)} />}
        </div>
        <aside>
          <div className="sticky top-24">
            <BookingSummary b={b}>
              <p className="mt-4 text-xs text-muted-foreground">Reserved until {formatDateTime(b.expiresAt)}</p>
              <Confirm title="Cancel this reservation?" description="Your seats will be released immediately." action="Cancel reservation" onConfirm={() => cancel.mutate()}><Button variant="ghost" size="sm" className="mt-3 w-full text-destructive" disabled={cancel.isPending}>Cancel reservation</Button></Confirm>
            </BookingSummary>
          </div>
        </aside>
      </div>
    </div>
  )
}

export default function CheckoutPage({ params }) {
  const { ref } = use(params)
  return <div className="min-h-[70vh] bg-muted"><PageTitle>Checkout</PageTitle><Guard><Checkout reference={ref} /></Guard></div>
}
