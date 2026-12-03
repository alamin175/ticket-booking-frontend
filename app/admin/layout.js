'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Armchair, BarChart3, Building2, Bus, CalendarRange, CreditCard, ExternalLink, LayoutDashboard, Mail, MapPin, Menu, RotateCcw, Route, ScanLine, Shapes, TicketPercent, Ticket, Users, Warehouse } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Guard } from '@/components/guard'
import { Logo } from '@/components/shared'
import { NotificationBell, UserMenu } from '@/components/site-header'
import { useAuth } from '@/hooks/use-api'
import { cn } from '@/lib/utils'

const groups = [
  ['Overview', [['', LayoutDashboard, 'Dashboard'], ['reports', BarChart3, 'Reports']]],
  ['Sales', [['bookings', Ticket, 'Bookings'], ['verify', ScanLine, 'Verify tickets'], ['payments', CreditCard, 'Payments'], ['refunds', RotateCcw, 'Refunds'], ['coupons', TicketPercent, 'Coupons']]],
  ['Catalogue', [['listings', CalendarRange, 'Events and listings'], ['categories', Shapes, 'Categories'], ['venues', Building2, 'Venues'], ['screens', Armchair, 'Screens and seats']]],
  ['Transport', [['stations', MapPin, 'Stations'], ['routes', Route, 'Routes'], ['operators', Warehouse, 'Operators'], ['vehicles', Bus, 'Vehicles and coaches']]],
  ['People', [['users', Users, 'Users'], ['messages', Mail, 'Messages']]],
]

function Nav({ onNavigate }) {
  const path = usePathname()
  return (
    <nav className="space-y-5 text-sm" aria-label="Admin">
      {groups.map(([title, items]) => (
        <div key={title}>
          <p className="mb-1.5 px-3 text-xs font-semibold text-white/60">{title}</p>
          {items.map(([slug, Icon, label]) => {
            const href = slug ? `/admin/${slug}` : '/admin'
            const active = slug ? path.startsWith(href) : path === href
            return <Link key={slug} href={href} onClick={onNavigate} aria-current={active ? 'page' : undefined} className={cn('flex items-center gap-3 rounded-lg px-3 py-2 font-medium transition', active ? 'bg-primary text-white' : 'text-white/75 hover:bg-white/10 hover:text-white')}><Icon className="size-4" />{label}</Link>
          })}
        </div>
      ))}
    </nav>
  )
}

function Shell({ children }) {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  return (
    <div className="min-h-screen bg-muted lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 overflow-y-auto bg-ink p-4 lg:block"><Logo light className="mb-7 px-2 pt-1" /><Nav /></aside>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-white/90 px-4 backdrop-blur sm:px-8">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild><Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu"><Menu className="size-5" /></Button></SheetTrigger>
          <SheetContent side="left" className="overflow-y-auto border-0 bg-ink p-5 text-white" aria-describedby={undefined}><SheetTitle className="text-white">Admin panel</SheetTitle><Nav onNavigate={() => setOpen(false)} /></SheetContent>
        </Sheet>
        <span className="font-bold">Admin panel</span>
        <div className="ml-auto flex items-center gap-2"><Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex"><Link href="/"><ExternalLink /> View site</Link></Button><NotificationBell /><UserMenu user={user} /></div>
      </header>
      <main className="mx-auto max-w-[1400px] p-4 sm:p-8">{children}</main>
    </div>
  )
}

export default function AdminLayout({ children }) {
  return <Guard admin><Shell>{children}</Shell></Guard>
}
