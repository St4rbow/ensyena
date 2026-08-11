export class ApiError extends Error {
  readonly status: number
  /** The whole reply, so callers can read whatever the endpoint sent with its error. */
  readonly payload: unknown

  constructor(message: string, status: number, payload?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.payload = payload
  }
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method,
    credentials: 'same-origin',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  if (res.status === 204) return undefined as T

  const data = (await res.json().catch(() => null)) as { error?: string } | null

  if (!res.ok) {
    throw new ApiError(data?.error ?? `HTTP ${res.status}`, res.status, data)
  }
  return data as T
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body: unknown) => request<T>('PUT', path, body),
  delete: <T = void>(path: string, body?: unknown) => request<T>('DELETE', path, body),

  /** Multipart upload: the browser sets its own Content-Type with the boundary. */
  upload: async <T>(path: string, file: File): Promise<T> => {
    const form = new FormData()
    form.append('file', file)

    const res = await fetch(`/api${path}`, {
      method: 'POST',
      credentials: 'same-origin',
      body: form,
    })

    const data = (await res.json().catch(() => null)) as { error?: string } | null
    if (!res.ok) throw new ApiError(data?.error ?? `HTTP ${res.status}`, res.status, data)
    return data as T
  },

  /** Saves a file the API produced, using the name the server chose for it. */
  download: async (path: string, fallbackName: string): Promise<void> => {
    const res = await fetch(`/api${path}`, { credentials: 'same-origin' })
    if (!res.ok) {
      const data = (await res.json().catch(() => null)) as { error?: string } | null
      throw new ApiError(data?.error ?? `HTTP ${res.status}`, res.status, data)
    }

    const disposition = res.headers.get('content-disposition') ?? ''
    const named = /filename="([^"]+)"/.exec(disposition)?.[1]

    const url = URL.createObjectURL(await res.blob())
    const link = document.createElement('a')
    link.href = url
    link.download = named ?? fallbackName
    document.body.append(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  },
}
