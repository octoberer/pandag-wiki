import { request } from './request.ts'

export type StepFile = {
  id: number
  sort: number
  content_type: string
  file_name: string
  file_size: number
  file_url: string
  object_key: string
  ossid: number
  storage: string
}

export type CheckItem = {
  id: number
  parent_id: number
  sort: number
  step_name: string
  step_name_en: string
  step_description: string
  step_description_en: string
  subtitle: string
  subtitle_en: string
  files?: StepFile[] | null
}

export type Step = CheckItem & {
  children_kind?: string
  children?: Step[] | null
}

type PublishedMaterials = {
  items?: Step[]
  version: number
  version_label: string
}

export function getPublishedMaterials() {
  const task = request<PublishedMaterials>('/materials/published')
  return {
    abort: task.abort,
    promise: task.promise.then((data) => {
      if (!data.items?.length) throw new Error('empty')
      return data.items.slice().sort((a, b) => a.sort - b.sort)
    }),
  }
}

type PublishedSteps = {
  items?: CheckItem[]
}

export function getPublishedSteps(taxonomy: string, tagId: number) {
  const params = `taxonomy=${encodeURIComponent(taxonomy)}&tag_id=${tagId}`
  const task = request<PublishedSteps>(`/materials/published/steps?${params}`)
  return {
    abort: task.abort,
    promise: task.promise
      .then((data) => (data.items ?? []).slice().sort((a, b) => a.sort - b.sort))
      .catch((err: unknown) => {
        if (err instanceof Error && err.message === '404') return []
        throw err
      }),
  }
}
