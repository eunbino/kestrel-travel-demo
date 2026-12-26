import { WhatsApp } from './icons.jsx'

const WHATSAPP_TEXT = encodeURIComponent(
  'Hello Kestrel, I would like help planning a trip. I was looking at your packages online.'
)

export default function FloatingActions({ onQuickEnquiry }) {
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2.5 md:bottom-6 md:right-6">
      <button
        type="button"
        onClick={onQuickEnquiry}
        className="pointer-events-auto hidden h-11 items-center gap-2 rounded-full border border-ink/15 bg-paper px-4 text-[13px] font-medium text-ink shadow-[0_12px_30px_-14px_rgba(20,33,43,0.4)] transition-colors hover:border-ink hover:bg-ink hover:text-paper sm:inline-flex"
      >
        Quick enquiry
      </button>

      <a
        href={`https://wa.me/919000000000?text=${WHATSAPP_TEXT}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp us on a demo number"
        title="Demo number — not monitored"
        className="pointer-events-auto inline-flex h-12 items-center gap-2.5 rounded-full bg-ink px-4 text-paper shadow-[0_14px_34px_-12px_rgba(20,33,43,0.6)] transition-colors hover:bg-clay md:gap-3 md:pr-5"
      >
        <WhatsApp size={19} />
        <span className="text-[13px] font-medium leading-none">
          WhatsApp <span className="font-normal text-paper/55">· demo</span>
        </span>
      </a>
    </div>
  )
}
