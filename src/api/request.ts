const HOST = 'https://pandag.yhjx.top'
const PREFIX = '/api/v1'

type ApiBody<T> = {
  code: number
  message: string
  data: T
}

export function request<T>(path: string, init?: Omit<RequestInit, 'signal'>) {
  const controller = new AbortController()
  const suffix = path.startsWith('/') ? path : `/${path}`
  // 本地页面和接口不同源，开发时走 Vite 代理，目标仍是 HOST
  const url = import.meta.env.DEV ? `${PREFIX}${suffix}` : `${HOST}${PREFIX}${suffix}`
  const promise = fetch(url, { ...init, signal: controller.signal }).then(async (res) => {
    if (!res.ok) throw new Error(String(res.status))
    const body = (await res.json()) as ApiBody<T>
    if (body.code !== 0) throw new Error(body.message || 'request failed')
    return body.data
  })
  return { promise, abort: () => controller.abort() }
}
