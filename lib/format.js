import { Bus, Clapperboard, Music, PartyPopper, TrainFront } from 'lucide-react'

const timeZone = 'Asia/Dhaka'
const fmt = (options) => {
  const f = new Intl.DateTimeFormat('en-GB', { timeZone, ...options })
  return (d) => (d ? f.format(new Date(d)) : '')
}

export const formatDate = fmt({ weekday: 'short', day: 'numeric', month: 'short' })
export const formatFullDate = fmt({ weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
export const formatDay = fmt({ day: 'numeric', month: 'short', year: 'numeric' })
export const formatTime = fmt({ hour: 'numeric', minute: '2-digit', hour12: true })
export const formatDateTime = (d) => (d ? `${formatFullDate(d)}, ${formatTime(d)}` : '')
export const dayKey = (d) => new Date(new Date(d).getTime() + 6 * 3600000).toISOString().slice(0, 10)
export const today = () => dayKey(new Date())
// Values for <input type="datetime-local">, always in Bangladesh time.
export const toLocalInput = (d) => (d ? new Date(new Date(d).getTime() + 6 * 3600000).toISOString().slice(0, 16) : '')
export const fromLocalInput = (s) => (s ? new Date(`${s}:00+06:00`).toISOString() : null)

export const money = (n) => `Tk\u00a0${Number(n || 0).toLocaleString('en-US')}`
export const compact = (n) => new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n || 0)
export const duration = (m) => (m ? `${m >= 60 ? `${Math.floor(m / 60)}h` : ''}${m % 60 ? ` ${m % 60}m` : ''}`.trim() : '')
export const plural = (n, word) => `${Number(n).toLocaleString('en-US')} ${word}${n === 1 ? '' : 's'}`
export const initials = (name) => name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

export const TYPES = {
  BUS: { label: 'Bus', slug: 'bus', icon: Bus, color: '#6C4CF1' },
  TRAIN: { label: 'Train', slug: 'train', icon: TrainFront, color: '#0E9F8E' },
  MOVIE: { label: 'Movie', slug: 'movies', icon: Clapperboard, color: '#E8710A' },
  CONCERT: { label: 'Concert', slug: 'concerts', icon: Music, color: '#2F7ED8' },
  EVENT: { label: 'Event', slug: 'events', icon: PartyPopper, color: '#D6336C' },
}
export const typeBySlug = (slug) => Object.entries(TYPES).find(([, t]) => t.slug === slug)?.[0]

export const METHODS = { DEMO_CARD: 'Demo card', DEMO_MOBILE: 'Demo mobile banking', PAY_LATER: 'Pay later' }

export const place = (l) =>
  l.route ? `${l.route.origin.city} → ${l.route.destination.city}` : l.venue ? `${l.venue.name}, ${l.venue.city}` : l.city || [l.genre, l.language].filter(Boolean).join(' · ')
