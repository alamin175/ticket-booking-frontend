import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Logo, PageTitle } from '@/components/shared'

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center p-6 text-center">
      <PageTitle>Page not found</PageTitle>
      <div>
        <Logo className="justify-center" />
        <p className="mt-10 bg-gradient-to-r from-primary to-brand-2 bg-clip-text text-8xl font-extrabold text-transparent">404</p>
        <h1 className="mt-2 text-2xl font-extrabold">This seat does not exist</h1>
        <p className="mt-2 text-muted-foreground">The page you are looking for was moved or never existed.</p>
        <Button asChild className="mt-6 rounded-full" size="lg"><Link href="/">Back to home</Link></Button>
      </div>
    </div>
  )
}
