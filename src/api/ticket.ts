import { request } from './request.ts'

type Presign = {
  upload_url: string
  headers?: Record<string, string>
  object_key: string
}

export type TicketInput = {
  country_region: number
  email: string
  ntrip_account_work: number
  object_keys: string[]
  problem_desc: string
  product_id: string
  product_type: number
  sim_used: number
  time_options: { date: string; time: string }[]
  time_zone?: number
}

export function createTicket(input: TicketInput) {
  return request<unknown>('/tickets', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
}

export function uploadPublicFile(file: File) {
  const controller = new AbortController()
  const presign = request<Presign>('/public/files/presign', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ file_name: file.name, content_type: file.type }),
  })
  const promise = (async () => {
    const data = await presign.promise
    const uploadUrl = new URL(data.upload_url)
    const devUpload = import.meta.env.DEV
    const response = await fetch(devUpload ? `/r2-upload${uploadUrl.pathname}${uploadUrl.search}` : data.upload_url, {
      method: 'PUT',
      signal: controller.signal,
      headers: devUpload ? { ...data.headers, 'x-r2-host': uploadUrl.host } : data.headers,
      body: file,
    })
    if (!response.ok) throw new Error("Couldn't upload the file")
    return data.object_key
  })()
  return {
    promise,
    abort: () => {
      controller.abort()
      presign.abort()
    },
  }
}
