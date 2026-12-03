'use client'
import { Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { money } from '@/lib/format'
import { cn } from '@/lib/utils'

const ZONES = ['#6C4CF1', '#0E9F8E', '#E8710A', '#2F7ED8', '#D6336C']

function Stepper({ label, value, max, onChange }) {
  return (
    <div className="flex items-center gap-2">
      <Button variant="outline" size="icon" className="rounded-full" aria-label={`Remove one ${label}`} disabled={!value} onClick={() => onChange(value - 1)}><Minus /></Button>
      <span className="w-7 text-center text-lg font-extrabold" aria-live="polite">{value}</span>
      <Button variant="outline" size="icon" className="rounded-full" aria-label={`Add one ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}><Plus /></Button>
    </div>
  )
}

// Concert floor plan: each ticket category is a band further from the stage.
function ZoneMap({ tiers, quantities, onPick }) {
  const step = 250 / tiers.length
  return (
    <svg viewBox="0 0 480 350" className="mx-auto w-full max-w-xl" role="group" aria-label="Venue zones">
      <path d="M120 10 H360 L335 62 H145 Z" fill="#17122f" />
      <text x="240" y="43" textAnchor="middle" fill="#fff" fontSize="16" fontWeight="800">STAGE</text>
      {tiers.map((t, i) => {
        const y = 78 + i * step
        const inset = (k) => 130 - ((y + k - 78) / 250) * 115
        const soldOut = t.capacity - t.taken <= 0
        const pick = () => !soldOut && onPick(t)
        return (
          <g key={t.id} role="button" tabIndex={soldOut ? -1 : 0} aria-disabled={soldOut} aria-label={`${t.name}, ${money(t.price)}${soldOut ? ', sold out' : ', add one ticket'}`} onClick={pick} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick() } }} className="group outline-none">
            <path d={`M${inset(0)} ${y} H${480 - inset(0)} L${480 - inset(step - 8)} ${y + step - 8} H${inset(step - 8)} Z`} fill={soldOut ? '#cbd5e1' : ZONES[i % ZONES.length]} fillOpacity={quantities[t.id] ? 1 : 0.82} stroke={quantities[t.id] ? '#17122f' : 'transparent'} strokeWidth="4" strokeLinejoin="round" className="transition group-hover:[fill-opacity:1] group-focus-visible:[stroke:#17122f]" />
            <text x="240" y={y + step / 2 - 6} textAnchor="middle" fill="#fff" fontSize="15" fontWeight="800">{t.name}{quantities[t.id] ? ` × ${quantities[t.id]}` : ''}</text>
            <text x="240" y={y + step / 2 + 12} textAnchor="middle" fill="#fff" fontSize="12">{soldOut ? 'Sold out' : money(t.price)}</text>
          </g>
        )
      })}
    </svg>
  )
}

export function TierPicker({ schedule, quantities, onChange, limit }) {
  const { tiers, listing } = schedule
  const total = tiers.reduce((n, t) => n + (quantities[t.id] || 0), 0)
  const maxFor = (t) => Math.min(t.capacity - t.taken, (quantities[t.id] || 0) + limit - total)
  return (
    <div>
      {listing.type === 'CONCERT' && (
        <div className="mb-8">
          <ZoneMap tiers={tiers} quantities={quantities} onPick={(t) => (quantities[t.id] || 0) < maxFor(t) && onChange(t.id, (quantities[t.id] || 0) + 1)} />
          <p className="mt-3 text-center text-xs text-muted-foreground">Select a zone to add a ticket.</p>
        </div>
      )}
      <div className="space-y-3">
        {tiers.map((t, i) => {
          const left = t.capacity - t.taken
          return (
            <div key={t.id} className={cn('flex flex-wrap items-center gap-4 rounded-2xl border-2 p-4 transition', quantities[t.id] ? 'border-primary bg-secondary/40' : 'border-border')}>
              {listing.type === 'CONCERT' && <span className="h-11 w-1.5 rounded-full" style={{ background: ZONES[i % ZONES.length] }} />}
              <div className="min-w-40 flex-1">
                <div className="font-bold">{t.name}</div>
                {t.description && <div className="text-sm text-muted-foreground">{t.description}</div>}
                <div className={cn('mt-0.5 text-xs font-semibold', left > 20 ? 'text-emerald-700' : left > 0 ? 'text-amber-700' : 'text-rose-700')}>{left > 20 ? 'Available' : left > 0 ? `Only ${left} left` : 'Sold out'}</div>
              </div>
              <div className="text-lg font-extrabold">{money(t.price)}</div>
              <Stepper label={t.name} value={quantities[t.id] || 0} max={maxFor(t)} onChange={(v) => onChange(t.id, v)} />
            </div>
          )
        })}
      </div>
    </div>
  )
}
