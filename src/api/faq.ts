import { request } from './request.ts'

export type Faq = {
  id: number
  question: string
  answer: string
  category_id: number
  category_label: string
  category_label_en: string
  step_id: number
  step_label: string
  step_label_en: string
  sort: number
  status: number
  status_label: string
}

export type FaqGroup = {
  category_id: number
  category_code: string
  category_label: string
  category_label_en: string
  sort: number
  items: Faq[]
}

type GroupedFaqs = {
  items?: FaqGroup[]
}

export type DictItem = {
  id: number
  code: string
  label: string
  label_en: string
  sort: number
}

export type QaCategory = DictItem

type DictByCode = {
  items?: DictItem[]
}

export function getDictByCode(code: string) {
  const task = request<DictByCode>(`/dict/types/by-code/${encodeURIComponent(code)}`)
  return {
    abort: task.abort,
    promise: task.promise.then((data) => {
      return (data.items ?? []).slice().sort((a, b) => a.sort - b.sort)
    }),
  }
}

export function getQaCategories() {
  return getDictByCode('qa_category')
}

export function submitFaqFeedback(input: { category_id: number; content: string; email: string }) {
  return request<unknown>('/feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
}

export function getFaqsByGroup(q?: string) {
  const keyword = q?.trim().slice(0, 128) ?? ''
  const path = keyword ? `/qa/grouped?q=${encodeURIComponent(keyword)}` : '/qa/grouped'
  const task = request<GroupedFaqs>(path)
  return {
    abort: task.abort,
    promise: task.promise.then((data) => {
      return (data.items ?? [])
        .slice()
        .sort((a, b) => a.sort - b.sort)
        .map((group) => ({
          ...group,
          items: (group.items ?? []).slice().sort((a, b) => a.sort - b.sort),
        }))
    }),
  }
}
