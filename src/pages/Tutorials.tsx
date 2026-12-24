import { useRef, useState } from 'react'

const card =
  'flex items-center justify-between rounded-xl border border-[rgba(255,255,255,0.29)] bg-[linear-gradient(180deg,#0D0821_0%,#0C0918_36%,#090909_58%,#161616_100%)] px-4 py-3 sm:rounded-3xl sm:px-5 sm:py-[27px]'

const docs = [
  { name: 'User Manual.pdf', href: '/tutorials/user-manual.pdf' },
  { name: 'Quick Start Guide.pdf', href: '/tutorials/quick-start-guide.pdf' },
]

function Tutorials() {
  const pending = useRef(new Set<string>())
  const [busy, setBusy] = useState<string[]>([])

  const preview = (href: string) => {
    if (!href) return
    window.open(href, '_blank', 'noopener,noreferrer')
  }

  const download = async (href: string, name: string) => {
    if (!href || pending.current.has(name)) return
    pending.current.add(name)
    setBusy([...pending.current])
    try {
      const res = await fetch(href)
      if (!res.ok) throw new Error(String(res.status))
      const url = URL.createObjectURL(await res.blob())
      const link = document.createElement('a')
      link.href = url
      link.download = name
      link.rel = 'noreferrer'
      link.click()
      URL.revokeObjectURL(url)
    } catch {
      // 失败后恢复可点，方便重试
    } finally {
      pending.current.delete(name)
      setBusy([...pending.current])
    }
  }

  return (
    <main className="container pt-20 pb-10 sm:pt-40 sm:pb-16">
      <ul className="flex flex-col gap-4 sm:gap-5">
        {docs.map((doc) => (
          <li key={doc.name} className={card}>
            <span className="min-w-0 truncate text-[14px] font-semibold text-white sm:text-[24px]">{doc.name}</span>
            <div className="ml-3 flex shrink-0 items-center gap-3 sm:gap-5">
              <button
                type="button"
                aria-label={`Preview ${doc.name}`}
                className="cursor-pointer"
                onClick={() => preview(doc.href)}
              >
                <img src="/tutorials/preview.svg" alt="" width={38} height={38} className="size-[30px] sm:size-[38px]" />
              </button>
              <button
                type="button"
                aria-label={`Download ${doc.name}`}
                disabled={busy.includes(doc.name)}
                className="cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
                onClick={() => download(doc.href, doc.name)}
              >
                <img src="/tutorials/download.svg" alt="" width={38} height={38} className="size-[30px] sm:size-[38px]" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </main>
  )
}

export default Tutorials
