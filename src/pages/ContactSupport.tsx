import { useEffect, useRef, useState, type DragEvent, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import { getDictByCode } from '../api/faq.ts'
import { createTicket, uploadPublicFile } from '../api/ticket.ts'
import Select, { type SelectOption } from '../components/Select.tsx'
import SuccessDialog from '../components/SuccessDialog.tsx'

const dictOptions = [
  { code: 'product_type', key: 'model' },
  { code: 'country_region', key: 'country' },
  { code: 'time_zone', key: 'timeZone' },
] as const

type DictKey = (typeof dictOptions)[number]['key']

const choices = [
  { value: 1, label: 'Yes' },
  { value: 0, label: 'No' },
  { value: 2, label: 'Uncertain' },
]

const IMAGE_MAX = 2 * 1024 * 1024
const VIDEO_MAX = 500 * 1024 * 1024

const control =
  'h-[42px] w-full rounded-lg border bg-[#2A2A2A] px-3 text-sm text-white outline-none placeholder:text-[#8A8A8A]'

const fieldFocus =
  'focus:border-[#6B48FF] focus:shadow-[inset_0_0_10px_1px_rgba(107,72,255,0.45)]'

const fieldActive =
  'border-[#6B48FF] shadow-[inset_0_0_10px_1px_rgba(107,72,255,0.45)]'

type TimeSlot = { date: string; time: string }
type PickedFile = { id: string; file: File }
type UploadTask = { abort: () => void; promise: Promise<string> }

const hours = Array.from({ length: 24 }, (_, index) => String(index).padStart(2, '0'))
const minutes = Array.from({ length: 60 }, (_, index) => String(index).padStart(2, '0'))

function PickerField({
  type,
  value,
  placeholder,
  label,
  invalid,
  border,
  onChange,
}: {
  type: 'date' | 'time'
  value: string
  placeholder: string
  label: string
  invalid: boolean
  border: string
  onChange: (value: string) => void
}) {
  const openedAt = useRef(0)
  const text = value ? (type === 'date' ? value.replaceAll('-', ' / ') : value.slice(0, 5)) : placeholder

  return (
    <div className="group relative h-[42px]">
      <div
        aria-hidden
        className={`pointer-events-none flex h-full items-center rounded-lg border bg-[#2A2A2A] px-3 text-left text-sm ${value ? 'text-white' : 'text-[#8A8A8A]'} ${border} ${invalid ? '' : 'group-focus-within:border-[#6B48FF] group-focus-within:shadow-[inset_0_0_10px_1px_rgba(107,72,255,0.45)]'}`}
      >
        {text}
      </div>
      <input
        type={type}
        aria-label={label}
        aria-invalid={invalid}
        value={value}
        onPointerDown={(event) => {
          if (type !== 'time' || event.pointerType === 'touch' || event.button !== 0) return
          try {
            event.currentTarget.showPicker()
          } catch {
            // 交给浏览器自己的点击打开选择层
          }
        }}
        onFocus={() => {
          openedAt.current = performance.now()
        }}
        onChange={(event) => {
          const next = event.currentTarget.value
          onChange(next)
          if (!next || performance.now() - openedAt.current < 200) return
          if (!window.matchMedia('(pointer: fine)').matches) return
          event.currentTarget.blur()
        }}
        className="picker-input absolute inset-0 z-10 w-full cursor-pointer border-0 text-base outline-none"
      />
    </div>
  )
}

function TimeField({
  value,
  placeholder,
  label,
  invalid,
  border,
  onChange,
}: {
  value: string
  placeholder: string
  label: string
  invalid: boolean
  border: string
  onChange: (value: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [dropUp, setDropUp] = useState(false)
  const [draftHour, setDraftHour] = useState('')
  const [draftMinute, setDraftMinute] = useState('')
  const rootRef = useRef<HTMLDivElement>(null)
  const hourListRef = useRef<HTMLUListElement>(null)
  const minuteListRef = useRef<HTMLUListElement>(null)
  const text = value ? value.slice(0, 5) : placeholder

  useEffect(() => {
    if (!open) return
    const align = (list: HTMLUListElement | null) => {
      const selected = list?.querySelector('[aria-selected="true"]')
      if (!(selected instanceof HTMLElement) || !list) return
      const top = selected.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop
      list.scrollTop = top - list.clientHeight / 2 + selected.clientHeight / 2
    }
    align(hourListRef.current)
    align(minuteListRef.current)
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.stopPropagation()
      setOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    window.addEventListener('keydown', onKey, true)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      window.removeEventListener('keydown', onKey, true)
    }
  }, [open])

  const choose = (part: 'hour' | 'minute', item: string) => {
    const nextHour = part === 'hour' ? item : draftHour
    const nextMinute = part === 'minute' ? item : draftMinute
    const wasComplete = Boolean(draftHour && draftMinute)
    if (part === 'hour') setDraftHour(item)
    else setDraftMinute(item)
    if (!nextHour || !nextMinute) return
    onChange(`${nextHour}:${nextMinute}`)
    if (!wasComplete || part === 'minute') setOpen(false)
  }

  const columns = [
    { name: 'Hour', items: hours, selected: draftHour, part: 'hour' as const, listRef: hourListRef },
    { name: 'Min', items: minutes, selected: draftMinute, part: 'minute' as const, listRef: minuteListRef },
  ]

  return (
    <div ref={rootRef} className={`relative h-[42px] ${open ? 'z-30' : ''}`}>
      <button
        type="button"
        aria-label={label}
        aria-invalid={invalid}
        aria-expanded={open}
        onClick={() => {
          if (open) {
            setOpen(false)
            return
          }
          const rect = rootRef.current?.getBoundingClientRect()
          const spaceBelow = rect ? window.innerHeight - rect.bottom : 0
          setDropUp(Boolean(rect && spaceBelow < 280 && rect.top > spaceBelow))
          setDraftHour(value.length >= 2 ? value.slice(0, 2) : '')
          setDraftMinute(value.length >= 5 ? value.slice(3, 5) : '')
          setOpen(true)
        }}
        className={`flex h-full w-full cursor-pointer items-center rounded-lg border bg-[#2A2A2A] px-3 text-left text-sm outline-none ${value ? 'text-white' : 'text-[#8A8A8A]'} ${!invalid && open ? fieldActive : border}`}
      >
        {text}
      </button>
      {open ? (
        <div className={`absolute left-0 z-30 w-[128px] overflow-hidden border border-white/10 bg-[#2a2a2a] shadow-lg ${dropUp ? 'bottom-full mb-1' : 'top-full mt-1'}`}>
          <div className="grid grid-cols-2">
            {columns.map((column) => (
              <ul key={column.name} ref={column.listRef} role="listbox" aria-label={column.name} className="max-h-60 overflow-y-auto border-l border-white/10 py-1 first:border-l-0">
                {column.items.map((item) => {
                  const active = item === column.selected
                  return (
                    <li key={item}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => choose(column.part, item)}
                        className={`w-full cursor-pointer py-1.5 text-center text-sm hover:bg-white/10 ${active ? 'text-[#6B48FF]' : 'text-white'}`}
                      >
                        {item}
                      </button>
                    </li>
                  )
                })}
              </ul>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}

function UploadIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-6">
      <g clipPath="url(#upload-icon)">
        <path d="M5.73169 18.9811C4.30948 18.9811 2.94073 18.439 1.90414 17.4653C0.867559 16.4915 0.241083 15.1593 0.152275 13.7398C0.0634665 12.3204 0.519003 10.9205 1.42613 9.82512C2.33326 8.72975 3.62377 8.02131 5.0349 7.84405V7.74772C5.03508 6.11126 5.63685 4.53198 6.72571 3.31035C7.81457 2.08872 9.31453 1.31001 10.9402 1.12237C12.5659 0.934741 14.2038 1.35128 15.5423 2.29274C16.8808 3.2342 17.8265 4.63488 18.1995 6.22826C19.813 6.43157 21.2883 7.24214 22.3252 8.49496C23.362 9.74777 23.8825 11.3486 23.7805 12.9717C23.6786 14.5947 22.9619 16.1179 21.7764 17.2311C20.591 18.3443 19.0258 18.9639 17.3996 18.9637C17.2168 18.9604 17.0426 18.8854 16.9145 18.7549C16.7864 18.6245 16.7146 18.449 16.7146 18.2661C16.7146 18.0833 16.7864 17.9077 16.9145 17.7773C17.0426 17.6468 17.2168 17.5718 17.3996 17.5685C18.7087 17.5685 19.9656 17.0548 20.9 16.1378C21.8343 15.2209 22.3716 13.9738 22.3961 12.6649C22.4207 11.356 21.9306 10.0897 21.0313 9.13832C20.132 8.18693 18.8953 7.62642 17.5871 7.57733L17.0063 7.55577L16.9219 6.98061C16.7279 5.66261 16.0423 4.46685 15.003 3.63351C13.9636 2.80016 12.6474 2.39095 11.3187 2.48808C9.9901 2.58521 8.7474 3.18148 7.84027 4.15713C6.93315 5.13277 6.42879 6.41552 6.42849 7.74772C6.42857 7.96992 6.44243 8.19191 6.46997 8.41241L6.56958 9.20436L5.74716 9.19662H5.73099C3.41794 9.19662 1.53568 11.0784 1.53568 13.3919C1.53568 15.7055 3.41747 17.5872 5.73099 17.5872C5.91379 17.5906 6.08798 17.6656 6.21607 17.796C6.34417 17.9265 6.41594 18.102 6.41594 18.2849C6.41594 18.4677 6.34417 18.6432 6.21607 18.7737C6.08798 18.9042 5.91379 18.9791 5.73099 18.9825L5.73169 18.9811Z" fill="#656565" />
        <path d="M11.4495 11.804H12.4807C12.637 11.804 12.7151 11.8821 12.7151 12.0383V22.8072C12.7151 22.9634 12.637 23.0415 12.4807 23.0415H11.4495C11.2932 23.0415 11.2151 22.9634 11.2151 22.8072V12.0383C11.2151 11.8821 11.2932 11.804 11.4495 11.804Z" fill="#656565" />
        <path d="M11.0929 11.6353L11.8221 10.9061C11.9326 10.7956 12.043 10.7956 12.1535 10.9061L15.9595 14.7121C16.07 14.8225 16.07 14.933 15.9595 15.0435L15.2303 15.7727C15.1198 15.8832 15.0093 15.8832 14.8988 15.7727L11.0929 11.9668C10.9824 11.8563 10.9824 11.7458 11.0929 11.6353Z" fill="#656565" />
        <path d="M7.94077 14.8051L11.84 10.9059C11.9505 10.7954 12.061 10.7954 12.1715 10.9059L12.9007 11.6351C13.0112 11.7456 13.0112 11.856 12.9007 11.9665L9.00143 15.8658C8.89095 15.9763 8.78046 15.9763 8.66998 15.8658L7.94077 15.1366C7.83029 15.0261 7.83029 14.9156 7.94077 14.8051Z" fill="#656565" />
      </g>
      <defs>
        <clipPath id="upload-icon">
          <rect width="24" height="24" fill="white" />
        </clipPath>
      </defs>
    </svg>
  )
}

function MailIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-4 shrink-0 text-white/80">
      <rect x="1.5" y="3.2" width="13" height="9.6" rx="1.5" stroke="currentColor" strokeWidth="1.2" />
      <path d="M2 4.4 8 8.6 14 4.4" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  )
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-4 shrink-0 text-white/80">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.2" />
      <path d="M8 4.8V8.2L10.4 9.6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 12 12" fill="none" aria-hidden="true" className="size-3">
      <path d="M2.4 6.2 4.7 8.5 9.6 3.6" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function FieldError({ message }: { message: string }) {
  if (!message) return null
  return <p className="mt-1.5 text-sm text-[#E89898]">{message}</p>
}

function RequiredMark() {
  return <span className="text-[#6B48FF]"> *</span>
}

function Choices({ value, onChange }: { value: number | null; onChange: (value: number) => void }) {
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {choices.map((item) => {
        const active = value === item.value
        return (
          <button
            key={item.value}
            type="button"
            onClick={() => onChange(item.value)}
            className={`h-9 cursor-pointer rounded-full px-4 text-sm text-white ${active ? 'bg-[#6B48FF]' : 'border border-white/25 bg-[#2A2A2A]'}`}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}

function ContactSupport() {
  const fileRef = useRef<HTMLInputElement>(null)
  const fileSeq = useRef(0)
  const uploads = useRef(new Map<string, UploadTask>())
  const [model, setModel] = useState('')
  const [dictLists, setDictLists] = useState<Record<DictKey, SelectOption[]>>({ model: [], country: [], timeZone: [] })
  const [dictError, setDictError] = useState('')
  const [machineUid, setMachineUid] = useState('')
  const [sim, setSim] = useState<number | null>(null)
  const [ntrip, setNtrip] = useState<number | null>(null)
  const [country, setCountry] = useState('')
  const [timeZone, setTimeZone] = useState('')
  const [slots, setSlots] = useState<TimeSlot[]>([
    { date: '', time: '' },
    { date: '', time: '' },
    { date: '', time: '' },
  ])
  const [email, setEmail] = useState('')
  const [description, setDescription] = useState('')
  const [files, setFiles] = useState<PickedFile[]>([])
  const [fileHint, setFileHint] = useState('')
  const [dragging, setDragging] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [tried, setTried] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [done, setDone] = useState(false)
  const [successOpen, setSuccessOpen] = useState(false)

  useEffect(() => {
    const tasks = dictOptions.map((item) => {
      const task = getDictByCode(item.code)
      task.promise
        .then((items) => {
          setDictLists((current) => ({
            ...current,
            [item.key]: items.map((entry) => ({
              value: String(entry.id),
              label: entry.label_en || entry.label,
            })),
          }))
        })
        .catch((err: unknown) => {
          if (err instanceof DOMException && err.name === 'AbortError') return
          setDictError("Couldn't load options.")
        })
      return task
    })
    return () => tasks.forEach((task) => task.abort())
  }, [])

  useEffect(() => {
    const pending = uploads.current
    return () => {
      for (const task of pending.values()) task.abort()
      pending.clear()
    }
  }, [])

  const uid = machineUid.trim()
  const mail = email.trim()
  const content = description.trim()
  const filledSlots = slots.filter((slot) => slot.date.trim() && slot.time.trim())
  const partialSlot = slots.some((slot) => Boolean(slot.date.trim()) !== Boolean(slot.time.trim()))
  const modelError = model ? '' : 'Please select the device model'
  const uidError = uid ? '' : 'Please enter the machine UID'
  const simError = sim === null ? 'Please select an option' : ''
  const ntripError = ntrip === null ? 'Please select an option' : ''
  const countryError = country ? '' : 'Please select a country or region'
  const timeZoneError = timeZone ? '' : 'Please select a time zone'
  const slotError = partialSlot
    ? 'Please complete both date and time for each option'
    : filledSlots.length >= 2
      ? ''
      : 'Please provide 2-3 local time options'
  const emailError = !mail
    ? 'Please enter a contact email'
    : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)
      ? ''
      : 'Please enter a valid email'
  const descriptionError = content.length >= 10 ? '' : 'Please enter at least 10 characters'
  const uploadError = files.length ? '' : 'Please upload an image or video'
  const agreeError = agreed ? '' : 'Please read and agree before submitting'

  const setSlot = (index: number, key: keyof TimeSlot, value: string) => {
    setSlots((current) => current.map((slot, i) => (i === index ? { ...slot, [key]: value } : slot)))
  }

  const slotInvalid = (slot: TimeSlot) => {
    if (!tried || !slotError) return false
    const hasDate = Boolean(slot.date.trim())
    const hasTime = Boolean(slot.time.trim())
    if (hasDate !== hasTime) return true
    return !hasDate && filledSlots.length < 2
  }

  const startUpload = (id: string, file: File) => {
    const current = uploads.current.get(id)
    if (current) return current.promise
    const task = uploadPublicFile(file)
    const record: UploadTask = { abort: task.abort, promise: task.promise }
    uploads.current.set(id, record)
    void task.promise.catch(() => {
      if (uploads.current.get(id) === record) uploads.current.delete(id)
    })
    return task.promise
  }

  const addFiles = (list: FileList | File[]) => {
    const next = [...files]
    const added: PickedFile[] = []
    let hint = ''
    for (const file of Array.from(list)) {
      const isVideo = file.type.startsWith('video/')
      const isImage = file.type.startsWith('image/')
      if (!isVideo && !isImage) {
        hint ||= 'Only images and videos can be uploaded'
        continue
      }
      if (isImage && file.size > IMAGE_MAX) {
        hint ||= 'Images should not exceed 2MB'
        continue
      }
      if (isVideo && file.size > VIDEO_MAX) {
        hint ||= 'Videos should not exceed 500MB'
        continue
      }
      const duplicate = next.some(
        (item) => item.file.name === file.name && item.file.size === file.size && item.file.lastModified === file.lastModified,
      )
      if (duplicate) continue
      if (next.length >= 5) {
        hint ||= 'A maximum of five files can be uploaded'
        break
      }
      const videos = next.filter((item) => item.file.type.startsWith('video/')).length
      if (isVideo && videos >= 3) {
        hint ||= 'A maximum of three videos can be uploaded'
        continue
      }
      const picked = { id: `${++fileSeq.current}`, file }
      next.push(picked)
      added.push(picked)
    }
    setFiles(next)
    setFileHint(hint)
    for (const item of added) startUpload(item.id, item.file)
  }

  const removeFile = (id: string) => {
    if (submitting) return
    const task = uploads.current.get(id)
    uploads.current.delete(id)
    task?.abort()
    setFiles((current) => current.filter((item) => item.id !== id))
    setFileHint('')
  }

  const onDrop = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault()
    setDragging(false)
    addFiles(event.dataTransfer.files)
  }

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    setTried(true)
    if (submitting || done) return
    if (modelError || uidError || sim === null || ntrip === null || countryError || timeZoneError || slotError || emailError || descriptionError || uploadError || agreeError) return
    const simUsed = sim
    const ntripWork = ntrip
    const timeOptions = filledSlots.map((slot) => ({ date: slot.date, time: slot.time.slice(0, 5) }))
    const selectedFiles = files
    setSubmitError('')
    setSubmitting(true)
    void (async () => {
      try {
        const objectKeys = await Promise.all(selectedFiles.map((item) => startUpload(item.id, item.file)))
        await createTicket({
          product_type: Number(model),
          product_id: uid,
          sim_used: simUsed,
          ntrip_account_work: ntripWork,
          country_region: Number(country),
          email: mail,
          problem_desc: content,
          time_options: timeOptions,
          object_keys: objectKeys,
          time_zone: Number(timeZone),
        }).promise
        setDone(true)
        setSuccessOpen(true)
      } catch (err: unknown) {
        setSubmitError(err instanceof Error && err.message ? err.message : "Couldn't submit. Please try again.")
      } finally {
        setSubmitting(false)
      }
    })()
  }

  const closeSuccess = () => {
    setSim(null)
    setNtrip(null)
    setSlots([
      { date: '', time: '' },
      { date: '', time: '' },
      { date: '', time: '' },
    ])
    setDescription('')
    for (const task of uploads.current.values()) task.abort()
    uploads.current.clear()
    setFiles([])
    setFileHint('')
    setAgreed(false)
    setTried(false)
    setSubmitError('')
    setDone(false)
    if (fileRef.current) fileRef.current.value = ''
    setSuccessOpen(false)
  }

  const dropStroke = dragging ? '#6B48FF' : tried && uploadError ? '#E89898' : 'rgba(255, 255, 255, 0.37)'

  return (
    <main className="container pt-5 pb-16 sm:pt-10">
      <h1 className="sr-only">Contact Support</h1>
      <form
        noValidate
        onSubmit={submit}
        className="rounded-2xl border border-white/10 bg-[#161616] px-5 py-6 sm:px-8 sm:py-7"
      >
        <div>
          <p className="text-sm font-medium text-white sm:text-base">Equipment Model<RequiredMark /></p>
          <div className="mt-2">
            <Select
              variant="solid"
              value={model}
              placeholder="Please select the device model"
              invalid={tried && !!modelError}
              disabled={dictLists.model.length === 0 && !dictError}
              onChange={setModel}
              options={dictLists.model}
            />
          </div>
          <FieldError message={dictLists.model.length === 0 && dictError ? dictError : tried ? modelError : ''} />
        </div>

        <label className="mt-5 block">
          <span className="text-sm font-medium text-white sm:text-base">Machine UID<RequiredMark /></span>
          <input
            value={machineUid}
            maxLength={64}
            aria-invalid={tried && !!uidError}
            onChange={(event) => setMachineUid(event.target.value)}
            placeholder="G1-2026-000123"
            className={`${control} mt-2 ${tried && uidError ? 'border-[#E89898]' : `border-transparent ${fieldFocus}`}`}
          />
        </label>
        <p className="mt-2 text-xs sm:text-sm leading-5 text-[#8A8A8A]">
          You can view it in the "Device Information" section of the PANDAG app, or check the label on the machine
        </p>
        <FieldError message={tried ? uidError : ''} />

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-x-10">
          <div>
            <p className="text-sm font-medium text-white sm:text-base">Is a SIM card installed<RequiredMark /></p>
            <Choices value={sim} onChange={setSim} />
            <FieldError message={tried ? simError : ''} />
          </div>
          <div>
            <p className="text-sm font-medium text-white sm:text-base">Is the NTRIP account available<RequiredMark /></p>
            <Choices value={ntrip} onChange={setNtrip} />
            <FieldError message={tried ? ntripError : ''} />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-x-10">
          <div>
            <p className="text-sm font-medium text-white sm:text-base">Country/Region<RequiredMark /></p>
            <div className="mt-2">
              <Select
                variant="solid"
                value={country}
                placeholder="Your country and region"
                filterable
                invalid={tried && !!countryError}
                disabled={dictLists.country.length === 0 && !dictError}
                onChange={setCountry}
                options={dictLists.country}
              />
            </div>
            <FieldError message={dictLists.country.length === 0 && dictError ? dictError : tried ? countryError : ''} />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-x-10">
          <div>
            <p className="text-sm font-medium text-white sm:text-base">Expected investigation time<RequiredMark /></p>
            <div className="mt-2">
              <Select
                variant="solid"
                value={timeZone}
                placeholder="Please select a time zone"
                filterable
                invalid={tried && !!timeZoneError}
                disabled={dictLists.timeZone.length === 0 && !dictError}
                onChange={setTimeZone}
                options={dictLists.timeZone}
              />
            </div>
            <FieldError message={dictLists.timeZone.length === 0 && dictError ? dictError : tried ? timeZoneError : ''} />
          </div>
        </div>

        <div className="mt-5">
          <p className="text-sm font-medium text-white sm:text-base">Please provide 2-3 local time options<RequiredMark /></p>
          <div className="mt-3 space-y-3">
            {slots.map((slot, index) => {
              const invalid = slotInvalid(slot)
              const border = invalid ? 'border-[#E89898]' : 'border-transparent'
              return (
                <div key={index}>
                  <span className="text-xs text-[#9A9A9A] sm:text-sm">Option{index + 1}</span>
                  <div className="mt-1.5 grid grid-cols-2 gap-2 sm:gap-x-10">
                    <PickerField
                      type="date"
                      value={slot.date}
                      placeholder="Year / Month / Day"
                      label={`Option${index + 1} date`}
                      invalid={invalid}
                      border={border}
                      onChange={(value) => setSlot(index, 'date', value)}
                    />
                    <TimeField
                      value={slot.time}
                      placeholder="--:--"
                      label={`Option${index + 1} time`}
                      invalid={invalid}
                      border={border}
                      onChange={(value) => setSlot(index, 'time', value)}
                    />
                  </div>
                </div>
              )
            })}
          </div>
          <FieldError message={tried ? slotError : ''} />
        </div>

        <label className="mt-5 block">
          <span className="text-sm font-medium text-white sm:text-base">Contact Email<RequiredMark /></span>
          <input
            type="email"
            value={email}
            maxLength={128}
            autoComplete="email"
            aria-invalid={tried && !!emailError}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Please fill in"
            className={`${control} mt-2 ${tried && emailError ? 'border-[#E89898]' : `border-transparent ${fieldFocus}`}`}
          />
          <FieldError message={tried ? emailError : ''} />
        </label>

        <div className="mt-5">
          <p className="text-sm font-medium text-white sm:text-base">Problem Description<RequiredMark /></p>
          <div className="relative mt-2">
            <textarea
              value={description}
              maxLength={2000}
              aria-invalid={tried && !!descriptionError}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Please fill in"
              className={`h-24 w-full resize-none rounded-lg border bg-[#2A2A2A] px-3 pt-3 pb-7 text-sm text-white outline-none placeholder:text-[#8A8A8A] ${tried && descriptionError ? 'border-[#E89898]' : `border-transparent ${fieldFocus}`}`}
            />
            <span className="pointer-events-none absolute right-3 bottom-2 text-xs sm:text-sm text-[#8A8A8A]">At least 10 characters</span>
          </div>
          <FieldError message={tried ? descriptionError : ''} />
        </div>

        <div className="mt-5">
          <p className="text-sm font-medium text-white sm:text-base">Image / Video<RequiredMark /></p>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            onDragOver={(event) => {
              event.preventDefault()
              setDragging(true)
            }}
            onDragLeave={(event) => {
              if (event.currentTarget.contains(event.relatedTarget as Node)) return
              setDragging(false)
            }}
            onDrop={onDrop}
            className="relative mt-2 flex min-h-[148px] w-full cursor-pointer flex-col items-center justify-center rounded-lg bg-[#1B1B1C] px-4 py-8"
          >
            <svg className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
              <rect
                x="0.5"
                y="0.5"
                width="calc(100% - 1px)"
                height="calc(100% - 1px)"
                rx="8"
                fill="none"
                stroke={dropStroke}
                strokeWidth="1"
                strokeDasharray="8 8"
              />
            </svg>
            <UploadIcon />
            <span className="mt-3 text-sm text-white">Click to select, or drag and drop the file here</span>
            <span className="mt-2 text-center text-xs sm:text-sm leading-5 text-[#8A8A8A]">
              Videos should not exceed 500MB, and images should not exceed 2MB. A maximum of five files can be uploaded, with a maximum of three videos
            </span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*,video/*"
            multiple
            className="hidden"
            onChange={(event) => {
              if (event.target.files) addFiles(event.target.files)
              event.target.value = ''
            }}
          />
          {files.length ? (
            <ul className="mt-3 space-y-1">
              {files.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 text-sm text-white/80">
                  <span className="min-w-0 truncate">{item.file.name}</span>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => removeFile(item.id)}
                    className="shrink-0 cursor-pointer text-white/50 disabled:cursor-default"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <FieldError message={fileHint || (tried ? uploadError : '')} />
        </div>

        <label className="mt-5 flex cursor-pointer items-start gap-2.5">
          <input
            type="checkbox"
            checked={agreed}
            aria-invalid={tried && !!agreeError}
            onChange={(event) => setAgreed(event.target.checked)}
            className="peer sr-only"
          />
          <span
            className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded-[3px] border peer-focus-visible:ring-1 peer-focus-visible:ring-white/60 ${agreed ? 'border-[#6B48FF] bg-[#6B48FF]' : tried && agreeError ? 'border-[#E89898]' : 'border-white/50'}`}
          >
            {agreed ? <CheckIcon /> : null}
          </span>
          <span className="text-xs sm:text-sm leading-5 text-[#9A9A9A]">
            I have read the{' '}
            <a
              href="https://www.pandag.com/privacy"
              target="_blank"
              rel="noreferrer"
              className="text-[#6B48FF] hover:underline"
              onClick={(event) => event.stopPropagation()}
            >
              privacy policy
            </a>{' '}
            and agree to
            transmit the above information to within China (PANDAG and Feishu service providers) for after-sales investigation and
            follow-up. The information will be deleted 12 months after the case is closed.
          </span>
        </label>
        <FieldError message={tried ? agreeError : ''} />

        <div className="mt-6 flex items-center justify-end gap-3">
          {submitError ? <p className="mr-auto text-sm text-[#E89898]">{submitError}</p> : null}
          <Link
            to="/"
            className="inline-flex h-10 items-center rounded-full border border-white px-5 text-sm font-medium text-white"
          >
            Back to Home
          </Link>
          <button
            type="submit"
            disabled={submitting || done}
            className="h-10 cursor-pointer rounded-full bg-[#6B48FF] px-6 text-sm font-semibold text-white disabled:cursor-default disabled:opacity-60"
          >
            {submitting ? 'Submitting' : 'Submit'}
          </button>
        </div>
      </form>

      <section className="mt-8 sm:pl-8">
        <h2 className="text-sm font-medium text-white sm:text-base">Other contact channels</h2>
        <a href="mailto:info@pandag.com" className="mt-4 flex items-center gap-2 text-sm text-white/80">
          <MailIcon />
          info@pandag.com
        </a>
        <p className="mt-2 flex items-center gap-2 text-sm text-white/80">
          <ClockIcon />
          Monday to Friday 09:00–18:00
        </p>
      </section>
      {successOpen ? <SuccessDialog onClose={closeSuccess} /> : null}
    </main>
  )
}

export default ContactSupport
