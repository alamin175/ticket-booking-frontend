import { SiteFooter, SiteHeader } from '@/components/site-header'

export default function SiteLayout({ children }) {
  return (
    <>
      <SiteHeader />
      <main className="min-h-[70vh]">{children}</main>
      <SiteFooter />
    </>
  )
}
