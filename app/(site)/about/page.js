import Link from 'next/link'
import { Armchair, Lock, QrCode, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHero } from '@/components/prose-page'
import { Picture } from '@/components/shared'

const values = [
  [Armchair, 'The seat you pick is yours', 'Row locks and unique constraints in PostgreSQL make double booking impossible, even when hundreds of people click at once.'],
  [Lock, 'Security by default', 'Hashed passwords, HTTP-only sessions, validated input and rate limits protect every request.'],
  [QrCode, 'Tickets you can trust', 'Every QR code is cryptographically signed and can be used exactly once.'],
  [RefreshCw, 'Fair cancellations', 'Clear refund rules, visible before you book and tracked until the refund is settled.'],
]

export default function AboutPage() {
  return (
    <>
      <PageHero title="About Ticketly">One place to book the journey, the film and the night out.</PageHero>
      <div className="container-page grid items-center gap-12 py-16 lg:grid-cols-2">
        <div>
          <h2 className="text-3xl font-extrabold">Why we built it</h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">Planning a weekend often means a bus site, a cinema app and an event page, each with its own account and its own idea of a ticket. Ticketly brings them together without forcing them to look the same: a bus has boarding points, a train has coaches, a film has showtimes and a concert has zones.</p>
          <p className="mt-4 leading-relaxed text-muted-foreground">It is a full-stack university project built with Next.js, Express, Prisma and PostgreSQL, and it runs entirely on free, open-source software.</p>
          <Button asChild size="lg" className="mt-8 rounded-full"><Link href="/explore">Explore tickets</Link></Button>
        </div>
        <Picture src="/uploads/seed/festival.jpg" alt="Crowd at an outdoor festival" className="aspect-[4/3] rounded-3xl" />
      </div>
      <div className="container-page grid gap-5 sm:grid-cols-2">
        {values.map(([Icon, title, text]) => (
          <div key={title} className="surface p-7"><span className="grid size-12 place-items-center rounded-2xl brand-gradient text-white"><Icon className="size-6" /></span><h3 className="mt-5 text-lg font-bold">{title}</h3><p className="mt-2 text-muted-foreground">{text}</p></div>
        ))}
      </div>
    </>
  )
}
