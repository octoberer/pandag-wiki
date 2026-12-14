import { useEffect, useRef, useState } from 'react'

export type SelectOption = {
  value: string
  label: string
}

function Select({
  value,
  options,
  disabled = false,
  placeholder = '',
  invalid = false,
  filterable = false,
  variant = 'glass',
  onChange,
}: {
  value: string
  options: SelectOption[]
  disabled?: boolean
  placeholder?: string
  invalid?: boolean
  filterable?: boolean
  variant?: 'glass' | 'solid'
  onChange: (value: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [keyword, setKeyword] = useState('')
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const selected = options.find((item) => item.value === value)
  const query = keyword.trim().toLowerCase()
  const visible = filterable && query ? options.filter((item) => item.label.toLowerCase().includes(query)) : options

  const close = () => {
    setOpen(false)
    setKeyword('')
  }

  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close()
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.stopPropagation()
      close()
    }
    document.addEventListener('mousedown', onPointer)
    window.addEventListener('keydown', onKey, true)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      window.removeEventListener('keydown', onKey, true)
    }
  }, [open])

  const solid = variant === 'solid'

  return (
    <div ref={rootRef} className={`relative ${open ? 'z-30' : ''}`}>
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-invalid={invalid}
        onClick={() => {
          setKeyword('')
          setOpen((current) => !current)
        }}
        className={`flex h-[42px] w-full cursor-pointer items-center gap-2 rounded-lg border px-2.5 text-left text-white outline-none disabled:cursor-default disabled:opacity-60 ${solid ? 'bg-[#2A2A2A] text-sm' : 'bg-white/32 text-sm font-light sm:text-base'} ${invalid ? 'border-[#E89898]' : solid && open ? 'border-[#6B48FF] shadow-[inset_0_0_10px_1px_rgba(107,72,255,0.45)]' : 'border-transparent'}`}
      >
        <span className={`min-w-0 flex-1 truncate ${!selected ? (solid ? 'text-[#8A8A8A]' : 'text-white/55') : ''}`}>
          {selected?.label || placeholder}
        </span>
        <img src="/faqs/chevron-down.svg" alt="" className={`shrink-0 rotate-90 ${solid ? 'size-5 opacity-80' : 'size-6'}`} />
      </button>
      {open ? (
        <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-lg border border-white/10 bg-[#2a2a2a] shadow-lg">
          {filterable ? (
            <div className="border-b border-white/10 p-2">
              <input
                ref={inputRef}
                value={keyword}
                autoComplete="off"
                aria-label="Search"
                placeholder="Search"
                onChange={(event) => setKeyword(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') event.preventDefault()
                }}
                className="h-8 w-full rounded-md bg-black/40 px-2.5 text-sm text-white outline-none placeholder:text-[#8A8A8A]"
              />
            </div>
          ) : null}
          <ul role="listbox" className="max-h-80 overflow-y-auto py-1">
            {visible.map((item) => {
              const active = item.value === value
              return (
                <li key={item.value}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      onChange(item.value)
                      close()
                    }}
                    className={`w-full cursor-pointer px-4 py-2 text-left hover:bg-white/10 ${solid ? 'text-sm' : 'text-sm sm:text-base'} ${active ? 'text-[#6B48FF]' : 'text-white'}`}
                  >
                    {item.label}
                  </button>
                </li>
              )
            })}
            {filterable && visible.length === 0 ? (
              <li className={`px-4 py-2 text-[#8A8A8A] ${solid ? 'text-sm' : 'text-sm sm:text-base'}`}>No results</li>
            ) : null}
          </ul>
        </div>
      ) : null}
    </div>
  )
}

export default Select
