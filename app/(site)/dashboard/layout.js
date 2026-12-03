'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Bell, LayoutDashboard, LogOut, Ticket, User } from 'lucide-react'
import { Guard } from '@/components/guard'
import { useLogout } from '@/components/site-header'
import { useAuth } from '@/hooks/use-api'
import { initials } from '@/lib/format'
import { cn } from '@/lib/utils'

const links = [
  ['/dashboard', LayoutDashboard, 'Overview'],
  ['/dashboard/bookings', Ticket, 'My bookings'],
  ['/dashboard/notifications', Bell, 'Notifications'],
  ['/dashboard/profile', User, 'Profile'],
]

function Sidebar() {
  const path = usePathname()
  const { user } = useAuth()
  const logout = useLogout()
  const item = 'flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold transition'
  return (
    <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
      <div className="surface p-3">
        <div className="hidden items-center gap-3 border-b px-3 pt-2 pb-4 lg:flex">
          <span className="grid size-11 shrink-0 place-items-center rounded-full brand-gradient font-bold text-white">{initials(user.name)}</span>
          <div className="min-w-0"><div className="truncate font-bold">{user.name}</div><div className="truncate text-xs text-muted-foreground">{user.email}</div></div>
        </div>
        <nav className="no-scrollbar flex gap-1 overflow-x-auto lg:mt-3 lg:flex-col" aria-label="Dashboard">
          {links.map(([href, Icon, label]) => {
            const active = href === '/dashboard' ? path === href : path.startsWith(href)
            return <Link key={href} href={href} aria-current={active ? 'page' : undefined} className={cn(item, active ? 'bg-primary text-white' : 'text-muted-foreground hover:bg-muted')}><Icon className="size-4.5" />{label}</Link>
          })}
          <button onClick={() => logout.mutate()} className={cn(item, 'text-muted-foreground hover:bg-muted')}><LogOut className="size-4.5" />Sign out</button>
        </nav>
      </div>
    </aside>
  )
}

export default function DashboardLayout({ children }) {
  return (
    <div className="min-h-[75vh] bg-muted">
      <Guard>
        <div className="container-page grid gap-6 py-8 lg:grid-cols-[260px_minmax(0,1fr)]"><Sidebar /><div className="min-w-0">{children}</div></div>
      </Guard>
    </div>
  )
}
