'use client'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Switch } from '@/components/ui/switch'
import { PageHeader, PageTitle, SubmitButton } from '@/components/shared'
import { applyErrors, TextField } from '@/components/text-field'
import { useAction, useAuth } from '@/hooks/use-api'
import { patch, post } from '@/lib/api'
import { changePasswordSchema, profileSchema } from '@/lib/schemas'

const emptyPassword = { currentPassword: '', newPassword: '', confirm: '' }

export default function ProfilePage() {
  const { user } = useAuth()
  const client = useQueryClient()
  const form = useForm({ resolver: zodResolver(profileSchema), defaultValues: { name: user.name, phone: user.phone || '', city: user.city || '' } })
  const pass = useForm({ resolver: zodResolver(changePasswordSchema), defaultValues: emptyPassword })
  const save = useAction((v) => patch('/auth/profile', v), { success: 'Saved', onSuccess: (d) => client.setQueryData(['/auth/me'], d), onError: (e) => applyErrors(form, e) })
  const change = useAction(({ currentPassword, newPassword }) => post('/auth/change-password', { currentPassword, newPassword }), { success: 'Password changed. Other devices were signed out.', onSuccess: () => pass.reset(emptyPassword), onError: (e) => applyErrors(pass, e) })
  const pref = (key, title, text) => (
    <label className="flex items-center justify-between gap-4 py-4"><span><span className="block font-semibold">{title}</span><span className="block text-sm text-muted-foreground">{text}</span></span><Switch checked={user[key]} disabled={save.isPending} onCheckedChange={(v) => save.mutate({ [key]: v })} aria-label={title} /></label>
  )
  return (
    <>
      <PageTitle>Profile</PageTitle>
      <PageHeader title="Profile" description="Your details, preferences and password." />
      <div className="space-y-6">
        <form className="surface p-6" onSubmit={form.handleSubmit((v) => save.mutate(v))} noValidate>
          <h2 className="mb-5 text-lg font-extrabold">Personal information</h2>
          <div className="grid gap-4 sm:grid-cols-2"><TextField form={form} name="name" label="Full name" /><TextField form={form} name="phone" label="Phone" type="tel" /><TextField form={form} name="city" label="City" /><div className="space-y-1.5 text-sm"><span className="font-semibold">Email</span><p className="flex h-11 items-center rounded-lg bg-muted px-3 text-muted-foreground">{user.email}</p></div></div>
          <SubmitButton className="mt-5" pending={save.isPending}>Save changes</SubmitButton>
        </form>
        <section className="surface divide-y px-6 py-2">{pref('emailUpdates', 'Email updates', 'Receive booking emails as well as in-app notifications.')}{pref('eventReminders', 'Event reminders', 'Get a reminder within 24 hours of the start.')}</section>
        <form className="surface p-6" onSubmit={pass.handleSubmit((v) => change.mutate(v))} noValidate>
          <h2 className="mb-5 text-lg font-extrabold">Change password</h2>
          <div className="grid gap-4 sm:grid-cols-3"><TextField form={pass} name="currentPassword" label="Current password" type="password" autoComplete="current-password" /><TextField form={pass} name="newPassword" label="New password" type="password" autoComplete="new-password" /><TextField form={pass} name="confirm" label="Confirm new password" type="password" autoComplete="new-password" /></div>
          <SubmitButton className="mt-5" pending={change.isPending}>Change password</SubmitButton>
        </form>
      </div>
    </>
  )
}
