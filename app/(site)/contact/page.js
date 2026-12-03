'use client'
import { zodResolver } from '@hookform/resolvers/zod'
import { HelpCircle, MessageSquare } from 'lucide-react'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { PageHero } from '@/components/prose-page'
import { SubmitButton } from '@/components/shared'
import { applyErrors, TextField } from '@/components/text-field'
import { useAction } from '@/hooks/use-api'
import { post } from '@/lib/api'
import { contactSchema } from '@/lib/schemas'

const empty = { name: '', email: '', subject: '', message: '' }

export default function ContactPage() {
  const form = useForm({ resolver: zodResolver(contactSchema), defaultValues: empty })
  const send = useAction((v) => post('/contact', v), { success: (d) => d.message, onSuccess: () => form.reset(empty), onError: (e) => applyErrors(form, e) })
  return (
    <>
      <PageHero title="Contact us">Questions, ideas or a problem with a booking? Send us a message.</PageHero>
      <div className="container-page grid gap-10 py-14 lg:grid-cols-[1fr_360px]">
        <form onSubmit={form.handleSubmit((v) => send.mutate(v))} className="surface space-y-5 p-6 sm:p-8" noValidate>
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField form={form} name="name" label="Name" autoComplete="name" />
            <TextField form={form} name="email" label="Email" type="email" autoComplete="email" />
          </div>
          <TextField form={form} name="subject" label="Subject" />
          <TextField form={form} name="message" label="Message" multiline />
          <SubmitButton pending={send.isPending} size="lg">Send message</SubmitButton>
        </form>
        <div className="space-y-5">
          <div className="surface p-6"><MessageSquare className="size-6 text-primary" /><h3 className="mt-3 font-bold">We read everything</h3><p className="mt-1 text-sm text-muted-foreground">Your message goes straight to the Ticketly admin inbox.</p></div>
          <div className="surface p-6"><HelpCircle className="size-6 text-primary" /><h3 className="mt-3 font-bold">Looking for a quick answer?</h3><p className="mt-1 text-sm text-muted-foreground">Most questions are covered in the <Link href="/faq" className="font-semibold text-primary">FAQ</Link>.</p></div>
        </div>
      </div>
    </>
  )
}
