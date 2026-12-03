'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { Bell, LayoutDashboard, LogOut, Menu, ShieldCheck, Ticket, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Logo, Rows } from '@/components/shared'
import { useAction, useApi, useAuth } from '@/hooks/use-api'
import { post } from '@/lib/api'
import { formatDateTime, initials, TYPES } from '@/lib/format'
import { cn } from '@/lib/utils'

export function useLogout() {
  const client = useQueryClient()
  const router = useRouter()
  return useAction(() => post('/auth/logout'), {
    success: 'Signed out',
    onSuccess: () => {
      client.clear()
      router.push('/')
    },
  })
}

export function NotificationBell() {
  const { data, isPending } = useApi('/notifications?pageSize=6', { refetchInterval: 30000 })
  const [open, setOpen] = useState(false)
  const read = useAction((n) => post(`/notifications/${n.id}/read`), { invalidate: ['/notifications'] })
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative rounded-full" aria-label={`Notifications, ${data?.unread || 0} unread`}>
          <Bell className="size-5" />
          {data?.unread > 0 && <span className="absolute -top-0.5 -right-0.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">{data.unread > 9 ? '9+' : data.unread}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-88 max-w-[calc(100vw-2rem)] p-0">
        <div className="border-b px-4 py-3 font-bold">Notifications</div>
        <div className="max-h-96 overflow-y-auto">
          {isPending && <div className="p-4"><Rows count={3} /></div>}
          {data?.items.length === 0 && <p className="px-4 py-10 text-center text-sm text-muted-foreground">Nothing here yet</p>}
          {data?.items.map((n) => (
            <Link
              key={n.id}
              href={n.link || '/dashboard/notifications'}
              onClick={() => {
                setOpen(false)
                if (!n.readAt) read.mutate(n)
              }}
              className={cn('block border-b px-4 py-3 transition hover:bg-muted', !n.readAt && 'bg-secondary/50')}
            >
              <div className="text-sm font-semibold">{n.title}</div>
              <div className="line-clamp-2 text-xs text-muted-foreground">{n.body}</div>
              <div className="mt-1 text-[11px] text-muted-foreground">{formatDateTime(n.createdAt)}</div>
            </Link>
          ))}
        </div>
        <Link href="/dashboard/notifications" onClick={() => setOpen(false)} className="block px-4 py-3 text-center text-sm font-semibold text-primary hover:bg-muted">View all</Link>
      </PopoverContent>
    </Popover>
  )
}

export function UserMenu({ user }) {
  const logout = useLogout()
  const item = (href, Icon, label) => (
    <DropdownMenuItem asChild><Link href={href}><Icon /> {label}</Link></DropdownMenuItem>
  )
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="grid size-9 place-items-center rounded-full brand-gradient text-xs font-bold text-white" aria-label="Account menu">{initials(user.name)}</button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel>
          <div className="truncate">{user.name}</div>
          <div className="truncate text-xs font-normal text-muted-foreground">{user.email}</div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {user.role === 'ADMIN' && item('/admin', ShieldCheck, 'Admin panel')}
        {item('/dashboard', LayoutDashboard, 'Dashboard')}
        {item('/dashboard/bookings', Ticket, 'My bookings')}
        {item('/dashboard/profile', User, 'Profile')}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => logout.mutate()}><LogOut /> Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const links = [{ href: '/explore', label: 'Explore' }, ...Object.values(TYPES).map((t) => ({ href: `/category/${t.slug}`, label: t.label }))]

export function SiteHeader() {
  const { user, isPending } = useAuth()
  const path = usePathname()
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-40 border-b bg-white/85 backdrop-blur-lg">
      <div className="container-page flex h-16 items-center gap-4">
        <Logo />
        <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="Main">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={cn('rounded-full px-3.5 py-2 text-sm font-semibold text-muted-foreground transition hover:bg-muted hover:text-foreground', path === l.href && 'bg-secondary text-secondary-foreground')}>{l.label}</Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {isPending ? <div className="size-9 animate-pulse rounded-full bg-muted" /> : user ? (
            <><NotificationBell /><UserMenu user={user} /></>
          ) : (
            <>
              <Button asChild variant="ghost" className="hidden sm:inline-flex"><Link href="/login">Sign in</Link></Button>
              <Button asChild className="rounded-full"><Link href="/register">Get started</Link></Button>
            </>
          )}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild><Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu"><Menu className="size-5" /></Button></SheetTrigger>
            <SheetContent className="p-6" aria-describedby={undefined}>
              <SheetTitle>Menu</SheetTitle>
              <nav className="grid gap-1" aria-label="Mobile">
                {[...links, { href: '/about', label: 'About' }, { href: '/faq', label: 'FAQ' }, { href: '/contact', label: 'Contact' }, ...(user ? [] : [{ href: '/login', label: 'Sign in' }])].map((l) => (
                  <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 font-semibold hover:bg-muted">{l.label}</Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}

export function SiteFooter() {
  const groups = [
    ['Book', Object.values(TYPES).map((t) => [`${t.label} tickets`, `/category/${t.slug}`])],
    ['Company', [['About us', '/about'], ['Contact', '/contact'], ['FAQ', '/faq']]],
    ['Account', [['My bookings', '/dashboard/bookings'], ['Profile', '/dashboard/profile'], ['Create account', '/register']]],
    ['Legal', [['Terms and conditions', '/terms'], ['Privacy policy', '/privacy']]],
  ]
  return (
    <footer className="mt-24 bg-ink text-white/70">
      <div className="container-page grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-[1.6fr_repeat(4,1fr)]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed">Bus, train, movie, concert and event tickets in one calm, reliable place.</p>
        </div>
        {groups.map(([title, items]) => (
          <div key={title}>
            <h4 className="mb-4 text-sm font-bold text-white">{title}</h4>
            <ul className="space-y-2.5 text-sm">
              {items.map(([label, href]) => <li key={href}><Link href={href} className="transition hover:text-white">{label}</Link></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-wrap justify-between gap-2 py-6 text-xs">
          <span>Ticketly, a university project.</span>
          <span>All payments are simulated. All operators, films and events are fictional.</span>
        </div>
      </div>
    </footer>
  )
}
