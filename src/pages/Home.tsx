import { useEffect, useRef, useState } from 'react'
import { getPublishedMaterials, type Step } from '../api/materials.ts'

const STORAGE_KEY = 'getting-started-progress'

const card =
  'rounded-3xl border border-[rgba(255,255,255,0.29)] bg-[linear-gradient(189deg,rgba(70,42,188,0.17)_-6.81%,rgba(255,255,255,0.15)_105.8%,rgba(255,255,255,0.14)_168.87%)] backdrop-blur-[4px]'

const stepCard =
  'rounded-2xl border border-[rgba(255,255,255,0.29)] bg-[linear-gradient(180deg,rgba(70,42,188,0.17)_-15.09%,rgba(22,22,22,0.39)_58.57%,#161616_99.83%)] sm:rounded-3xl'

const statusView = {
  completed: { label: 'Completed', tone: 'bg-[#47D69B]/30 text-[#47D69B]' },
  progress: { label: 'In progress', tone: 'bg-[rgba(70,42,188,0.2)] text-[#6B48FF]' },
  unfinished: { label: 'Unfinished', tone: 'bg-white/30 text-white/55' },
  confirm: { label: 'To be confirmed', tone: 'bg-[rgba(70,42,188,0.2)] text-[#6B48FF]' },
}

function StatusBadge({ status }: { status: keyof typeof statusView }) {
  const view = statusView[status]
  return (
    <span
      className={`inline-flex justify-center rounded-full px-2 py-0.5 text-[9px] sm:min-w-26 sm:px-3 sm:py-1.5 sm:text-[12px] ${view.tone}`}
    >
      {view.label}
    </span>
  )
}

function readChecked(): Record<string, boolean> {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const data: unknown = JSON.parse(raw)
    if (!data || typeof data !== 'object' || Array.isArray(data)) return {}
    return data as Record<string, boolean>
  } catch {
    return {}
  }
}

function childrenOf(step: Step) {
  if (!step.children?.length) return []
  return step.children.slice().sort((a, b) => a.sort - b.sort)
}

function leafItems(step: Step) {
  if (step.children_kind === 'category') {
    return childrenOf(step).flatMap((group) => childrenOf(group))
  }
  return childrenOf(step)
}

function videoOf(items: Step[]) {
  for (const item of items) {
    const file = item.files?.slice().sort((a, b) => a.sort - b.sort).find((entry) => entry.file_url)
    if (file) return file
  }
  return null
}

function youtubeId(file: { file_url: string; object_key: string }) {
  if (file.object_key.startsWith('youtube:')) return file.object_key.slice(8)
  try {
    return new URL(file.file_url).searchParams.get('v') ?? ''
  } catch {
    return ''
  }
}

function Home() {
  const [steps, setSteps] = useState<Step[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [checked, setChecked] = useState<Record<string, boolean>>(readChecked)
  const [locatedId, setLocatedId] = useState<number | null>(null)
  const [activeGroup, setActiveGroup] = useState<Record<number, number>>({})
  const scrollLock = useRef<number | null>(null)
  const summary = steps.at(-1)
  const checks = summary ? steps.slice(0, -1) : []
  const summaryText = summary?.subtitle_en ?? ''
  const doneOf = (step: Step) => leafItems(step).filter((item) => checked[String(item.id)]).length
  const total = checks.reduce((sum, step) => sum + leafItems(step).length, 0)
  const done = checks.reduce((sum, step) => sum + doneOf(step), 0)
  const percent = total === 0 ? 0 : Math.round((done / total) * 100)

  useEffect(() => {
    const { promise, abort } = getPublishedMaterials()
    promise
      .then((items) => {
        setSteps(items)
        setStatus('ready')
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
        setStatus('error')
      })
    return abort
  }, [])

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(checked))
    } catch {
      /* 隐私模式写不进去时，页面内勾选仍然可用 */
    }
  }, [checked])

  const toggle = (key: string) => {
    setChecked((prev) => {
      const next = { ...prev }
      if (next[key]) delete next[key]
      else next[key] = true
      return next
    })
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const scrollToStep = (id: number) => {
    const target = document.getElementById(`step-${id}`)
    const card = document.getElementById('progress-card')
    if (!target || !card) return
    const headerHeight = document.querySelector('header')?.getBoundingClientRect().height ?? 0
    const top =
      target.getBoundingClientRect().top +
      window.scrollY -
      headerHeight -
      card.getBoundingClientRect().height -
      24
    scrollLock.current = id
    setLocatedId(id)
    window.scrollTo({ top, behavior: 'smooth' })
  }

  useEffect(() => {
    if (status !== 'ready' || steps.length === 0) return
    const locate = () => {
      const card = document.getElementById('progress-card')
      const headerHeight = document.querySelector('header')?.getBoundingClientRect().height ?? 0
      const line = headerHeight + (card?.getBoundingClientRect().height ?? 0) + 24
      if (scrollLock.current != null) {
        const target = document.getElementById(`step-${scrollLock.current}`)
        if (!target || Math.abs(target.getBoundingClientRect().top - line) > 4) return
        scrollLock.current = null
      }
      let next = steps[0].id
      for (const step of steps) {
        const el = document.getElementById(`step-${step.id}`)
        if (el && el.getBoundingClientRect().top <= line + 1) next = step.id
      }
      setLocatedId((prev) => (prev === next ? prev : next))
    }
    const release = () => {
      scrollLock.current = null
      locate()
    }
    locate()
    window.addEventListener('scroll', locate, { passive: true })
    window.addEventListener('scrollend', release)
    window.addEventListener('wheel', release, { passive: true })
    window.addEventListener('touchstart', release, { passive: true })
    return () => {
      window.removeEventListener('scroll', locate)
      window.removeEventListener('scrollend', release)
      window.removeEventListener('wheel', release)
      window.removeEventListener('touchstart', release)
    }
  }, [status, steps])

  const goPrevious = () => {
    const prevStep = checks[checks.length - 1]
    if (!prevStep) return
    scrollToStep(prevStep.id)
  }

  if (status !== 'ready' || !summary) {
    return (
      <main className="container pt-5 pb-16 sm:pt-10">
        <p className="text-sm text-white/60">
          {status === 'error' ? "Couldn't load the guide." : 'Loading...'}
        </p>
      </main>
    )
  }

  const located = steps.find((step) => step.id === locatedId) ?? steps[0]

  return (
    <main className="container pt-5 pb-16 sm:pt-10">
      <div id="progress-card" className="sticky top-[71px] z-10 hidden bg-black sm:block">
        <section className={`${card} px-5 pt-5 pb-6`}>
          <div className="flex items-center gap-5">
            <img src="/progress/machine.png" alt="" className="h-9 w-[55px] object-cover" />
            <p className="text-base text-white/55">G1 SERIES • M1500 SD / RD</p>
          </div>

          <div className="relative -mx-5 mt-5 px-10">
            <ol className="relative flex items-start">
              {steps.map((step, index) => {
                return (
                  <li key={step.id} className="relative flex w-0 min-w-0 flex-1 flex-col items-center">
                    {index < steps.length - 1 && (
                      <span className="absolute top-[21px] left-1/2 h-px w-full bg-[#6B48FF]" />
                    )}
                    <button
                      type="button"
                      onClick={() => scrollToStep(step.id)}
                      className={`z-10 flex size-11 cursor-pointer items-center justify-center rounded-full border border-[#6B48FF] text-2xl leading-none font-medium ${step.id === located.id
                        ? 'bg-[#6B48FF] text-white shadow-[inset_0_0_10px_rgba(255,255,255,0.25)]'
                        : 'bg-[#16141f] text-[#6B48FF] shadow-[0_0_4px_#6B48FF]'
                        }`}
                    >
                      {step.sort}
                    </button>
                    <p className="mt-3 w-full text-center text-sm font-medium text-white">
                      {step.step_name_en}
                    </p>
                    {step.subtitle_en ? (
                      <p className="mt-1 w-full text-center text-xs text-white/60">{step.subtitle_en}</p>
                    ) : null}
                  </li>
                )
              })}
            </ol>
          </div>

          <div className="mt-8 flex items-center gap-2.5">
            <span className="shrink-0 text-xs text-white">Progress: {percent}%</span>
            <div className="relative h-2.5 flex-1 rounded-full bg-white/80">
              <div
                className="h-full rounded-full bg-[linear-gradient(90deg,rgba(29,35,214,0.81)_0%,rgba(102,107,255,0.81)_52.9%,rgba(197,181,255,0.81)_100%)]"
                style={{ width: `${percent}%` }}
              />
              <img
                src="/progress/knob.svg"
                alt=""
                className="absolute top-1/2 size-[22px] -translate-x-1/2 -translate-y-1/2"
                style={{ left: `clamp(11px, ${percent}%, calc(100% - 11px))` }}
              />
            </div>
            <span className="shrink-0 text-xs text-white">
              {done}/<span className="text-white/55">{total}</span>
            </span>
          </div>
        </section>
      </div>

      {checks.map((step, index) => {
        const items = leafItems(step)
        const groups = step.children_kind === 'category' ? childrenOf(step) : []
        const selected = groups.find((group) => group.id === activeGroup[step.id]) ?? groups[0]
        const visible = selected ? childrenOf(selected) : items
        const video = videoOf(visible)
        const videoKey = video ? youtubeId(video) : ''
        const videoLabel =
          video && video.file_name && !/^youtube-[\w-]+$/.test(video.file_name)
            ? video.file_name
            : (selected?.step_name_en ?? step.step_name_en)
        const stepDone = doneOf(step)
        const completed = items.length > 0 && stepDone === items.length
        return (
          <section id={`step-${step.id}`} key={step.id} className={`${index === 0 ? 'sm:mt-6' : 'mt-5 sm:mt-6'} flex items-start gap-3 sm:gap-7`}>
            <span className="flex size-[22px] shrink-0 items-center justify-center rounded-full border border-[#6B48FF] text-[12px] leading-none font-medium text-[#6B48FF] sm:size-11 sm:text-2xl">
              {step.sort}
            </span>
            <div className={`${stepCard} min-w-0 flex-1 px-4 pt-4 pb-2 sm:px-6 sm:pt-5`}>
              <div className="flex items-start justify-between gap-2 sm:gap-4">
                <div>
                  <h1 className="text-[14px] font-medium text-white sm:text-2xl">
                    {String(step.sort).padStart(2, '0')} · {step.step_name_en}
                  </h1>
                  {step.subtitle_en ? (
                    <p className="mt-1 text-[9px] text-white/60 sm:mt-2 sm:text-sm">{step.subtitle_en}</p>
                  ) : null}
                  {step.step_description_en ? (
                    <p className="mt-1 text-[12px] leading-4 text-white/56 sm:text-sm sm:leading-5">{step.step_description_en}</p>
                  ) : null}
                </div>
                <StatusBadge status={completed ? 'completed' : 'progress'} />
              </div>
              {groups.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5 sm:mt-4 sm:gap-2">
                  {groups.map((group) => {
                    const on = group.id === selected?.id
                    return (
                      <button
                        key={group.id}
                        type="button"
                        onClick={() =>
                          setActiveGroup((prev) => ({ ...prev, [step.id]: group.id }))
                        }
                        className={`cursor-pointer rounded-[24px] border px-2 py-0.5 text-[10px] text-white sm:px-4 sm:py-1.5 sm:text-sm ${on
                          ? 'border-[rgba(207,196,252,0.32)] bg-[rgba(107,72,255,0.30)]'
                          : 'border-white/32 bg-white/11'
                          }`}
                      >
                        {group.step_name_en}
                      </button>
                    )
                  })}
                </div>
              )}
              <ul className="mt-4">
                {visible.map((item, index) => {
                  const key = String(item.id)
                  return (
                    <li key={key} className="border-b border-white/10 last:border-b-0">
                      <button
                        type="button"
                        aria-pressed={Boolean(checked[key])}
                        onClick={() => toggle(key)}
                        className="flex w-full cursor-pointer items-start gap-2 py-3 text-left text-white sm:gap-2.5 sm:py-4 sm:text-sm sm:leading-[22px]"
                      >
                        {checked[key] ? (
                          <img src="/progress/check.svg" alt="" className="size-4 shrink-0 sm:size-[22px]" />
                        ) : (
                          <svg viewBox="0 0 22 22" aria-hidden="true" className="size-4 shrink-0 sm:size-[22px]">
                            <circle cx="11" cy="11" r="10" fill="none" stroke="white" strokeWidth="1" />
                            <path d="M8.85115 15.9357L4.19531 11.2798L5.12997 10.3452L8.85989 14.0751L16.87 6.06494L17.8047 6.9996L8.85115 15.9357Z" fill="white" />
                          </svg>
                        )}
                        <span className="min-w-0">
                          <span className="block text-[12px] leading-4 sm:text-[18px] sm:leading-[22px]">{index + 1}.{item.step_name_en}</span>
                          {item.subtitle_en ? (
                            <span className="mt-1 block text-[10px] leading-4 text-white/60 sm:text-sm">{item.subtitle_en}</span>
                          ) : null}
                          {item.step_description_en ? (
                            <span className="mt-1 block text-[12px] leading-4 text-white/56 sm:text-[16px] sm:leading-5">
                              {item.step_description_en}
                            </span>
                          ) : null}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
              {video && (
                <div className="mt-6 flex flex-col items-center">
                  <a
                    href={video.file_url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={videoLabel}
                    className="group relative block w-full overflow-hidden rounded-xl bg-[#272727] sm:w-1/2"
                  >
                    {videoKey ? (
                      <img
                        src={`https://i.ytimg.com/vi/${videoKey}/maxresdefault.jpg`}
                        alt=""
                        className="aspect-video w-full object-cover"
                        onError={(event) => {
                          const img = event.currentTarget
                          const fallback = `https://i.ytimg.com/vi/${videoKey}/hqdefault.jpg`
                          if (img.src !== fallback) img.src = fallback
                        }}
                      />
                    ) : (
                      <span className="flex aspect-video items-center justify-center px-6 text-center text-sm text-white">
                        {videoLabel}
                      </span>
                    )}
                    <span className="absolute top-1/2 left-1/2 flex h-12 w-[68px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-xl bg-[#212121]/80 transition-colors group-hover:bg-[#FF0000]">
                      <span className="ml-1 border-y-[11px] border-l-[19px] border-y-transparent border-l-white" />
                    </span>
                  </a>
                  <a
                    href={video.file_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 max-w-full truncate text-center text-[10px] text-[#6B48FF] sm:mt-4 sm:w-1/2 sm:text-[16px]"
                  >
                    {videoLabel}.youtube.com
                  </a>
                </div>
              )}
              <div className={`mb-4 flex items-center justify-between gap-4 ${video ? 'mt-4' : 'mt-6'}`}>
                <span className="text-[9px] text-white sm:text-[16px]">
                  {stepDone}/<span className="text-white/56">{items.length}</span>
                </span>
                <div className="flex items-center gap-1.5 sm:gap-3">
                  {index > 0 && (
                    <button
                      type="button"
                      onClick={() => scrollToStep(checks[index - 1].id)}
                      className="cursor-pointer rounded-full border border-white px-2 py-0.5 text-[9px] text-white sm:px-5 sm:py-2 sm:text-[16px]"
                    >
                      Previous
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => scrollToStep((checks[index + 1] ?? summary).id)}
                    className="shrink-0 cursor-pointer rounded-full bg-[#6B48FF] px-2 py-0.5 text-[9px] text-white sm:px-5 sm:py-2 sm:text-[16px]"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </section>
        )
      })}

      <section id={`step-${summary.id}`} className="mt-5 flex items-start gap-3 sm:mt-6 sm:gap-7">
        <span className="flex size-[22px] shrink-0 items-center justify-center rounded-full border border-[#6B48FF] text-[12px] leading-none font-medium text-[#6B48FF] sm:size-11 sm:text-2xl">
          {summary.sort}
        </span>
        <div className={`${stepCard} min-w-0 flex-1 px-4 pt-4 pb-4 sm:px-6 sm:pt-5 sm:pb-5`}>
          <div className="flex items-start justify-between gap-2 sm:gap-4">
            <div>
              <h1 className="text-[14px] font-medium text-white sm:text-[24px]">
                {String(summary.sort).padStart(2, '0')} · {summary.step_name_en}
              </h1>
              {summaryText ? <p className="mt-1 text-sm text-white/60">{summaryText}</p> : null}
              {summary.step_description_en ? (
                <p className="mt-1 text-[12px] leading-4 text-white/56 sm:text-sm sm:leading-5">{summary.step_description_en}</p>
              ) : null}
            </div>
            <StatusBadge status="progress" />
          </div>

          <div className="mt-5 rounded-t-lg border border-[rgba(255,255,255,0.28)] bg-[rgba(233,227,255,0.09)]">
            <div className="grid grid-cols-[minmax(0,1fr)_52px_86px] items-center py-3 pl-4 pr-0 text-[10px] text-white/56 sm:grid-cols-[minmax(0,1fr)_72px_132px] sm:px-4 sm:text-sm">
              <span>Inspection Process</span>
              <span className="text-center">Confirmed</span>
              <span className="text-center">Status</span>
            </div>
          </div>
          <ul>
            {checks.map((step) => {
              const count = leafItems(step).length
              const stepDone = doneOf(step)
              const finished = count > 0 && stepDone === count
              return (
                <li
                  key={step.id}
                  className="grid grid-cols-[minmax(0,1fr)_52px_86px] items-center border-b border-white/10 py-3.5 pl-4 pr-0 text-[12px] text-white sm:grid-cols-[minmax(0,1fr)_72px_132px] sm:px-4 sm:text-sm"
                >
                  <span className="min-w-0">
                    {step.sort}.{step.step_name_en}
                  </span>
                  <span className="text-center whitespace-nowrap">
                    {stepDone}/<span className="text-white/56">{count}</span>
                  </span>
                  <span className="text-center">
                    <StatusBadge status={finished ? 'completed' : 'unfinished'} />
                  </span>
                </li>
              )
            })}
            <li className="grid grid-cols-[minmax(0,1fr)_52px_86px] items-center border-b border-white/10 py-3.5 pl-4 pr-0 text-[12px] text-white sm:grid-cols-[minmax(0,1fr)_72px_132px] sm:px-4 sm:text-sm">
              <span className="min-w-0">
                {summary.sort}.{summary.step_name_en}
              </span>
              <span className="text-center whitespace-nowrap">
                {done}/<span className="text-white/56">{total}</span>
              </span>
              <span className="text-center">
                <StatusBadge status="confirm" />
              </span>
            </li>
          </ul>

          <div className="mt-4 flex items-center justify-between">
            <span className="text-[9px] text-white sm:text-[16px]">
              {done}/<span className="text-white/56">{total}</span>
            </span>
            <div className="flex items-center gap-1.5 sm:gap-3">
              <button
                type="button"
                onClick={goPrevious}
                className="cursor-pointer rounded-full border border-white px-2 py-0.5 text-[9px] text-white sm:px-5 sm:py-2 sm:text-[16px]"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={scrollToTop}
                className="cursor-pointer rounded-full bg-[#6B48FF] px-2 py-0.5 text-[9px] text-white sm:px-5 sm:py-2 sm:text-[16px]"
              >
                Complete teaching
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Home
