import './globals.css'
import { Providers } from '@/components/providers'

export const metadata = {
  description: 'Book bus, train, movie, concert and event tickets in one place.',
  icons: { icon: '/icon.svg' },
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="min-h-screen">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
