import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import { getFaqsByGroup, getQaCategories, submitFaqFeedback, type FaqGroup, type QaCategory } from '../api/faq.ts'
import Select from '../components/Select.tsx'
import SuccessDialog from '../components/SuccessDialog.tsx'

const panel =
  'rounded-xl border border-white/10 bg-[linear-gradient(180deg,rgba(70,42,188,0.1)_-15.09%,rgba(22,22,22,0.39)_58.57%,#161616_99.83%)] sm:rounded-3xl sm:border-[rgba(255,255,255,0.29)] sm:bg-[linear-gradient(180deg,rgba(70,42,188,0.17)_-15.09%,rgba(22,22,22,0.39)_58.57%,#161616_99.83%)]'

function ChatIcon() {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className="size-[18px] shrink-0 sm:size-7">
      <g clipPath="url(#chat-icon)">
        <path d="M6.1355 14C6.1355 14.3481 6.27378 14.6819 6.51992 14.9281C6.76606 15.1742 7.0999 15.3125 7.44799 15.3125C7.79609 15.3125 8.12993 15.1742 8.37607 14.9281C8.62221 14.6819 8.76049 14.3481 8.76049 14C8.76049 13.6519 8.62221 13.3181 8.37607 13.0719C8.12993 12.8258 7.79609 12.6875 7.44799 12.6875C7.0999 12.6875 6.76606 12.8258 6.51992 13.0719C6.27378 13.3181 6.1355 13.6519 6.1355 14Z" fill="white" />
        <path d="M12.6892 14C12.6892 14.3481 12.8275 14.6819 13.0736 14.9281C13.3198 15.1742 13.6536 15.3125 14.0017 15.3125C14.3498 15.3125 14.6836 15.1742 14.9298 14.9281C15.1759 14.6819 15.3142 14.3481 15.3142 14C15.3142 13.6519 15.1759 13.3181 14.9298 13.0719C14.6836 12.8258 14.3498 12.6875 14.0017 12.6875C13.6536 12.6875 13.3198 12.8258 13.0736 13.0719C12.8275 13.3181 12.6892 13.6519 12.6892 14Z" fill="white" />
        <path d="M19.2429 14C19.2429 14.3481 19.3812 14.6819 19.6273 14.9281C19.8735 15.1742 20.2073 15.3125 20.5554 15.3125C20.9035 15.3125 21.2373 15.1742 21.4835 14.9281C21.7296 14.6819 21.8679 14.3481 21.8679 14C21.8679 13.6519 21.7296 13.3181 21.4835 13.0719C21.2373 12.8258 20.9035 12.6875 20.5554 12.6875C20.2073 12.6875 19.8735 12.8258 19.6273 13.0719C19.3812 13.3181 19.2429 13.6519 19.2429 14Z" fill="white" />
        <path d="M11.1282 27.9999C9.89759 28.0032 8.66773 27.9371 7.44451 27.8021C5.30602 27.5974 3.73802 27.3331 2.66178 26.9936C1.42978 26.6051 0.750787 26.3899 0.792786 25.6094C0.812104 25.4083 0.894665 25.2185 1.02861 25.0672C1.16256 24.916 1.34099 24.8111 1.53828 24.7676C2.52528 24.5996 3.35303 24.3389 4.02677 23.9854C4.02152 23.7299 3.89902 23.4971 3.69077 23.2626C2.59117 22.0473 1.70646 20.6537 1.07454 19.1414C0.397051 17.5249 0.0330086 15.7944 0.00178996 14.0419C-0.0287272 12.1717 0.331274 10.3157 1.05879 8.59246C1.77628 6.91247 2.77203 5.41973 4.01802 4.15623C5.28654 2.87823 6.7883 1.85527 8.442 1.14275C10.1622 0.400168 12.0144 0.0115307 13.888 0L13.895 0C15.918 0 17.6977 0.353498 19.3445 1.05175C21.0262 1.76399 22.5259 2.74924 23.8052 3.97773C25.0962 5.22552 26.1301 6.71424 26.8484 8.35971C27.5922 10.038 27.9789 11.8597 27.9982 13.7742C28.029 15.5383 27.7084 17.2908 27.0549 18.9297C26.423 20.5083 25.5039 21.9561 24.3442 23.1996C23.1762 24.4429 21.8021 25.4749 20.2825 26.2499C18.7094 27.0565 16.9995 27.5622 15.2407 27.7409C14.8137 27.8004 14.329 27.8511 13.8162 27.8914C12.9218 27.9592 12.0252 27.9954 11.1282 27.9999ZM4.58852 25.6584C5.41277 25.8124 6.42601 25.9454 7.61951 26.0591C9.09336 26.2231 10.577 26.2816 12.0592 26.2341C12.6542 26.2166 13.1915 26.1869 13.678 26.1484C14.1575 26.1099 14.609 26.0609 15.0325 26.0049C16.5843 25.8489 18.0935 25.4049 19.4827 24.6959C20.8232 24.0122 22.0357 23.1023 23.0667 22.0062C24.0791 20.92 24.8813 19.6556 25.4327 18.2769C25.9993 16.8513 26.2771 15.3273 26.2499 13.7934C26.24 12.1958 25.9114 10.6161 25.2834 9.147C24.6554 7.67789 23.7405 6.34886 22.5924 5.23773C21.4517 4.14479 20.1193 3.27153 18.662 2.66174C17.2016 2.05152 15.6334 1.74145 14.0507 1.74999C12.222 1.76924 10.619 2.10524 9.14025 2.74924C7.69107 3.37172 6.3751 4.26705 5.26402 5.38648C4.16073 6.50879 3.28012 7.83001 2.66878 9.28021C2.03663 10.7764 1.72428 12.3882 1.75178 14.0122C1.77841 15.5388 2.09432 17.0465 2.68278 18.4554C3.23876 19.7878 4.01755 21.0157 4.98577 22.0867C5.41977 22.5732 5.68577 23.1052 5.78376 23.6739C5.91851 24.4509 5.57727 25.1264 4.85102 25.5271C4.7644 25.5726 4.67689 25.6164 4.58852 25.6584Z" fill="white" />
      </g>
      <defs>
        <clipPath id="chat-icon">
          <rect width="28" height="28" fill="white" />
        </clipPath>
      </defs>
    </svg>
  )
}

function HeadsetIcon() {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className="size-[18px] shrink-0 sm:size-7">
      <path d="M24.2667 15.8667H20.5334C19.7908 15.8667 19.0786 16.1617 18.5535 16.6868C18.0284 17.2119 17.7334 17.9241 17.7334 18.6667V22.8667C17.7334 23.6093 18.0284 24.3215 18.5535 24.8466C19.0786 25.3717 19.7908 25.6667 20.5334 25.6667H24.2667C24.7618 25.6667 25.2366 25.47 25.5866 25.12C25.9367 24.7699 26.1334 24.2951 26.1334 23.8V17.7334C26.1334 17.2383 25.9367 16.7635 25.5866 16.4134C25.2366 16.0634 24.7618 15.8667 24.2667 15.8667ZM20.5334 17.7334H24.2667V23.8H20.5334C20.2858 23.8 20.0484 23.7017 19.8734 23.5267C19.6984 23.3516 19.6 23.1142 19.6 22.8667V18.6667C19.6 18.5441 19.6242 18.4228 19.6711 18.3095C19.718 18.1963 19.7867 18.0934 19.8734 18.0067C19.9601 17.9201 20.063 17.8513 20.1762 17.8044C20.2894 17.7575 20.4108 17.7334 20.5334 17.7334ZM7.4667 15.8667H3.73337C3.2383 15.8667 2.7635 16.0634 2.41343 16.4134C2.06337 16.7635 1.8667 17.2383 1.8667 17.7334V23.8C1.8667 24.2951 2.06337 24.7699 2.41343 25.12C2.7635 25.47 3.2383 25.6667 3.73337 25.6667H7.4667C8.20931 25.6667 8.9215 25.3717 9.4466 24.8466C9.9717 24.3215 10.2667 23.6093 10.2667 22.8667V18.6667C10.2667 17.9241 9.9717 17.2119 9.4466 16.6868C8.9215 16.1617 8.20931 15.8667 7.4667 15.8667ZM3.73337 17.7334H7.4667C7.58927 17.7334 7.71063 17.7575 7.82387 17.8044C7.93711 17.8513 8.04 17.9201 8.12667 18.0067C8.21333 18.0934 8.28208 18.1963 8.32899 18.3095C8.37589 18.4228 8.40003 18.5441 8.40003 18.6667V22.8667C8.40003 23.1142 8.3017 23.3516 8.12667 23.5267C7.95163 23.7017 7.71424 23.8 7.4667 23.8H3.73337V17.7334Z" fill="white" />
      <path d="M14 2.33325C20.609 2.33325 26.0242 7.68265 26.132 14.2669L26.1334 14.4666V20.0666C26.1344 20.3088 26.0413 20.5419 25.8737 20.7167C25.7061 20.8915 25.4771 20.9944 25.2351 21.0034C24.993 21.0125 24.757 20.9272 24.5767 20.7654C24.3964 20.6037 24.2861 20.3782 24.269 20.1366L24.2667 20.0666V14.4666C24.2667 8.82225 19.6444 4.19992 14 4.19992C8.41217 4.19992 3.82577 8.72985 3.73477 14.2977L3.73337 14.4666V20.0666C3.73445 20.3088 3.64135 20.5419 3.47372 20.7167C3.3061 20.8915 3.07708 20.9944 2.83506 21.0034C2.59304 21.0125 2.35696 20.9272 2.1767 20.7654C1.99644 20.6037 1.88611 20.3782 1.86903 20.1366L1.8667 20.0666V14.4666C1.8667 7.79092 7.32437 2.33325 14 2.33325Z" fill="white" />
      <path d="M18.6666 7.93335C18.8542 7.93335 19.0287 7.98842 19.1748 8.08362L19.227 8.12048C21.11 9.53402 22.1474 11.7647 22.1988 14.2889L22.2006 14.4788L20.334 14.4798C20.3326 12.5011 19.5906 10.7982 18.2349 9.71322L18.1061 9.61288C17.9496 9.49527 17.834 9.33139 17.7757 9.14445C17.7174 8.95751 17.7194 8.75698 17.7814 8.57124C17.8434 8.3855 17.9622 8.22396 18.1211 8.10948C18.2799 7.995 18.4708 7.93338 18.6666 7.93335Z" fill="#6B48FF" />
    </svg>
  )
}

function RequiredMark() {
  return <span className="text-[#6B48FF]">*</span>
}

function Faqs() {
  const [groups, setGroups] = useState<FaqGroup[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [query, setQuery] = useState('')
  const [keyword, setKeyword] = useState('')
  const [openId, setOpenId] = useState<number | null>(null)
  const [askOpen, setAskOpen] = useState(false)
  const [categories, setCategories] = useState<QaCategory[]>([])
  const [categoryId, setCategoryId] = useState('')
  const [description, setDescription] = useState('')
  const [email, setEmail] = useState('')
  const [askStatus, setAskStatus] = useState<'idle' | 'loading' | 'ready' | 'submitting' | 'error'>('idle')
  const [askError, setAskError] = useState('')
  const [askTried, setAskTried] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const categoryError = categoryId ? '' : 'Please select a problem classification'
  const descriptionError = description.trim() ? '' : 'Please enter a problem description'
  const emailValue = email.trim()
  const emailError = !emailValue
    ? 'Please enter a contact email'
    : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)
      ? ''
      : 'Please enter a valid email'
  const submitToken = useRef(0)

  const closeAsk = () => {
    submitToken.current += 1
    setAskOpen(false)
  }

  const openAsk = () => {
    setCategoryId('')
    setDescription('')
    setEmail('')
    setAskError('')
    setAskTried(false)
    setAskOpen(true)
  }

  const submitAsk = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    setAskTried(true)
    const content = description.trim()
    const mail = email.trim()
    const id = Number(categoryId)
    if (!id || descriptionError || emailError || askStatus === 'submitting') return
    const token = submitToken.current
    setAskStatus('submitting')
    setAskError('')
    const task = submitFaqFeedback({ category_id: id, content, email: mail })
    task.promise
      .then(() => {
        if (submitToken.current !== token) return
        setAskOpen(false)
        setSubmitted(true)
      })
      .catch((err: unknown) => {
        if (submitToken.current !== token) return
        if (err instanceof DOMException && err.name === 'AbortError') return
        setAskStatus('ready')
        setAskError(err instanceof Error ? err.message : "Couldn't submit the question.")
      })
  }

  useEffect(() => {
    if (!askOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeAsk()
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [askOpen])

  useEffect(() => {
    if (!askOpen) return
    const task = getQaCategories()
    setAskStatus('loading')
    task.promise
      .then((items) => {
        setCategories(items)
        setAskStatus('ready')
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
        setAskStatus('error')
        setAskError(err instanceof Error ? err.message : "Couldn't load categories.")
      })
    return () => task.abort()
  }, [askOpen])

  useEffect(() => {
    const task = getFaqsByGroup(keyword)
    task.promise
      .then((groups) => {
        setGroups(groups)
        setOpenId((current) => {
          if (current == null) return null
          const items = groups.flatMap((group) => group.items)
          return items.some((item) => item.id === current) ? current : null
        })
        setStatus('ready')
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
        setStatus('error')
      })
    return () => task.abort()
  }, [keyword])

  return (
    <main className="container pt-6 pb-10 sm:pt-20 sm:pb-16">
      <label className={`${panel} hidden h-16 items-center gap-5 px-10 sm:flex`}>
        <img src="/faqs/search.svg" alt="" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
            setKeyword(event.currentTarget.value.trim())
          }}
          maxLength={128}
          placeholder="Search for keywords related to the problem"
          className="min-w-0 flex-1 bg-transparent text-lg text-white outline-none placeholder:text-white/55"
        />
      </label>

      {status !== 'ready' ? (
        <p className="text-sm text-white/60 sm:mt-6">
          {status === 'error' ? "Couldn't load FAQs." : 'Loading...'}
        </p>
      ) : groups.length === 0 ? (
        <p className="text-sm text-white/60 sm:mt-6">No matching questions.</p>
      ) : (
        <div className="space-y-5 sm:mt-5">
          {groups.map((group) => (
            <section key={group.category_id} className={`${panel} px-5 py-5 sm:px-6 sm:py-4.5`}>
              <h2 className="text-sm font-semibold text-[#6B48FF] sm:text-2xl">{group.category_label_en}</h2>
              <p className="mt-1 text-[9px] text-white/60 sm:mt-2.5 sm:text-sm">Q&A</p>
              <ul className="mt-5">
                {group.items.map((item, index) => {
                  const open = openId === item.id
                  return (
                    <li key={item.id} className="border-b border-white/50">
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => setOpenId(open ? null : item.id)}
                        className={`flex w-full cursor-pointer items-center gap-1 text-left sm:gap-4 ${open ? 'pt-2.5 pb-1 sm:pt-5 sm:pb-2.5' : 'py-2.5 sm:py-5'}`}
                      >
                        <span className="min-w-0 flex-1 text-xs leading-[1.47] font-semibold text-white sm:text-[22px]">
                          {index + 1}.{item.question}
                        </span>
                        <img
                          src="/faqs/chevron-down.svg"
                          alt=""
                          className={`size-[15px] shrink-0 sm:size-6 ${open ? '-rotate-90' : 'rotate-90'}`}
                        />
                      </button>
                      {open ? (
                        <p className="pb-2.5 text-[9px] leading-normal text-[#8A8A8A] sm:pb-5 sm:text-xl">{item.answer}</p>
                      ) : null}
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-2.5 sm:mt-11 sm:grid-cols-2 sm:gap-5">
        <button
          type="button"
          onClick={openAsk}
          className={`${panel} flex h-[41px] w-full cursor-pointer items-center gap-2.5 px-2.5 text-left sm:h-[85px] sm:px-5`}
        >
          <ChatIcon />
          <span className="min-w-0 flex-1 text-[10px] leading-[1.47] text-white sm:text-lg">
            Didn't find the answer? Submit your question
          </span>
          <img src="/faqs/arrow.svg" alt="" className="size-[15px] shrink-0 sm:size-6" />
        </button>
        <Link to="/contact-support" className={`${panel} flex h-[41px] items-center gap-2.5 px-2.5 sm:h-[85px] sm:px-5`}>
          <HeadsetIcon />
          <span className="min-w-0 flex-1 text-[10px] leading-[1.47] text-white sm:text-lg">
            Contact customer service directly
          </span>
          <img src="/faqs/arrow.svg" alt="" className="size-[15px] shrink-0 sm:size-6" />
        </Link>
      </div>

      {askOpen ? (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center bg-black/64 px-4"
          onClick={closeAsk}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ask-title"
            onClick={(event) => event.stopPropagation()}
            className="relative max-h-[calc(100vh-32px)] w-full max-w-[1049px] overflow-y-auto rounded-[44px] border border-white/46 bg-[linear-gradient(183deg,rgba(107,72,255,0.06)_8%,rgba(255,255,255,0.09)_96%)] px-5 py-10 shadow-[0px_4px_31px_11px_rgba(255,255,255,0.11)] backdrop-blur-[9px] sm:px-10"
          >
            <button
              type="button"
              aria-label="Close"
              onClick={closeAsk}
              className="absolute top-5 right-5 cursor-pointer sm:top-11 sm:right-10"
            >
              <img src="/faqs/close.svg" alt="" className="block size-6" />
            </button>
            <h2 id="ask-title" className="text-center text-sm leading-[1.47] font-semibold text-white sm:text-[22px]">
              Submit a question
            </h2>
            <form noValidate className="mx-auto mt-12 w-full max-w-[715px]" onSubmit={submitAsk}>
              <label className="block">
                <span className="text-sm font-medium text-white sm:text-base">Problem classification<RequiredMark /></span>
                <div className="mt-3.5">
                  <Select
                    value={categoryId}
                    placeholder="Please select"
                    invalid={askTried && !!categoryError}
                    disabled={askStatus === 'loading' || askStatus === 'submitting'}
                    onChange={setCategoryId}
                    options={categories.map((item) => ({
                      value: String(item.id),
                      label: item.label_en || item.label,
                    }))}
                  />
                </div>
                {askTried && categoryError ? <p className="mt-1.5 text-xs text-[#E89898] sm:text-sm">{categoryError}</p> : null}
              </label>
              <label className="mt-5 block">
                <span className="text-sm font-medium text-white sm:text-base">Problem description<RequiredMark /></span>
                <textarea
                  value={description}
                  maxLength={2000}
                  disabled={askStatus === 'submitting'}
                  aria-invalid={askTried && !!descriptionError}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Please describe the problem you encountered"
                  className={`mt-3.5 h-[86px] w-full resize-none rounded-lg border bg-white/32 px-2.5 py-5 text-sm font-light text-white outline-none placeholder:text-white/55 sm:text-base ${askTried && descriptionError ? 'border-[#E89898]' : 'border-transparent'}`}
                />
                {askTried && descriptionError ? <p className="mt-1.5 text-xs text-[#E89898] sm:text-sm">{descriptionError}</p> : null}
              </label>
              <label className="mt-5 block">
                <span className="text-sm font-medium text-white sm:text-base">Contact email<RequiredMark /></span>
                <input
                  type="email"
                  value={email}
                  maxLength={128}
                  disabled={askStatus === 'submitting'}
                  aria-invalid={askTried && !!emailError}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Name.shsusi.com"
                  className={`mt-3.5 h-[42px] w-full rounded-lg border bg-white/32 px-2.5 text-sm font-light text-white outline-none placeholder:text-white/55 disabled:opacity-60 sm:text-base ${askTried && emailError ? 'border-[#E89898]' : 'border-transparent'}`}
                />
                {askTried && emailError ? <p className="mt-1.5 text-xs text-[#E89898] sm:text-sm">{emailError}</p> : null}
              </label>
              <div className="mt-7 flex items-center justify-center gap-5">
                <button
                  type="button"
                  onClick={closeAsk}
                  className="h-[42px] w-[152px] cursor-pointer rounded-full border border-white text-sm font-medium text-white sm:text-base"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={askStatus === 'loading' || askStatus === 'submitting'}
                  className="h-[42px] w-[152px] cursor-pointer rounded-full bg-[#6B48FF] text-sm font-semibold text-white disabled:opacity-60 sm:text-base"
                >
                  Submit
                </button>
              </div>
              {askError ? <p className="mt-4 text-center text-xs text-white/70 sm:text-sm">{askError}</p> : null}
            </form>
          </div>
        </div>
      ) : null}
      {submitted ? <SuccessDialog onClose={() => setSubmitted(false)} /> : null}
    </main>
  )
}

export default Faqs
