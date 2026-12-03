import { Suspense } from 'react'
import { Logo, PageLoader, Picture } from '@/components/shared'

export default function AuthLayout({ children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Logo />
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <Suspense fallback={<PageLoader />}>{children}</Suspense>
        </main>
      </div>
      <div className="relative hidden bg-ink lg:block">
        <Picture src="/uploads/seed/hearts.jpg" className="absolute! inset-0 opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-primary/30 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-14 text-white">
          <p className="max-w-md text-4xl leading-tight font-extrabold">The good seats are waiting for you.</p>
          <p className="mt-4 max-w-md text-white/80">Buses, trains, films and live nights, all on one ticket.</p>
        </div>
      </div>
    </div>
  )
}
