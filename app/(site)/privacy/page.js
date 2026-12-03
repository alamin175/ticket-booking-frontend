import { ProsePage } from '@/components/prose-page'

const sections = [
  ['What we store', 'Your name, email, optional phone number and city, your bookings, passenger details, simulated payments, reviews, notifications and messages sent through the contact form.'],
  ['Where it is stored', 'Everything is kept in a PostgreSQL database on the computer running Ticketly. Nothing is sent to third-party services.'],
  ['Passwords', 'Passwords are hashed with bcrypt and cannot be read by anyone, including administrators. Password reset links work once and expire after 30 minutes.'],
  ['Cookies and browser storage', 'One HTTP-only cookie keeps you signed in. Your current seat choice is kept in session storage until you close the tab. There are no tracking or advertising cookies.'],
  ['Payment information', 'We never ask for real card or wallet details. Payment options are fixed demonstration instruments.'],
  ['Who can see your data', 'You and Ticketly administrators. Your name is shown next to reviews you publish.'],
  ['Your choices', 'You can edit your profile and turn off email updates and event reminders from your dashboard at any time.'],
]

export default function PrivacyPage() {
  return <ProsePage title="Privacy policy" intro="What we keep, why we keep it and who can see it." sections={sections} />
}
