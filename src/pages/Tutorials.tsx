import { useEffect, useState } from 'react'
import { getGuideTaxonomies, type GuideTag } from '../api/guide.ts'
import { getPublishedSteps, type CheckItem } from '../api/materials.ts'

const panel =
  'rounded-xl border border-[rgba(255,255,255,0.16)] bg-black bg-[linear-gradient(185deg,rgba(107,72,255,0.06)_8.16%,rgba(255,255,255,0.09)_96%)] shadow-[0_4px_31px_11px_rgba(255,255,255,0.11)] backdrop-blur-[9px] sm:rounded-[28px]'

const contentBg =
  'rounded-xl border border-[rgba(255,255,255,0.29)] bg-[linear-gradient(189deg,rgba(70,42,188,0.17)_-6.81%,rgba(255,255,255,0.15)_105.8%,rgba(255,255,255,0.14)_168.87%)] backdrop-blur-[4px] sm:rounded-3xl sm:bg-[linear-gradient(180deg,rgba(70,42,188,0.17)_-15.09%,rgba(22,22,22,0.39)_58.57%,#161616_99.83%)] sm:backdrop-blur-none'

function youtubeId(file: { file_url: string; object_key: string }) {
  if (file.object_key.startsWith('youtube:')) return file.object_key.slice(8)
  try {
    return new URL(file.file_url).searchParams.get('v') ?? ''
  } catch {
    return ''
  }
}

function Tutorials() {
  const [query, setQuery] = useState('')
  const [keyword, setKeyword] = useState('')
  const [tags, setTags] = useState<GuideTag[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [activeId, setActiveId] = useState<number | null>(null)
  const [steps, setSteps] = useState<CheckItem[]>([])
  const [stepStatus, setStepStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const active = tags.find((item) => item.id === activeId) ?? null
  const video = steps[0]?.files?.slice().sort((a, b) => a.sort - b.sort)[0]
  const videoUrl = video?.file_url ?? ''
  const videoKey = video && videoUrl ? youtubeId(video) : ''
  const videoLabel = active?.name_en ?? ''

  const search = (value: string) => setKeyword(value.trim())

  useEffect(() => {
    const task = getGuideTaxonomies('part', keyword)
    task.promise
      .then((items) => {
        const next = items[0]?.tags ?? []
        setTags(next)
        setActiveId((current) => (next.some((tag) => tag.id === current) ? current : (next[0]?.id ?? null)))
        setStatus('ready')
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
        setStatus('error')
      })
    return () => task.abort()
  }, [keyword])

  useEffect(() => {
    if (activeId == null) return
    let cancelled = false
    const task = getPublishedSteps('part', activeId)
    setSteps([])
    setStepStatus('loading')
    task.promise
      .then((items) => {
        if (cancelled) return
        setSteps(items)
        setStepStatus('ready')
      })
      .catch((err: unknown) => {
        if (cancelled || (err instanceof DOMException && err.name === 'AbortError')) return
        setStepStatus('error')
      })
    return () => {
      cancelled = true
      task.abort()
    }
  }, [activeId])

  return (
    <main className="container pt-6 pb-10 sm:pt-10 sm:pb-16">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-stretch sm:gap-6">
        <aside className={`${panel} sticky top-[70px] z-10 overflow-hidden sm:static sm:w-1/3 sm:max-w-[340px] sm:shrink-0`}>
          <form
            className="mx-4 mt-4 flex h-10 items-center gap-2 rounded-full border border-white/25 px-3 sm:mx-4 sm:mt-5"
            onSubmit={(event) => {
              event.preventDefault()
              search(query)
            }}
          >
            <button type="submit" aria-label="Search" className="shrink-0 cursor-pointer">
              <img src="/faqs/search.svg" alt="" className="size-4" />
            </button>
            <input
              value={query}
              onChange={(event) => {
                const value = event.target.value
                setQuery(value)
                if (!value.trim()) search('')
              }}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
                event.preventDefault()
                search(event.currentTarget.value)
              }}
              enterKeyHint="search"
              maxLength={128}
              placeholder="Search for component keywords"
              className="min-w-0 flex-1 bg-transparent text-[12px] text-white/54 outline-none placeholder:text-white/54 sm:text-[14px]"
            />
          </form>
          {status === 'loading' ? (
            <p className="px-5 py-6 text-[12px] text-white/54 sm:text-[18px]">Loading...</p>
          ) : status === 'error' ? (
            <p className="px-5 py-6 text-[12px] text-white/54 sm:text-[18px]">Couldn't load components.</p>
          ) : tags.length === 0 ? (
            <p className="px-5 py-6 text-[12px] text-white/54 sm:text-[18px]">No matching components.</p>
          ) : (
            <ul className="mt-3 sm:mt-4.5 pb-3">
              {tags.map((item) => {
                const selected = item.id === activeId
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      aria-current={selected ? 'true' : undefined}
                      onClick={() => setActiveId(item.id)}
                      className={`w-full cursor-pointer border-l-[3px] px-5 py-2.5 text-left text-[12px] sm:py-[15px] sm:text-[18px] ${selected
                        ? 'border-[#6B48FF] bg-[#6B48FF]/14 font-medium text-white'
                        : 'border-transparent text-white/54 hover:text-white'
                        }`}
                    >
                      {item.name_en}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </aside>

        <section className={`${contentBg} min-w-0 flex-1 p-2.5 sm:px-8 sm:py-8`}>
          {status !== 'ready' ? (
            <p className="text-[12px] text-white sm:text-[18px]">{status === 'error' ? "Couldn't load components." : 'Loading...'}</p>
          ) : !active ? (
            <p className="text-[12px] text-white sm:text-[18px]">No matching components.</p>
          ) : (
            <>
              <h1 className="text-[14px] font-semibold text-white sm:text-[24px]">{active.name_en}</h1>
              {stepStatus === 'loading' ? (
                <p className="mt-6 text-[12px] text-white sm:text-[18px]">Loading...</p>
              ) : stepStatus === 'error' ? (
                <p className="mt-6 text-[12px] text-white sm:text-[18px]">Couldn't load steps.</p>
              ) : steps.length === 0 ? (
                <p className="mt-6 text-[12px] text-white sm:text-[18px]">No steps for this component.</p>
              ) : (
                <ol className="mt-5 sm:mt-6">
                  {steps.map((step, index) => (
                    <li
                      key={step.id}
                      className="border-b border-white/20 py-4 text-[12px] leading-5 text-white sm:py-5 sm:text-[18px] sm:leading-7"
                    >
                      {index + 1}.{step.step_name_en}
                    </li>
                  ))}
                </ol>
              )}
              {stepStatus === 'ready' && videoUrl && (
                <div className="mt-6 flex flex-col items-center">
                  <a
                    href={videoUrl}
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
                    href={videoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 max-w-full truncate text-center text-[10px] text-[#6B48FF] sm:mt-4 sm:w-1/2 sm:text-[16px]"
                  >
                    {videoLabel}.youtube.com
                  </a>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  )
}

export default Tutorials
