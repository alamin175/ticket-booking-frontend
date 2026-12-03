'use client'
import { Pill, StatusBadge } from '@/components/shared'
import { ResourcePage, SectionsInput, StopsInput } from '@/components/admin/form'
import { useApi } from '@/hooks/use-api'
import { duration, formatDay, money, plural, TYPES } from '@/lib/format'

const MODES = [['BUS', 'Bus'], ['TRAIN', 'Train']]
const VENUE_TYPES = [['CINEMA', 'Cinema'], ['CONCERT_HALL', 'Concert venue'], ['EVENT_SPACE', 'Event space']]
const image = { name: 'imageUrl', label: 'Image', type: 'image', wide: true }
const bold = (v) => <span className="font-semibold">{v}</span>
const mode = { label: 'Type', render: (r) => <Pill>{TYPES[r.mode].label}</Pill> }
const seats = (r) => plural(r.sections.reduce((n, s) => n + s.rows * s.cols, 0), 'seat')
const sectionsField = (text) => ({
  name: 'sections', label: 'Seat layout', type: 'custom', wide: true, hint: text,
  default: [{ name: 'Main', seatClass: 'Economy', rows: 10, cols: 4, aisles: [2] }],
  read: (r) => r.sections.map(({ id, name, seatClass, rows, cols, aisles }) => ({ id, name, seatClass, rows, cols, aisles })),
  render: (v, set) => <SectionsInput value={v} onChange={set} />,
})

export const StationsAdmin = () => (
  <ResourcePage title="Stations" singular="Station" description="Bus terminals and railway stations." path="/admin/stations"
    fields={[{ name: 'name', label: 'Name', required: true, maxLength: 80 }, { name: 'city', label: 'City', required: true, maxLength: 60 }, { name: 'mode', label: 'Type', type: 'select', options: MODES, required: true }]}
    columns={[{ label: 'Name', render: (r) => bold(r.name) }, { label: 'City', render: (r) => r.city }, mode]} />
)

export const OperatorsAdmin = () => (
  <ResourcePage title="Operators" singular="Operator" description="Companies that run buses and trains." path="/admin/operators"
    fields={[{ name: 'name', label: 'Name', required: true, maxLength: 80 }, { name: 'mode', label: 'Type', type: 'select', options: MODES, required: true }, { name: 'phone', label: 'Phone', maxLength: 30 }]}
    columns={[{ label: 'Name', render: (r) => bold(r.name) }, mode, { label: 'Phone', render: (r) => r.phone || 'Not set' }, { label: 'Fleet', render: (r) => plural(r._count.vehicles, 'vehicle') }]} />
)

export function RoutesAdmin() {
  const { data: stations = [] } = useApi('/admin/stations')
  const options = (v) => stations.filter((s) => s.mode === v.mode).map((s) => [s.id, `${s.name}, ${s.city}`])
  return (
    <ResourcePage title="Routes" singular="Route" description="Connections between stations, with boarding and dropping points." path="/admin/routes" wide
      fields={[
        { name: 'mode', label: 'Type', type: 'select', options: MODES, required: true, wide: true },
        { name: 'originId', label: 'Origin', type: 'select', options, required: true },
        { name: 'destinationId', label: 'Destination', type: 'select', options, required: true },
        { name: 'distanceKm', label: 'Distance (km)', type: 'number', required: true },
        { name: 'durationMin', label: 'Duration (minutes)', type: 'number', required: true },
        { name: 'stops', label: 'Boarding and dropping points', type: 'custom', wide: true, default: [], read: (r) => r.stops.map(({ kind, name, offsetMin }) => ({ kind, name, offsetMin })), render: (v, set) => <StopsInput value={v} onChange={set} /> },
      ]}
      columns={[{ label: 'Route', render: (r) => bold(`${r.origin.name} → ${r.destination.name}`) }, mode, { label: 'Distance', render: (r) => `${r.distanceKm} km` }, { label: 'Duration', render: (r) => duration(r.durationMin) }, { label: 'Stops', render: (r) => r.stops.length }]} />
  )
}

export function VehiclesAdmin() {
  const { data: operators = [] } = useApi('/admin/operators')
  return (
    <ResourcePage title="Vehicles and coaches" singular="Vehicle" description="Buses, trains and their seat layouts. Layouts lock once a schedule uses them." path="/admin/vehicles" wide
      fields={[
        { name: 'operatorId', label: 'Operator', type: 'select', required: true, options: operators.map((o) => [o.id, `${o.name} (${TYPES[o.mode].label})`]) },
        { name: 'name', label: 'Model or name', required: true, maxLength: 80 },
        { name: 'registrationNo', label: 'Registration number', required: true, maxLength: 40 },
        { name: 'amenities', label: 'Amenities', hint: 'Separate with commas', read: (r) => r.amenities.join(', '), write: (v) => v.split(',').map((s) => s.trim()).filter(Boolean) },
        sectionsField('Add one section per bus deck or train coach.'),
      ]}
      columns={[{ label: 'Vehicle', render: (r) => <div>{bold(r.name)}<div className="text-xs text-muted-foreground">{r.registrationNo}</div></div> }, { label: 'Operator', render: (r) => r.operator.name }, { label: 'Type', render: (r) => <Pill>{TYPES[r.operator.mode].label}</Pill> }, { label: 'Layout', render: (r) => `${plural(r.sections.length, 'section')}, ${seats(r)}` }, { label: 'Schedules', render: (r) => r._count.schedules }]} />
  )
}

export const VenuesAdmin = () => (
  <ResourcePage title="Venues" singular="Venue" description="Cinemas, concert venues and event spaces." path="/admin/venues"
    fields={[{ name: 'name', label: 'Name', required: true, maxLength: 100 }, { name: 'type', label: 'Type', type: 'select', options: VENUE_TYPES, required: true }, { name: 'city', label: 'City', required: true, maxLength: 60 }, { name: 'address', label: 'Address', required: true, maxLength: 200 }, image]}
    columns={[{ label: 'Venue', render: (r) => bold(r.name) }, { label: 'Type', render: (r) => <Pill>{VENUE_TYPES.find(([v]) => v === r.type)[1]}</Pill> }, { label: 'Address', render: (r) => `${r.address}, ${r.city}` }, { label: 'Screens', render: (r) => r.screens.length }]} />
)

export function ScreensAdmin() {
  const { data: venues = [] } = useApi('/admin/venues')
  return (
    <ResourcePage title="Screens and seats" singular="Screen" description="Cinema halls and their seat layouts." path="/admin/screens" wide
      fields={[{ name: 'venueId', label: 'Cinema', type: 'select', required: true, options: venues.filter((v) => v.type === 'CINEMA').map((v) => [v.id, `${v.name}, ${v.city}`]) }, { name: 'name', label: 'Screen name', required: true, maxLength: 60 }, sectionsField('Sections are listed from the front of the hall to the back.')]}
      columns={[{ label: 'Screen', render: (r) => bold(r.name) }, { label: 'Cinema', render: (r) => `${r.venue.name}, ${r.venue.city}` }, { label: 'Layout', render: (r) => `${plural(r.sections.length, 'section')}, ${seats(r)}` }, { label: 'Showtimes', render: (r) => r._count.schedules }]} />
  )
}

export const CategoriesAdmin = () => (
  <ResourcePage title="Categories" singular="Category" description="Names, descriptions and banners of the five booking categories." path="/admin/categories" canCreate={false} canDelete={false}
    fields={[{ name: 'name', label: 'Name', required: true, maxLength: 60, wide: true }, { name: 'description', label: 'Description', type: 'textarea', required: true, wide: true }, image]}
    columns={[{ label: 'Category', render: (r) => bold(r.name) }, { label: 'Description', className: 'whitespace-normal max-w-md', render: (r) => r.description }, { label: 'Listings', render: (r) => r._count.listings }]} />
)

export const CouponsAdmin = () => (
  <ResourcePage title="Coupons" singular="Coupon" description="Discount codes with limits that are enforced on the server." path="/admin/coupons"
    fields={[
      { name: 'code', label: 'Code', required: true, maxLength: 30 },
      { name: 'type', label: 'Discount type', type: 'select', required: true, options: [['PERCENTAGE', 'Percentage'], ['FIXED', 'Fixed amount']] },
      { name: 'value', label: 'Value', type: 'number', required: true, hint: 'Percent, or BDT for a fixed amount' },
      { name: 'maxDiscount', label: 'Maximum discount (BDT)', type: 'number', hint: 'Leave empty for no cap' },
      { name: 'minPurchase', label: 'Minimum purchase (BDT)', type: 'number', default: 0 },
      { name: 'usageLimit', label: 'Total usage limit', type: 'number', hint: 'Leave empty for unlimited' },
      { name: 'perUserLimit', label: 'Uses per customer', type: 'number', default: 1 },
      { name: 'expiresAt', label: 'Expires at', type: 'datetime' },
      { name: 'description', label: 'Description', wide: true, maxLength: 160 },
      { name: 'isActive', label: 'Status', type: 'switch', text: 'Active', default: true },
    ]}
    columns={[
      { label: 'Code', render: (r) => <div><span className="font-mono font-bold">{r.code}</span><div className="text-xs text-muted-foreground">{r.description}</div></div> },
      { label: 'Discount', render: (r) => (r.type === 'PERCENTAGE' ? `${r.value}%${r.maxDiscount ? `, up to ${money(r.maxDiscount)}` : ''}` : money(r.value)) },
      { label: 'Minimum', render: (r) => (r.minPurchase ? money(r.minPurchase) : 'None') },
      { label: 'Used', render: (r) => `${r.usedCount} of ${r.usageLimit ?? 'unlimited'}` },
      { label: 'Expires', render: (r) => (r.expiresAt ? formatDay(r.expiresAt) : 'Never') },
      { label: 'Status', render: (r) => <StatusBadge status={r.isActive ? 'ACTIVE' : 'INACTIVE'} /> },
    ]} />
)
