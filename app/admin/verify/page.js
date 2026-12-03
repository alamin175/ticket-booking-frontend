'use client'
import { useEffect, useRef, useState } from 'react'
import jsQR from 'jsqr'
import { Camera, CameraOff, CircleCheckBig, CircleX, ImageUp, ScanLine } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PageHeader, PageTitle, QueryView } from '@/components/shared'
import { useAction, useApi } from '@/hooks/use-api'
import { post } from '@/lib/api'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'

function decode(source, width, height) {
  const canvas = document.createElement('canvas')
  const scale = Math.min(1, 1000 / Math.max(width, height))
  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(height * scale)
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height)
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height)
  return jsQR(data, canvas.width, canvas.height)?.data || null
}

function CameraScanner({ onCode, onError }) {
  const video = useRef(null)
  const handlers = useRef({ onCode, onError })
  useEffect(() => {
    handlers.current = { onCode, onError }
  })
  useEffect(() => {
    let stream
    let timer
    let stopped = false
    async function start() {
      try {
        if (!navigator.mediaDevices) throw new Error('unsupported')
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
        if (stopped) return stream.getTracks().forEach((t) => t.stop())
        video.current.srcObject = stream
        timer = setInterval(() => {
          const v = video.current
          const code = v?.videoWidth && decode(v, v.videoWidth, v.videoHeight)
          if (code) handlers.current.onCode(code)
        }, 300)
      } catch {
        handlers.current.onError()
      }
    }
    start()
    return () => {
      stopped = true
      clearInterval(timer)
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [])
  return <video ref={video} autoPlay muted playsInline className="mb-4 aspect-video w-full rounded-xl bg-ink object-cover" aria-label="Camera preview" />
}

const GOOD = ['VALID', 'CHECKED_IN']

export default function VerifyPage() {
  const [code, setCode] = useState('')
  const [camera, setCamera] = useState(false)
  const file = useRef(null)
  const recent = useApi('/admin/tickets/recent', { staleTime: 0 })
  const verify = useAction((body) => post('/admin/tickets/verify', body), { invalidate: ['/admin'] })
  const check = (value, checkIn = false) => {
    setCode(value)
    verify.mutate({ code: value, checkIn })
  }
  const readImage = async (f) => {
    if (!f) return
    try {
      const bitmap = await createImageBitmap(f)
      const found = decode(bitmap, bitmap.width, bitmap.height)
      if (found) check(found)
      else toast.error('No QR code was found in that image')
    } catch {
      toast.error('That image could not be read')
    }
    file.current.value = ''
  }
  const r = verify.data
  const good = r && GOOD.includes(r.result)
  return (
    <>
      <PageTitle>Verify tickets</PageTitle>
      <PageHeader title="Verify tickets" description="Scan, upload or type a ticket code. Each ticket can be used once." />
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="surface p-6">
          {camera && <CameraScanner onCode={(c) => { setCamera(false); check(c) }} onError={() => { setCamera(false); toast.error('The camera is not available. Upload an image or type the code.') }} />}
          <div className="mb-5 flex flex-wrap gap-2">
            <Button variant={camera ? 'secondary' : 'default'} onClick={() => setCamera(!camera)}>{camera ? <><CameraOff /> Stop camera</> : <><Camera /> Scan with camera</>}</Button>
            <Button variant="outline" onClick={() => file.current.click()}><ImageUp /> Upload QR image</Button>
            <input ref={file} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-label="QR image" onChange={(e) => readImage(e.target.files[0])} />
          </div>
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (code.trim()) check(code.trim()) }}>
            <Input className="h-11 font-mono" value={code} maxLength={200} onChange={(e) => setCode(e.target.value)} placeholder="TK code or QR contents" aria-label="Ticket code" /><Button type="submit" className="h-11" disabled={!code.trim() || verify.isPending}>Verify</Button>
          </form>
          <div aria-live="assertive">
            {!r ? <div className="mt-6 grid place-items-center rounded-2xl bg-muted py-14 text-center text-sm text-muted-foreground"><ScanLine className="mb-3 size-10" />Waiting for a ticket</div> : (
              <div className={cn('mt-6 rounded-2xl border-2 p-6', good ? 'border-emerald-300 bg-emerald-50' : 'border-rose-300 bg-rose-50')}>
                <div className={cn('flex items-center gap-3 text-xl font-extrabold', good ? 'text-emerald-800' : 'text-rose-800')}>{good ? <CircleCheckBig className="size-8" /> : <CircleX className="size-8" />}{r.message}</div>
                {r.ticket && (
                  <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                    {[['Passenger', r.ticket.passenger], ['Seat', r.ticket.seat], ['Event', r.ticket.title], ['When', formatDateTime(r.ticket.startsAt)], ['Where', r.ticket.place], ['Booking', r.ticket.reference], r.ticket.usedAt && ['Used', formatDateTime(r.ticket.usedAt)], r.ticket.verifiedBy && ['Verified by', r.ticket.verifiedBy]].filter(Boolean).map(([k, v]) => <div key={k}><dt className="text-xs text-muted-foreground">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
                  </dl>
                )}
                {r.result === 'VALID' && <Button size="lg" className="mt-6 w-full bg-emerald-700 hover:bg-emerald-800" disabled={verify.isPending} onClick={() => check(r.ticket.code, true)}>Check in and mark as used</Button>}
              </div>
            )}
          </div>
        </section>
        <section className="surface p-6">
          <h2 className="mb-3 font-extrabold">Recent check-ins</h2>
          <QueryView query={recent} empty={<p className="text-sm text-muted-foreground">No tickets checked in yet.</p>}>
            {(rows) => <ul className="divide-y">{rows.map((t) => <li key={t.code} className="flex justify-between gap-4 py-3 text-sm"><div><div className="font-semibold">{t.passenger}</div><div className="text-xs text-muted-foreground">{t.title} · {t.reference}</div></div><div className="text-right text-xs text-muted-foreground"><div className="font-mono">{t.code}</div>{formatDateTime(t.usedAt)}</div></li>)}</ul>}
          </QueryView>
        </section>
      </div>
    </>
  )
}
