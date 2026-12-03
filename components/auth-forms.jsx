'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { MailCheck } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { EmptyState, PageTitle, SubmitButton } from '@/components/shared'
import { applyErrors, TextField } from '@/components/text-field'
import { useAction } from '@/hooks/use-api'
import { post, safeNext } from '@/lib/api'
import { forgotSchema, loginSchema, registerSchema, resetSchema } from '@/lib/schemas'

const Heading = ({ title, children }) => (
  <div className="mb-8">
    <PageTitle>{title}</PageTitle>
    <h1 className="text-3xl font-extrabold">{title}</h1>
    <p className="mt-2 text-muted-foreground">{children}</p>
  </div>
)
const TextLink = (props) => <Link className="font-semibold text-primary hover:underline" {...props} />
const big = 'h-11 w-full rounded-xl text-base font-bold'

function useSession(path, form) {
  const client = useQueryClient()
  const router = useRouter()
  const next = useSearchParams().get('next')
  const action = useAction((body) => post(path, body), {
    onSuccess: async ({ user }) => {
      client.clear()
      client.setQueryData(['/auth/me'], { user })
      router.replace(safeNext(next, user.role === 'ADMIN' ? '/admin' : '/dashboard'))
    },
    onError: (err) => applyErrors(form, err),
  })
  return { action, query: next ? `?next=${encodeURIComponent(next)}` : '' }
}

export function LoginForm() {
  const form = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } })
  const { action, query } = useSession('/auth/login', form)
  const fill = (email, password) => form.reset({ email, password })
  return (
    <>
      <Heading title="Welcome back">New here? <TextLink href={`/register${query}`}>Create an account</TextLink></Heading>
      <form onSubmit={form.handleSubmit((v) => action.mutate(v))} className="space-y-5" noValidate>
        <TextField form={form} name="email" label="Email" type="email" autoComplete="email" />
        <TextField form={form} name="password" label="Password" type="password" autoComplete="current-password" />
        <div className="text-right text-sm"><TextLink href="/forgot-password">Forgot password?</TextLink></div>
        <SubmitButton pending={action.isPending} className={big}>Sign in</SubmitButton>
      </form>
      <div className="mt-8 rounded-2xl bg-muted p-4 text-sm">
        <p className="font-semibold">Demo accounts</p>
        <p className="mt-0.5 text-muted-foreground">Fill the form with a seeded account.</p>
        <div className="mt-3 flex gap-2">
          <Button type="button" size="sm" variant="outline" onClick={() => fill('user@ticketly.local', 'User@123')}>Customer</Button>
          <Button type="button" size="sm" variant="outline" onClick={() => fill('admin@ticketly.local', 'Admin@123')}>Administrator</Button>
        </div>
      </div>
    </>
  )
}

export function RegisterForm() {
  const form = useForm({ resolver: zodResolver(registerSchema), defaultValues: { name: '', email: '', phone: '', password: '', confirm: '' } })
  const { action, query } = useSession('/auth/register', form)
  return (
    <>
      <Heading title="Create your account">Already registered? <TextLink href={`/login${query}`}>Sign in</TextLink></Heading>
      <form onSubmit={form.handleSubmit(({ confirm: _confirm, ...v }) => action.mutate(v))} className="space-y-4" noValidate>
        <TextField form={form} name="name" label="Full name" autoComplete="name" />
        <TextField form={form} name="email" label="Email" type="email" autoComplete="email" />
        <TextField form={form} name="phone" label="Phone (optional)" type="tel" autoComplete="tel" placeholder="+880" />
        <TextField form={form} name="password" label="Password" type="password" autoComplete="new-password" hint="At least 8 characters with a letter and a number" />
        <TextField form={form} name="confirm" label="Confirm password" type="password" autoComplete="new-password" />
        <SubmitButton pending={action.isPending} className={big}>Create account</SubmitButton>
        <p className="text-center text-xs text-muted-foreground">By continuing you agree to our <TextLink href="/terms">terms</TextLink> and <TextLink href="/privacy">privacy policy</TextLink>.</p>
      </form>
    </>
  )
}

export function ForgotForm() {
  const form = useForm({ resolver: zodResolver(forgotSchema), defaultValues: { email: '' } })
  const action = useAction((body) => post('/auth/forgot-password', body))
  if (action.isSuccess) {
    return (
      <EmptyState icon={MailCheck} title="Check your inbox" action={<Button asChild variant="outline"><Link href="/login">Back to sign in</Link></Button>}>
        {action.data.message} In local development the link is printed in the backend console.
      </EmptyState>
    )
  }
  return (
    <>
      <Heading title="Forgot your password?">Enter your email and we will send a reset link. <TextLink href="/login">Back to sign in</TextLink></Heading>
      <form onSubmit={form.handleSubmit((v) => action.mutate(v))} className="space-y-5" noValidate>
        <TextField form={form} name="email" label="Email" type="email" autoComplete="email" />
        <SubmitButton pending={action.isPending} className={big}>Send reset link</SubmitButton>
      </form>
    </>
  )
}

export function ResetForm() {
  const token = useSearchParams().get('token')
  const router = useRouter()
  const form = useForm({ resolver: zodResolver(resetSchema), defaultValues: { password: '', confirm: '' } })
  const [done, setDone] = useState(false)
  const action = useAction(({ password }) => post('/auth/reset-password', { token, password }), {
    success: 'Password changed. You can sign in now.',
    onSuccess: () => {
      setDone(true)
      router.replace('/login')
    },
  })
  if (!token) return <><PageTitle>Reset password</PageTitle><EmptyState title="Reset link incomplete" action={<Button asChild><Link href="/forgot-password">Request a new link</Link></Button>}>Open the full link from your email or the backend console.</EmptyState></>
  return (
    <>
      <Heading title="Choose a new password">You will be signed out on every device.</Heading>
      <form onSubmit={form.handleSubmit((v) => action.mutate(v))} className="space-y-5" noValidate>
        <TextField form={form} name="password" label="New password" type="password" autoComplete="new-password" />
        <TextField form={form} name="confirm" label="Confirm password" type="password" autoComplete="new-password" />
        <SubmitButton pending={action.isPending || done} className={big}>Change password</SubmitButton>
      </form>
    </>
  )
}
