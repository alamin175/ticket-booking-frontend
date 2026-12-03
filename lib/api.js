export class ApiError extends Error {
  constructor(message, status, details) {
    super(message)
    this.status = status
    this.details = details
  }
}

async function readError(res) {
  const body = await res.json().catch(() => null)
  const fallback = res.status >= 500 ? 'The server could not be reached. Make sure the backend is running.' : 'Something went wrong'
  return new ApiError(body?.error || fallback, res.status, body?.details)
}

export async function api(path, { method = 'GET', body, signal } = {}) {
  let res
  try {
    res = await fetch(`/api${path}`, {
      method,
      signal,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (err) {
    if (err.name === 'AbortError') throw err
    throw new ApiError('Network error. Check your connection and try again.', 0)
  }
  if (!res.ok) throw await readError(res)
  return res.json()
}

export const post = (path, body = {}) => api(path, { method: 'POST', body })
export const put = (path, body) => api(path, { method: 'PUT', body })
export const patch = (path, body) => api(path, { method: 'PATCH', body })
export const del = (path) => api(path, { method: 'DELETE' })

export async function download(path, filename) {
  const res = await fetch(`/api${path}`)
  if (!res.ok) throw await readError(res)
  const url = URL.createObjectURL(await res.blob())
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// XMLHttpRequest is used because fetch does not report upload progress.
export function uploadImage(file, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', '/api/admin/uploads')
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100))
    xhr.onerror = () => reject(new ApiError('The upload failed. Please try again.', 0))
    xhr.onload = () => {
      let body = null
      try {
        body = JSON.parse(xhr.responseText)
      } catch {
        // handled below
      }
      if (xhr.status < 300 && body?.url) resolve(body.url)
      else reject(new ApiError(body?.error || 'The upload failed. Please try again.', xhr.status))
    }
    const form = new FormData()
    form.append('image', file)
    xhr.send(form)
  })
}

export function toQuery(params) {
  const q = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== '') q.set(k, v)
  const s = q.toString()
  return s ? `?${s}` : ''
}

// Only same-site paths are followed after sign-in.
export const safeNext = (next, fallback = '/') => (next && /^\/(?![/\\])/.test(next) ? next : fallback)
