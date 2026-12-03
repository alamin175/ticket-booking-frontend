'use client'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { compact, formatDay } from '@/lib/format'

const INK = '#64617a'
const GRID = '#eeecf6'
const noon = (d) => `${d}T12:00:00+06:00`
const tick = { fill: INK, fontSize: 11 }
const shortDay = (d) => formatDay(noon(d)).replace(/ \d{4}$/, '')

function Tip({ active, payload, label, format = String, isDay }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border bg-white px-3 py-2 text-xs shadow-lift">
      <div className="mb-1 font-semibold">{isDay ? formatDay(noon(label)) : label}</div>
      {payload.map((p) => <div key={p.dataKey} className="flex items-center gap-2"><span className="size-2 rounded-full" style={{ background: p.color }} /><span className="text-muted-foreground">{p.name}</span><span className="ml-auto pl-4 font-bold">{format(p.value)}</span></div>)}
    </div>
  )
}

const axes = [
  <CartesianGrid key="g" stroke={GRID} vertical={false} />,
  <XAxis key="x" dataKey="day" tickFormatter={shortDay} tick={tick} axisLine={false} tickLine={false} minTickGap={36} />,
]

export function TrendArea({ data, dataKey, name, format }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ left: -8, right: 8, top: 8 }} accessibilityLayer>
        <defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6C4CF1" stopOpacity={0.22} /><stop offset="1" stopColor="#6C4CF1" stopOpacity={0} /></linearGradient></defs>
        {axes}
        <YAxis tickFormatter={compact} tick={tick} axisLine={false} tickLine={false} />
        <Tooltip content={<Tip format={format} isDay />} cursor={{ stroke: INK, strokeDasharray: 3 }} />
        <Area type="monotone" dataKey={dataKey} name={name} stroke="#6C4CF1" strokeWidth={2} fill="url(#area)" activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2 }} isAnimationActive={false} />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function TrendLines({ data, series }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ left: -20, right: 8, top: 8 }} accessibilityLayer>
        {axes}
        <YAxis allowDecimals={false} tick={tick} axisLine={false} tickLine={false} />
        <Tooltip content={<Tip isDay />} cursor={{ stroke: INK, strokeDasharray: 3 }} />
        <Legend iconType="plainline" formatter={(v) => <span style={{ color: INK, fontSize: 12 }}>{v}</span>} />
        {series.map((s) => <Line key={s.key} type="monotone" dataKey={s.key} name={s.name} stroke={s.color} strokeWidth={2} strokeDasharray={s.dash} dot={false} activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2 }} isAnimationActive={false} />)}
      </LineChart>
    </ResponsiveContainer>
  )
}

export function Columns({ data, dataKey, name, format }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ left: -16, right: 8, top: 8 }} accessibilityLayer>
        {axes}
        <YAxis allowDecimals={false} tickFormatter={compact} tick={tick} axisLine={false} tickLine={false} />
        <Tooltip content={<Tip format={format} isDay />} cursor={{ fill: '#f6f5fb' }} />
        <Bar dataKey={dataKey} name={name} fill="#6C4CF1" radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  )
}

// Share of a whole, labelled directly so colour never carries the identity alone.
export function ShareBars({ rows, format }) {
  const total = rows.reduce((n, r) => n + r.value, 0) || 1
  const max = Math.max(1, ...rows.map((r) => r.value))
  if (!rows.length) return <p className="py-16 text-center text-sm text-muted-foreground">No payments in this period</p>
  return (
    <ul className="space-y-4 py-2">
      {rows.map((r) => (
        <li key={r.label} title={`${r.label}: ${format(r.value)} (${Math.round((r.value / total) * 100)}%)`}>
          <div className="mb-1.5 flex justify-between gap-3 text-sm"><span className="font-semibold">{r.label}</span><span><b>{format(r.value)}</b> <span className="text-muted-foreground">{Math.round((r.value / total) * 100)}%</span></span></div>
          <div className="h-3 rounded-r bg-muted"><div className="h-full rounded-r" style={{ width: `${(r.value / max) * 100}%`, background: r.color || '#6C4CF1' }} /></div>
        </li>
      ))}
    </ul>
  )
}
