'use client'
import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { money } from '@/lib/format'

// One accent per seat class; state is also shown by fill, icon and label, never colour alone.
const CLASS_STYLE = [
  'border-violet-400 bg-violet-50 text-violet-800 hover:bg-violet-200',
  'border-teal-500 bg-teal-50 text-teal-800 hover:bg-teal-200',
  'border-amber-500 bg-amber-50 text-amber-900 hover:bg-amber-200',
  'border-sky-500 bg-sky-50 text-sky-800 hover:bg-sky-200',
]
const STATE_LABEL = { AVAILABLE: 'available', HELD: 'reserved', BOOKED: 'booked', UNAVAILABLE: 'unavailable' }

function Seat({ seat, tier, tone, selected, onToggle, small }) {
  // Seats in the visitor's own unpaid hold stay selectable: booking again replaces that hold.
  const free = seat.state === 'AVAILABLE' || seat.mine
  return (
    <button
      type="button"
      disabled={!free}
      aria-pressed={selected}
      aria-label={`Seat ${seat.label}, ${tier.name}, ${money(tier.price)}, ${selected ? 'selected' : STATE_LABEL[seat.state]}`}
      title={`${seat.label} · ${tier.name} · ${money(tier.price)}${free ? '' : ` · ${STATE_LABEL[seat.state]}`}`}
      onClick={() => onToggle(seat)}
      className={cn(
        'grid shrink-0 place-items-center rounded-t-lg rounded-b-sm border-2 border-b-4 text-[10px] font-bold transition outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60',
        small ? 'size-8 sm:size-9' : 'size-10 sm:size-11',
        selected ? 'scale-105 border-primary bg-primary text-white'
          : free ? tone
          : seat.state === 'HELD' ? 'border-orange-300 bg-orange-100 text-orange-500'
          : seat.state === 'BOOKED' ? 'border-slate-300 bg-slate-300 text-slate-500'
          : 'border-dashed border-slate-200 bg-white text-slate-300',
      )}
    >
      {selected ? <Check className="size-4" /> : seat.state === 'UNAVAILABLE' ? <X className="size-3.5" /> : seat.label}
    </button>
  )
}

function Grid({ section, tiers, toneOf, selected, onToggle, small }) {
  const at = new Map(section.seats.map((s) => [`${s.row}:${s.col}`, s]))
  return (
    <div className="mx-auto w-max space-y-2">
      {Array.from({ length: section.rows }, (_, row) => (
        <div key={row} className="flex gap-1.5">
          {Array.from({ length: section.cols }, (_, col) => {
            const seat = at.get(`${row}:${col}`)
            return (
              <div key={col} className={cn(section.aisles.includes(col + 1) && 'mr-6')}>
                {seat ? <Seat seat={seat} tier={tiers.get(seat.tierId)} tone={toneOf(seat.tierId)} selected={selected.has(seat.id)} onToggle={onToggle} small={small} /> : <div className={small ? 'size-8 sm:size-9' : 'size-10 sm:size-11'} />}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}

export function SeatMap({ schedule, selected, onToggle }) {
  const { listing, sections, tiers } = schedule
  const tierMap = new Map(tiers.map((t) => [t.id, t]))
  const toneOf = (id) => CLASS_STYLE[tiers.findIndex((t) => t.id === id) % CLASS_STYLE.length]
  const [coach, setCoach] = useState(sections[0]?.id)
  const shared = { tiers: tierMap, toneOf, selected, onToggle }
  const free = (s) => s.seats.filter((x) => x.state === 'AVAILABLE').length
  const active = sections.find((s) => s.id === coach) || sections[0]

  return (
    <div>
      <div className="mb-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs font-medium">
        {tiers.map((t) => <span key={t.id} className="flex items-center gap-2"><span className={cn('size-4 rounded border-2', toneOf(t.id))} />{t.name} {money(t.price)}</span>)}
        <span className="flex items-center gap-2"><span className="grid size-4 place-items-center rounded bg-primary text-white"><Check className="size-3" /></span>Selected</span>
        <span className="flex items-center gap-2"><span className="size-4 rounded border-2 border-orange-300 bg-orange-100" />Reserved</span>
        <span className="flex items-center gap-2"><span className="size-4 rounded bg-slate-300" />Booked</span>
        <span className="flex items-center gap-2"><span className="grid size-4 place-items-center rounded border-2 border-dashed border-slate-300 text-slate-400"><X className="size-3" /></span>Unavailable</span>
      </div>

      {listing.type === 'TRAIN' && (
        <div className="mb-6 flex flex-wrap justify-center gap-2" role="group" aria-label="Choose a coach">
          {sections.map((s) => (
            <button key={s.id} aria-pressed={s.id === active.id} onClick={() => setCoach(s.id)} className={cn('rounded-xl border-2 px-4 py-2 text-left transition', s.id === active.id ? 'border-primary bg-secondary' : 'hover:border-primary/40')}>
              <div className="text-sm font-bold">{s.name}</div>
              <div className="text-xs text-muted-foreground">{s.seatClass} · {free(s)} free</div>
            </button>
          ))}
        </div>
      )}

      <div className="overflow-x-auto pb-4">
        {listing.type === 'MOVIE' ? (
          <div className="mx-auto w-max min-w-full space-y-8">
            <div className="mx-auto w-full max-w-xl">
              <div className="h-3 rounded-t-[100%] brand-gradient shadow-[0_16px_40px_4px_rgb(108_76_241/0.35)]" />
              <p className="mt-4 text-center text-xs font-semibold text-muted-foreground">All eyes this way: screen</p>
            </div>
            {sections.map((s) => <div key={s.id}><p className="mb-3 text-center text-xs font-semibold text-muted-foreground">{s.name} · {s.seatClass}</p><Grid section={s} {...shared} small /></div>)}
          </div>
        ) : listing.type === 'TRAIN' ? (
          <div className="mx-auto w-max rounded-2xl border-4 border-slate-200 bg-white px-6 py-5">
            <div className="mb-5 flex justify-between border-b pb-3 text-xs font-semibold text-muted-foreground"><span>Door</span><span>{active.name}</span><span>Door</span></div>
            <Grid section={active} {...shared} />
          </div>
        ) : (
          <div className="mx-auto w-max rounded-t-[3rem] rounded-b-2xl border-4 border-slate-200 bg-white px-7 pt-6 pb-7">
            <div className="mb-5 flex items-center justify-between gap-16 border-b pb-4">
              <span className="text-xs font-semibold text-muted-foreground">Door</span>
              <span className="grid size-10 place-items-center rounded-full border-4 border-slate-300" title="Driver"><span className="size-2 rounded-full bg-slate-400" /></span>
            </div>
            {sections.map((s) => <div key={s.id} className="mt-4 first:mt-0">{sections.length > 1 && <p className="mb-2 text-center text-xs font-semibold">{s.name}</p>}<Grid section={s} {...shared} /></div>)}
          </div>
        )}
      </div>
    </div>
  )
}
