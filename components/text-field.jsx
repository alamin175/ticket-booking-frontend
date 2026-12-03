'use client'
import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Field } from '@/components/shared'
import { cn } from '@/lib/utils'

// A labelled input bound to React Hook Form.
export function TextField({ form, name, label, hint, type = 'text', multiline, className, inputClassName, ...props }) {
  const [show, setShow] = useState(false)
  const error = name.split('.').reduce((o, k) => o?.[k], form.formState.errors)?.message
  const id = `field-${name}`
  const shared = { id, 'aria-invalid': Boolean(error), ...form.register(name), ...props }
  return (
    <Field label={label} htmlFor={id} error={error} hint={hint} className={className}>
      {multiline ? <Textarea rows={5} {...shared} /> : (
        <div className="relative">
          <Input type={show ? 'text' : type} className={cn('h-11 rounded-lg', type === 'password' && 'pr-11', inputClassName)} {...shared} />
          {type === 'password' && (
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted-foreground">
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          )}
        </div>
      )}
    </Field>
  )
}

// Copies field errors returned by the API onto the form.
export function applyErrors(form, err) {
  for (const [field, message] of Object.entries(err.details || {})) {
    if (field in form.getValues()) form.setError(field, { message })
  }
}
