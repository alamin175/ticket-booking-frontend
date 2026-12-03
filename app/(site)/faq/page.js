import Link from 'next/link'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { PageHero } from '@/components/prose-page'

const groups = [
  ['Booking', [
    ['How long are my seats held?', 'You have 10 minutes after choosing seats. A countdown is shown during checkout, and the seats are released if it reaches zero.'],
    ['How many tickets can I book at once?', 'Up to eight per booking.'],
    ['Can two people book the same seat?', 'No. Seats are locked in the database while a booking is made, so only one request can succeed.'],
    ['Can I change my seats?', 'Before paying, go back and choose again: the new selection replaces the old one. After paying, cancel the booking and book again.'],
  ]],
  ['Payment', [
    ['Is this real money?', 'No. All payments are simulated and clearly labelled as demonstrations.'],
    ['What is pay later?', 'For buses, trains, concerts and events starting in 24 hours or more, you can reserve now and pay within 12 hours, and at least 6 hours before the start.'],
    ['My demo payment failed. What now?', 'Your seats stay reserved until the countdown ends, so choose another demo instrument and try again.'],
    ['How do coupons work?', 'Enter one code during the review step. Codes can have a minimum spend, an expiry date and usage limits.'],
  ]],
  ['Tickets and refunds', [
    ['Where are my tickets?', 'Open My bookings in your dashboard to view the QR codes, download a PDF or print them.'],
    ['Does everyone need their own QR code?', 'Yes. Each passenger gets a ticket with a unique code that can be scanned once.'],
    ['How much will I get back if I cancel?', '100% at 48 hours or more before the start, 75% at 24 hours, 50% at 6 hours, and nothing after that.'],
    ['What if the organiser cancels?', 'You receive a full refund automatically requested for you, and a notification.'],
  ]],
]

export default function FaqPage() {
  return (
    <>
      <PageHero title="Frequently asked questions">Quick answers about booking, payment and tickets.</PageHero>
      <div className="container-page max-w-3xl! space-y-12 py-14">
        {groups.map(([title, items]) => (
          <section key={title}>
            <h2 className="mb-2 text-2xl font-extrabold">{title}</h2>
            <Accordion type="single" collapsible>
              {items.map(([q, a]) => (
                <AccordionItem key={q} value={q}>
                  <AccordionTrigger className="text-base font-semibold">{q}</AccordionTrigger>
                  <AccordionContent className="text-base leading-relaxed text-muted-foreground">{a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
        ))}
        <div className="surface flex flex-wrap items-center justify-between gap-4 p-6"><span className="font-bold">Still have a question?</span><Button asChild><Link href="/contact">Contact us</Link></Button></div>
      </div>
    </>
  )
}
