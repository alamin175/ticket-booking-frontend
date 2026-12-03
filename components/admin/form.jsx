'use client'
import { useRef, useState } from 'react'
import { ImagePlus, Plus, Trash2 } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { Confirm } from '@/components/confirm'
import { Field, NativeSelect, PageHeader, PageTitle, SubmitButton } from '@/components/shared'
import { QueryTable } from '@/components/admin/table'
import { useAction, useApi } from '@/hooks/use-api'
import { del, post, put, uploadImage } from '@/lib/api'
import { fromLocalInput, toLocalInput } from '@/lib/format'
import { cn } from '@/lib/utils'

const ACCEPT = ['image/jpeg', 'image/png', 'image/webp']

export function ImageInput({ value, onChange }) {
  const ref = useRef(null)
  const [progress, setProgress] = useState(null)
  const [error, setError] = useState('')
  const pick = async (file) => {
    setError('')
    if (!file) return
    if (!ACCEPT.includes(file.type)) return setError('Only JPG, PNG and WebP images are allowed')
    if (file.size > 5 * 1024 * 1024) return setError('Images can be up to 5 MB')
    setProgress(0)
    try {
      onChange(await uploadImage(file, setProgress))
    } catch (err) {
      setError(err.message)
    } finally {
      setProgress(null)
      ref.current.value = ''
    }
  }
  return (
    <div>
      <div className="flex items-center gap-4 rounded-xl border border-dashed p-3">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="Preview" className="h-20 w-32 rounded-lg object-cover" />
        ) : <div className="grid h-20 w-32 place-items-center rounded-lg bg-muted text-muted-foreground"><ImagePlus /></div>}
        <div className="min-w-0 flex-1">
          <input ref={ref} type="file" accept={ACCEPT.join()} className="sr-only" tabIndex={-1} aria-label="Image file" onChange={(e) => pick(e.target.files[0])} />
          <div className="flex gap-2"><Button type="button" size="sm" variant="outline" disabled={progress !== null} onClick={() => ref.current.click()}>{value ? 'Replace' : 'Upload image'}</Button>{value && <Button type="button" size="sm" variant="ghost" onClick={() => onChange('')}>Remove</Button>}</div>
          {progress !== null ? <div className="mt-2 flex items-center gap-2 text-xs"><Progress value={progress} /> {progress}%</div> : <p className="mt-1.5 text-xs text-muted-foreground">JPG, PNG or WebP, up to 5 MB</p>}
        </div>
      </div>
      {error && <p role="alert" className="mt-1 text-xs font-medium text-destructive">{error}</p>}
    </div>
  )
}

// Seat layout editor with a live preview, used for coaches, decks and cinema blocks.
export function SectionsInput({ value, onChange }) {
  const set = (i, patch) => onChange(value.map((s, n) => (n === i ? { ...s, ...patch } : s)))
  const num = (i, key, label, max) => <Field label={label}><Input type="number" min="1" max={max} aria-label={label} value={value[i][key]} onChange={(e) => set(i, { [key]: e.target.value === '' ? '' : Number(e.target.value) })} /></Field>
  return (
    <div className="space-y-4">
      {value.map((s, i) => (
        <div key={s.id || `new-${i}`} className="rounded-xl border p-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Section or coach name"><Input aria-label="Section name" value={s.name} maxLength={40} onChange={(e) => set(i, { name: e.target.value })} /></Field>
            <Field label="Seat class"><Input aria-label="Seat class" value={s.seatClass} maxLength={40} onChange={(e) => set(i, { seatClass: e.target.value })} /></Field>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-3">
            {num(i, 'rows', 'Rows', 30)}{num(i, 'cols', 'Seats per row', 24)}
            <Field label="Aisle after" hint="For example 2, 6"><Input aria-label="Aisle after seat" defaultValue={s.aisles.join(', ')} onChange={(e) => set(i, { aisles: e.target.value.split(',').map(Number).filter((n) => Number.isInteger(n) && n > 0) })} /></Field>
          </div>
          <div className="mt-4 max-h-48 overflow-auto rounded-lg bg-muted p-3" aria-hidden>
            {Array.from({ length: Math.min(30, s.rows || 0) }, (_, r) => <div key={r} className="mx-auto flex w-max gap-1 pb-1">{Array.from({ length: Math.min(24, s.cols || 0) }, (_, c) => <span key={c} className={cn('size-4 rounded-sm bg-violet-300', s.aisles.includes(c + 1) && 'mr-3')} />)}</div>)}
          </div>
          <div className="mt-2 flex justify-between text-xs text-muted-foreground"><span>{(s.rows || 0) * (s.cols || 0)} seats</span>{value.length > 1 && <button type="button" className="text-destructive" onClick={() => onChange(value.filter((_, n) => n !== i))}>Remove section</button>}</div>
        </div>
      ))}
      <Button type="button" size="sm" variant="outline" onClick={() => onChange([...value, { name: '', seatClass: 'Economy', rows: 8, cols: 4, aisles: [2] }])}><Plus /> Add section or coach</Button>
    </div>
  )
}

export function StopsInput({ value, onChange }) {
  const set = (i, patch) => onChange(value.map((s, n) => (n === i ? { ...s, ...patch } : s)))
  return (
    <div className="space-y-2">
      {value.map((s, i) => (
        <div key={i} className="grid grid-cols-[120px_1fr_90px_36px] gap-2">
          <NativeSelect aria-label="Stop type" value={s.kind} onChange={(e) => set(i, { kind: e.target.value })}><option value="BOARDING">Boarding</option><option value="DROPPING">Dropping</option></NativeSelect>
          <Input className="h-10" aria-label="Stop name" placeholder="Name" maxLength={80} value={s.name} onChange={(e) => set(i, { name: e.target.value })} />
          <Input className="h-10" aria-label="Minutes after departure" type="number" min="0" value={s.offsetMin} onChange={(e) => set(i, { offsetMin: e.target.value })} />
          <Button type="button" variant="ghost" size="icon" aria-label="Remove stop" onClick={() => onChange(value.filter((_, n) => n !== i))}><Trash2 /></Button>
        </div>
      ))}
      <p className="text-xs text-muted-foreground">The last number is minutes after departure.</p>
      <Button type="button" size="sm" variant="outline" onClick={() => onChange([...value, { kind: 'BOARDING', name: '', offsetMin: 0 }])}><Plus /> Add stop</Button>
    </div>
  )
}

function Control({ f, field, values, invalid }) {
  const id = `input-${f.name}`
  const shared = { ...field, id, 'aria-invalid': invalid, value: field.value ?? '' }
  if (f.type === 'custom') return f.render(field.value, field.onChange, values)
  if (f.type === 'image') return <ImageInput value={field.value} onChange={field.onChange} />
  if (f.type === 'switch') return <label className="flex h-10 items-center gap-3 text-sm"><Switch checked={Boolean(field.value)} onCheckedChange={field.onChange} aria-label={f.label} /> {f.text}</label>
  if (f.type === 'textarea') return <Textarea rows={4} {...shared} />
  if (f.type === 'select') {
    const options = typeof f.options === 'function' ? f.options(values) : f.options
    return <NativeSelect {...shared}><option value="">{f.placeholder || 'Select'}</option>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</NativeSelect>
  }
  if (f.type === 'datetime') return <Input type="datetime-local" className="h-10" {...shared} />
  return <Input type={f.type || 'text'} className="h-10" min={f.type === 'number' ? 0 : undefined} maxLength={f.maxLength} placeholder={f.placeholder} {...shared} />
}

const empty = (f) => f.default ?? (f.type === 'switch' ? false : '')
export const toValues = (fields, row) =>
  Object.fromEntries(fields.map((f) => {
    const raw = row ? (f.read ? f.read(row) : row[f.name]) : undefined
    if (raw === undefined || raw === null) return [f.name, empty(f)]
    return [f.name, f.type === 'datetime' ? toLocalInput(raw) : raw]
  }))
const toBody = (fields, values) =>
  Object.fromEntries(fields.map((f) => [f.name, f.write ? f.write(values[f.name]) : f.type === 'datetime' ? fromLocalInput(values[f.name]) : values[f.name]]))

// Builds a form from a field description and maps API validation errors back onto the fields.
export function AutoForm({ fields, row, onSubmit, submitLabel = 'Save', columns = 2 }) {
  const form = useForm({ defaultValues: toValues(fields, row) })
  const values = form.watch() // eslint-disable-line react-hooks/incompatible-library
  const visible = fields.filter((f) => !f.show || f.show(values))
  const save = useAction((v) => onSubmit(toBody(fields, v)), {
    onError: (err) => {
      for (const [k, message] of Object.entries(err.details || {})) {
        const name = k.split('.')[0]
        if (fields.some((f) => f.name === name)) form.setError(name, { message })
      }
    },
  })
  return (
    <form onSubmit={form.handleSubmit((v) => save.mutate(v))} className="space-y-5" noValidate>
      <div className={cn('grid gap-4', columns === 2 && 'sm:grid-cols-2')}>
        {visible.map((f) => (
          <Controller
            key={f.name}
            name={f.name}
            control={form.control}
            rules={{ required: f.required ? `${f.label} is required` : false }}
            render={({ field, fieldState }) => (
              <Field label={f.label + (f.required ? ' *' : '')} htmlFor={['custom', 'image', 'switch'].includes(f.type) ? undefined : `input-${f.name}`} error={fieldState.error?.message} hint={f.hint} className={f.wide && 'sm:col-span-2'}>
                <Control f={f} field={field} values={values} invalid={Boolean(fieldState.error)} />
              </Field>
            )}
          />
        ))}
      </div>
      <SubmitButton pending={save.isPending}>{submitLabel}</SubmitButton>
    </form>
  )
}

export function FormDialog({ open, onOpenChange, title, description, wide, children }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn('max-h-[92vh] overflow-y-auto', wide ? 'sm:max-w-3xl' : 'sm:max-w-xl')}>
        <DialogHeader><DialogTitle>{title}</DialogTitle><DialogDescription className={description ? '' : 'sr-only'}>{description || title}</DialogDescription></DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  )
}

// List, create, edit and delete for one admin resource.
export function ResourcePage({ title, singular, description, path, fields, columns, wide, canCreate = true, canDelete = true }) {
  const query = useApi(path, { staleTime: 0 })
  const [editing, setEditing] = useState(null)
  const remove = useAction((id) => del(`${path}/${id}`), { success: `${singular} deleted`, invalidate: ['/admin'] })
  const refreshAll = useAction((body) => (editing.id ? put(`${path}/${editing.id}`, body) : post(path, body)), {
    success: () => `${singular} saved`,
    invalidate: ['/admin', '/categories', '/locations', '/home', '/listings'],
    onSuccess: () => setEditing(null),
    onError: () => true, // the form shows it
  })
  const actions = {
    label: '', className: 'w-40 text-right',
    render: (r) => (
      <div className="flex justify-end gap-1">
        <Button size="sm" variant="ghost" onClick={() => setEditing(r)}>Edit</Button>
        {canDelete && <Confirm title={`Delete this ${singular.toLowerCase()}?`} description="This cannot be undone. Records in use cannot be deleted." action="Delete" onConfirm={() => remove.mutate(r.id)}><Button size="sm" variant="ghost" className="text-destructive">Delete</Button></Confirm>}
      </div>
    ),
  }
  return (
    <>
      <PageTitle>{title}</PageTitle>
      <PageHeader title={title} description={description}>{canCreate && <Button onClick={() => setEditing({})}><Plus /> Add {singular.toLowerCase()}</Button>}</PageHeader>
      <QueryTable query={query} columns={[...columns, actions]} />
      <FormDialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)} title={`${editing?.id ? 'Edit' : 'Add'} ${singular.toLowerCase()}`} wide={wide}>
        {editing && <AutoForm key={editing.id || 'new'} fields={fields} row={editing.id ? editing : null} onSubmit={(body) => refreshAll.mutateAsync(body)} />}
      </FormDialog>
    </>
  )
}
