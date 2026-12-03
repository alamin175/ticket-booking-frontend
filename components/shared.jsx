'use client'
import Link from 'next/link'
import { AlertTriangle, ChevronLeft, ChevronRight, Inbox, Loader2, Star, Ticket } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { TYPES } from '@/lib/format'

export const PageTitle = ({ children }) => <title>{`${children} | Ticketly`}</title>

export function Logo({ light, className }) {
  return (
    <Link href="/" className={cn('flex items-center gap-2.5', className)} aria-label="Ticketly home">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icon.svg" alt="" className="size-9" />
      <span className={cn('text-xl font-extrabold tracking-tight', light ? 'text-white' : 'text-ink')}>Ticketly</span>
    </Link>
  )
}

// Images come from local uploads; a missing one falls back to a branded tile.
export function Picture({ src, alt = '', type, className }) {
  const Icon = TYPES[type]?.icon || Ticket
  return (
    <div className={cn('relative overflow-hidden brand-gradient', className)}>
      <Icon className="absolute inset-0 m-auto size-10 text-white/50" aria-hidden />
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} loading="lazy" className="relative size-full object-cover transition-transform duration-700 group-hover:scale-105" />
      )}
    </div>
  )
}

const TONES = {
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  amber: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  red: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  gray: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  violet: 'bg-secondary text-secondary-foreground ring-primary/20',
}
const STATUS_TONE = {
  CONFIRMED: 'green', SUCCESS: 'green', VALID: 'green', PUBLISHED: 'green', ACTIVE: 'green', PROCESSED: 'green',
  PENDING: 'amber', DRAFT: 'amber',
  CANCELLED: 'red', FAILED: 'red', REJECTED: 'red', INACTIVE: 'red',
  REFUNDED: 'violet', ADMIN: 'violet', USED: 'violet',
}

export function Pill({ tone = 'gray', className, children }) {
  return <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset', TONES[tone], className)}>{children}</span>
}

export const StatusBadge = ({ status }) => <Pill tone={STATUS_TONE[status]}>{status.charAt(0) + status.slice(1).toLowerCase()}</Pill>

export function TypeBadge({ type, className }) {
  const { icon: Icon, label } = TYPES[type]
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-ink shadow-sm', className)}>
      <Icon className="size-3.5 text-primary" /> {label}
    </span>
  )
}

export function Rating({ value, count, className }) {
  if (!value) return null
  return (
    <span className={cn('inline-flex items-center gap-1 text-sm font-semibold', className)}>
      <Star className="size-4 fill-amber-400 text-amber-400" aria-hidden />
      <span className="sr-only">Rated</span>
      {value.toFixed(1)}
      {count !== undefined && <span className="font-normal text-muted-foreground">({count})</span>}
    </span>
  )
}

export const Stars = ({ value }) => (
  <span className="inline-flex" aria-label={`${value} out of 5 stars`} role="img">
    {[1, 2, 3, 4, 5].map((n) => (
      <Star key={n} className={cn('size-4', n <= value ? 'fill-amber-400 text-amber-400' : 'text-slate-300')} />
    ))}
  </span>
)

export function EmptyState({ icon: Icon = Inbox, title, children, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-muted/40 px-6 py-16 text-center">
      <div className="mb-4 grid size-14 place-items-center rounded-2xl bg-secondary text-primary"><Icon className="size-7" /></div>
      <h3 className="text-lg font-bold">{title}</h3>
      {children && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function ErrorState({ error, onRetry }) {
  return (
    <div role="alert" className="flex flex-col items-center justify-center rounded-2xl border border-rose-100 bg-rose-50/50 px-6 py-16 text-center">
      <div className="mb-4 grid size-14 place-items-center rounded-2xl bg-rose-100 text-rose-600"><AlertTriangle className="size-7" /></div>
      <h3 className="text-lg font-bold">We could not load this</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{error?.message || 'Please try again in a moment.'}</p>
      {onRetry && <Button className="mt-5" variant="outline" onClick={() => onRetry()}>Try again</Button>}
    </div>
  )
}

export const Spinner = ({ className }) => <Loader2 className={cn('size-5 animate-spin', className)} aria-label="Loading" />

export const PageLoader = () => (
  <div className="grid min-h-[50vh] place-items-center text-primary"><Spinner className="size-8" /></div>
)

export const Rows = ({ count = 5, className = 'h-14' }) => (
  <div className="space-y-3" aria-busy>{Array.from({ length: count }, (_, i) => <Skeleton key={i} className={cn('w-full rounded-xl', className)} />)}</div>
)

// Renders the loading, error and empty states of a query so pages only handle the success case.
export function QueryView({ query, loading, empty, children }) {
  if (query.isPending) return loading || <Rows />
  if (query.isError) return <ErrorState error={query.error} onRetry={query.refetch} />
  if (empty && (query.data.items ?? query.data).length === 0) return empty
  return children(query.data)
}

export function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null
  const shown = [...new Set([1, page - 1, page, page + 1, pages])].filter((p) => p >= 1 && p <= pages)
  return (
    <nav className="mt-8 flex items-center justify-center gap-1.5" aria-label="Pagination">
      <Button variant="outline" size="icon" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Previous page"><ChevronLeft /></Button>
      {shown.map((p, i) => (
        <span key={p} className="flex items-center gap-1.5">
          {i > 0 && p - shown[i - 1] > 1 && <span className="px-1 text-muted-foreground">…</span>}
          <Button variant={p === page ? 'default' : 'ghost'} size="icon" aria-current={p === page ? 'page' : undefined} onClick={() => onChange(p)}>{p}</Button>
        </span>
      ))}
      <Button variant="outline" size="icon" disabled={page >= pages} onClick={() => onChange(page + 1)} aria-label="Next page"><ChevronRight /></Button>
    </nav>
  )
}

export function NativeSelect({ className, children, ...props }) {
  return (
    <select
      className={cn('h-10 w-full rounded-lg border border-input bg-white px-3 text-sm shadow-xs outline-none transition focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/30 disabled:opacity-50 aria-invalid:border-destructive', className)}
      {...props}
    >
      {children}
    </select>
  )
}

export function Field({ label, htmlFor, error, hint, className, children }) {
  return (
    <div className={cn('space-y-1.5', className)}>
      {label && <label htmlFor={htmlFor} className="text-sm font-semibold">{label}</label>}
      {children}
      {error ? <p role="alert" className="text-xs font-medium text-destructive">{error}</p> : hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

export function SubmitButton({ pending, children, ...props }) {
  return (
    <Button type="submit" disabled={pending} {...props}>
      {pending && <Spinner className="size-4" />} {children}
    </Button>
  )
}

export function PageHeader({ title, description, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  )
}

export function StatTile({ icon: Icon, label, value, hint }) {
  return (
    <div className="surface p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-muted-foreground">{label}</span>
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-secondary text-primary"><Icon className="size-4.5" /></span>
      </div>
      <div className="mt-2 text-2xl font-extrabold tracking-tight">{value}</div>
      {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
    </div>
  )
}
