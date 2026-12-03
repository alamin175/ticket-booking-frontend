import { ProsePage } from '@/components/prose-page'

const sections = [
  ['About this service', 'Ticketly is a university demonstration project. Operators, films, artists and events shown here are fictional, and tickets do not grant travel or entry anywhere.'],
  ['Accounts', 'You are responsible for keeping your password private and for activity on your account. Administrators may deactivate accounts that misuse the service.'],
  ['Reservations', 'Seats are held for a limited time while you check out. If the time runs out before payment, the seats are released automatically. You can book up to eight tickets at once.'],
  ['Payments', 'Every payment is simulated. No real money moves and no card or wallet information is collected.'],
  ['Cancellations and refunds', 'You can cancel before the start time. Refunds are 100% at 48 hours or more, 75% at 24 hours or more, 50% at 6 hours or more, and none after that. A booking with a used ticket cannot be cancelled. Refunds are simulated and reviewed by an administrator.'],
  ['Tickets', 'Each QR code admits one person once. Copies of a ticket that has already been scanned will be refused.'],
  ['Coupons', 'Coupons have an expiry date, a usage limit and a limit per customer. They cannot be combined or exchanged for cash.'],
]

export default function TermsPage() {
  return <ProsePage title="Terms and conditions" intro="The rules for using Ticketly, in plain language." sections={sections} />
}
