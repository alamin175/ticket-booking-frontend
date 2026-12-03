'use client'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { FilterBar, QueryTable, useFilters } from '@/components/admin/table'
import { PageHeader, PageTitle, StatusBadge } from '@/components/shared'
import { useAction, useApi } from '@/hooks/use-api'
import { put, toQuery } from '@/lib/api'
import { formatDay } from '@/lib/format'

export default function UsersAdmin() {
  const [f, set] = useFilters({ q: '', role: '', active: '' })
  const query = useApi(`/admin/users${toQuery(f)}`, { staleTime: 0 })
  const toggle = useAction((u) => put(`/admin/users/${u.id}`, { name: u.name, phone: u.phone, city: u.city, role: u.role, isActive: !u.isActive }), { success: (u) => `${u.name} was ${u.isActive ? 'activated' : 'deactivated'}`, invalidate: ['/admin'] })
  return (
    <>
      <PageTitle>Users</PageTitle>
      <PageHeader title="Users" description={query.data && `${query.data.total} accounts`} />
      <FilterBar f={f} set={set} search="Search name, email or phone" selects={[['role', 'All roles', [['USER', 'Customers'], ['ADMIN', 'Administrators']]], ['active', 'Any status', [['true', 'Active'], ['false', 'Deactivated']]]]} />
      <QueryTable query={query} onPage={(page) => set({ page })} empty="No users match" columns={[
        { label: 'User', render: (u) => <Link href={`/admin/users/${u.id}`}><div className="font-semibold text-primary">{u.name}</div><div className="text-xs text-muted-foreground">{u.email}</div></Link> },
        { label: 'Phone', render: (u) => u.phone || 'Not set' },
        { label: 'Role', render: (u) => <StatusBadge status={u.role} /> },
        { label: 'Bookings', render: (u) => u._count.bookings },
        { label: 'Joined', render: (u) => formatDay(u.createdAt) },
        { label: 'Status', render: (u) => <StatusBadge status={u.isActive ? 'ACTIVE' : 'INACTIVE'} /> },
        { label: '', className: 'text-right', render: (u) => <div className="flex justify-end gap-1"><Button asChild size="sm" variant="ghost"><Link href={`/admin/users/${u.id}`}>Edit</Link></Button><Button size="sm" variant="ghost" disabled={toggle.isPending} onClick={() => toggle.mutate(u)}>{u.isActive ? 'Deactivate' : 'Activate'}</Button></div> },
      ]} />
    </>
  )
}
