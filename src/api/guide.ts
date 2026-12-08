import { request } from './request.ts'

export type GuideTag = {
  id: number
  taxonomy_id: number
  taxonomy_code: string
  code: string
  name: string
  name_en: string
  sort: number
}

export type GuideTaxonomy = {
  id: number
  code: string
  name: string
  name_en: string
  sort: number
  tags: GuideTag[]
}

type Taxonomies = {
  items?: GuideTaxonomy[]
}

export function getGuideTaxonomies(code: string, q?: string) {
  const keyword = q?.trim().slice(0, 128) ?? ''
  const params = `code=${encodeURIComponent(code)}${keyword ? `&q=${encodeURIComponent(keyword)}` : ''}`
  const task = request<Taxonomies>(`/guide/taxonomies?${params}`)
  return {
    abort: task.abort,
    promise: task.promise.then((data) => {
      return (data.items ?? [])
        .slice()
        .sort((a, b) => a.sort - b.sort)
        .map((item) => ({
          ...item,
          tags: (item.tags ?? []).slice().sort((a, b) => a.sort - b.sort),
        }))
    }),
  }
}
