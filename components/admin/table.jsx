'use client'
import { useState } from 'react'
import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { EmptyState, NativeSelect, Pagination, QueryView, Rows } from '@/components/shared'

// columns: [{ label, render(row), className }]
export function DataTable({ columns, rows, rowKey = 'id' }) {
  return (
    <div className="surface overflow-hidden">
      <Table>
        <TableHeader className="bg-muted/60"><TableRow>{columns.map((c, i) => <TableHead key={i} className={c.className}>{c.label}</TableHead>)}</TableRow></TableHeader>
        <TableBody>
          {rows.map((r, i) => <TableRow key={r[rowKey] ?? i}>{columns.map((c, j) => <TableCell key={j} className={c.className}>{c.render(r)}</TableCell>)}</TableRow>)}
        </TableBody>
      </Table>
    </div>
  )
}

export function QueryTable({ query, columns, onPage, empty = 'Nothing here yet' }) {
  return (
    <QueryView query={query} loading={<Rows />} empty={<EmptyState title={empty} />}>
      {(d) => <><DataTable columns={columns} rows={d.items ?? d} />{d.pages && <Pagination page={d.page} pages={d.pages} onChange={onPage} />}</>}
    </QueryView>
  )
}

// State for a filtered, paginated list. Changing any filter returns to page one.
export function useFilters(initial) {
  const [f, setF] = useState({ ...initial, page: 1 })
  return [f, (next) => setF((s) => ({ ...s, page: 1, ...next }))]
}

export function FilterBar({ f, set, search, selects = [], children }) {
  return (
    <div className="mb-5 flex flex-wrap gap-3">
      {search && <div className="relative min-w-56 flex-1"><Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="h-10 bg-white pl-9" value={f.q} maxLength={100} onChange={(e) => set({ q: e.target.value })} placeholder={search} aria-label={search} /></div>}
      {selects.map(([key, label, options]) => <NativeSelect key={key} className="w-auto" value={f[key]} onChange={(e) => set({ [key]: e.target.value })} aria-label={label}><option value="">{label}</option>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</NativeSelect>)}
      {children}
    </div>
  )
}

const cap = (s) => s.charAt(0) + s.slice(1).toLowerCase()
export const statusOptions = (...list) => list.map((s) => [s, cap(s)])
