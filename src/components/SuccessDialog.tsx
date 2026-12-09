import { useEffect } from 'react'

function SuccessIcon() {
  return (
    <svg viewBox="0 0 184 184" fill="none" aria-hidden="true" className="size-[140px] sm:size-[184px]">
      <g filter="url(#success-glow)">
        <g clipPath="url(#success-glow-clip)">
          <g transform="matrix(0 0.083 -0.083 0 92 92)">
            <rect width="1012.05" height="1012.05" fill="url(#success-glow-gradient)" opacity="0.38" shapeRendering="crispEdges" />
            <rect width="1012.05" height="1012.05" transform="scale(1 -1)" fill="url(#success-glow-gradient)" opacity="0.38" shapeRendering="crispEdges" />
            <rect width="1012.05" height="1012.05" transform="scale(-1 1)" fill="url(#success-glow-gradient)" opacity="0.38" shapeRendering="crispEdges" />
            <rect width="1012.05" height="1012.05" transform="scale(-1)" fill="url(#success-glow-gradient)" opacity="0.38" shapeRendering="crispEdges" />
          </g>
        </g>
      </g>
      <circle cx="92" cy="92" r="58" fill="#6B48FF" />
      <path d="M81.5 115.534L61 95.0344L67.5344 88.5L81.5 102.466L115.966 68L122.5 74.5344L81.5 115.534Z" fill="white" />
      <defs>
        <filter id="success-glow" x="0" y="0" width="184" height="184" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
          <feGaussianBlur stdDeviation="4.5" result="effect1_foregroundBlur" />
        </filter>
        <clipPath id="success-glow-clip">
          <circle cx="92" cy="92" r="83" />
        </clipPath>
        <linearGradient id="success-glow-gradient" x1="0" y1="0" x2="500" y2="500" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6B48FF" />
          <stop offset="1" stopColor="#402B99" stopOpacity="0.6" />
        </linearGradient>
      </defs>
    </svg>
  )
}

function SuccessDialog({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/64 px-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="submission-success-title"
        onClick={(event) => event.stopPropagation()}
        className="relative flex h-[420px] max-h-[calc(100vh-32px)] w-full max-w-[1049px] flex-col items-center justify-center rounded-[44px] border border-white/46 bg-[linear-gradient(183deg,rgba(107,72,255,0.06)_8%,rgba(255,255,255,0.09)_96%)] shadow-[0px_4px_31px_11px_rgba(255,255,255,0.11)] backdrop-blur-[9px] sm:h-[min(680px,calc(100vh-32px))]"
      >
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute top-5 right-5 cursor-pointer sm:top-11 sm:right-10"
        >
          <img src="/faqs/close.svg" alt="" className="block size-6" />
        </button>
        <SuccessIcon />
        <p id="submission-success-title" className="mt-2 text-base font-medium text-white">
          Submission Successful
        </p>
      </div>
    </div>
  )
}

export default SuccessDialog
