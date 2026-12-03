'use client'
import { ErrorState } from '@/components/shared'

export default function ErrorPage() {
  return <div className="container-page py-20"><ErrorState error={{ message: 'An unexpected error occurred on this page.' }} onRetry={() => window.location.reload()} /></div>
}
