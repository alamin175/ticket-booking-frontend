'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeftRight, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useApi } from '@/hooks/use-api'
import { toQuery } from '@/lib/api'
import { today, TYPES } from '@/lib/format'
import { cn } from '@/lib/utils'

const box = 'block rounded-xl border border-input bg-white px-4 py-2 transition focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/20'
const control = 'w-full bg-transparent text-sm font-semibold outline-none'

export function SearchBox() {
  const [type, setType] = useState('BUS')
  const [f, setF] = useState({ q: '', from: '', to: '', city: '', date: '' })
  const { data: cities = [] } = useApi('/locations', { staleTime: 300000 })
  const router = useRouter()
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }))
  const travel = type === 'BUS' || type === 'TRAIN'

  const submit = (e) => {
    e.preventDefault()
    const fields = travel ? { from: f.from, to: f.to } : { q: f.q.trim(), city: f.city }
    router.push(`/search${toQuery({ category: TYPES[type].slug, ...fields, date: f.date })}`)
  }
  const citySelect = (k, label) => (
    <label className={box}>
      <span className="block text-[11px] font-semibold text-muted-foreground">{label}</span>
      <select aria-label={label} className={control} value={f[k]} onChange={set(k)}>
        <option value="">Any city</option>
        {cities.map((c) => <option key={c}>{c}</option>)}
      </select>
    </label>
  )
  return (
    <div className="rounded-3xl bg-white p-3 text-foreground shadow-lift sm:p-5">
      <div className="no-scrollbar mb-4 flex gap-1 overflow-x-auto" role="group" aria-label="Ticket type">
        {Object.entries(TYPES).map(([key, { icon: Icon, label }]) => (
          <button key={key} type="button" aria-pressed={type === key} onClick={() => setType(key)} className={cn('flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-muted-foreground transition hover:bg-muted', type === key && 'bg-secondary text-secondary-foreground hover:bg-secondary')}>
            <Icon className="size-4" /> {label}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className={cn('grid gap-3', travel ? 'lg:grid-cols-[1fr_auto_1fr_1fr_auto]' : 'lg:grid-cols-[1.6fr_1fr_1fr_auto]')}>
        {travel ? (
          <>
            {citySelect('from', 'From')}
            <button type="button" aria-label="Swap cities" onClick={() => setF((s) => ({ ...s, from: s.to, to: s.from }))} className="mx-auto grid size-10 place-items-center self-center rounded-full border text-primary transition hover:bg-secondary max-lg:rotate-90"><ArrowLeftRight className="size-4" /></button>
            {citySelect('to', 'To')}
          </>
        ) : (
          <>
            <label className={box}>
              <span className="block text-[11px] font-semibold text-muted-foreground">What are you looking for?</span>
              <input className={control} value={f.q} onChange={set('q')} maxLength={100} placeholder={`Search ${TYPES[type].label.toLowerCase()}s`} />
            </label>
            {citySelect('city', 'City')}
          </>
        )}
        <label className={box}>
          <span className="block text-[11px] font-semibold text-muted-foreground">Date</span>
          <input type="date" className={control} min={today()} value={f.date} onChange={set('date')} suppressHydrationWarning />
        </label>
        <Button type="submit" size="lg" className="h-auto min-h-13 rounded-xl brand-gradient px-8 text-base font-bold"><Search className="size-5" /> Search</Button>
      </form>
    </div>
  )
}
