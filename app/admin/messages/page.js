'use client'
import { useState } from 'react'
import { Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Confirm } from '@/components/confirm'
import { EmptyState, PageHeader, PageTitle, Pagination, Pill, QueryView } from '@/components/shared'
import { useAction, useApi } from '@/hooks/use-api'
import { del, post } from '@/lib/api'
import { formatDateTime } from '@/lib/format'

export default function MessagesAdmin() {
  const [page, setPage] = useState(1)
  const query = useApi(`/admin/messages?page=${page}`, { staleTime: 0 })
  const read = useAction((id) => post(`/admin/messages/${id}/read`), { invalidate: ['/admin/messages'] })
  const remove = useAction((id) => del(`/admin/messages/${id}`), { success: 'Message deleted', invalidate: ['/admin/messages'] })
  return (
    <>
      <PageTitle>Messages</PageTitle>
      <PageHeader title="Messages" description="Sent through the contact page." />
      <QueryView query={query} empty={<EmptyState icon={Mail} title="No messages yet" />}>
        {(d) => (
          <div className="space-y-4">
            {d.items.map((m) => (
              <article key={m.id} className="surface p-6">
                <div className="flex flex-wrap items-center gap-3"><h2 className="font-extrabold">{m.subject}</h2>{!m.readAt && <Pill tone="violet">New</Pill>}<span className="ml-auto text-xs text-muted-foreground">{formatDateTime(m.createdAt)}</span></div>
                <p className="text-sm text-muted-foreground">{m.name}, {m.email}</p>
                <p className="mt-3 text-sm break-words whitespace-pre-line">{m.message}</p>
                <div className="mt-4 flex gap-2">{!m.readAt && <Button size="sm" variant="outline" onClick={() => read.mutate(m.id)}>Mark as read</Button>}<Button asChild size="sm" variant="outline"><a href={`mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}>Reply</a></Button><Confirm title="Delete this message?" description="This cannot be undone." action="Delete" onConfirm={() => remove.mutate(m.id)}><Button size="sm" variant="ghost" className="text-destructive">Delete</Button></Confirm></div>
              </article>
            ))}
            <Pagination page={d.page} pages={d.pages} onChange={setPage} />
          </div>
        )}
      </QueryView>
    </>
  )
}
