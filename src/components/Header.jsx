import { useEffect, useState } from 'react'
import { ArrowRight, Close, MenuIcon } from './icons.jsx'

const NAV = [
  { href: '#packages', label: 'Packages' },
  { href: '#why', label: 'Why Kestrel' },
  { href: '#stories', label: 'Traveller stories' },
  { href: '#enquiry', label: 'Enquiry' }
]

const WHATSAPP_TEXT = encodeURIComponent(
  'Hello Kestrel, I would like help planning a trip. I was looking at your packages online.'
)

export default function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [notice, setNotice] = useState(true)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 6)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [menuOpen])

  const closeMenu = () => setMenuOpen(false)

  return (
    <>
      {notice && (
        <div className="bg-ink text-paper/85">
          <div className="wrap flex h-9 items-center justify-between gap-4">
            <p className="truncate text-[12px] tracking-[0.01em]">
              <span className="hidden sm:inline text-paper/55">Concept demo · </span>
              Enquiries are previewed, not sent.
              <span className="hidden md:inline text-paper/55"> · Built for Freelancer project #40883108</span>
            </p>
            <button
              type="button"
              onClick={() => setNotice(false)}
              aria-label="Dismiss demo notice"
              title="Dismiss"
              className="-mr-1 inline-flex h-7 w-7 shrink-0 items-center justify-center text-paper/70 transition-colors hover:text-paper"
            >
              <Close size={13} />
            </button>
          </div>
        </div>
      )}

      <header
        id="site-header"
        className={`sticky top-0 z-50 border-b border-line bg-paper transition-shadow duration-300 ${
          scrolled ? 'shadow-[0_10px_30px_-24px_rgba(20,33,43,0.45)]' : ''
        }`}
      >
        <div className="wrap flex h-[68px] items-center justify-between gap-4 md:h-[76px]">
          <a href="#top" className="inline-flex items-baseline gap-3" aria-label="Kestrel Travel Co. — back to top">
            <span className="font-serif text-[29px] leading-none tracking-[0.005em] text-ink md:text-[31px]">Kestrel</span>
            <span className="hidden translate-y-[-2px] text-[9.5px] uppercase tracking-[0.24em] text-muted sm:inline-block">
              Travel Co. · Kolkata
            </span>
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
            {NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-[13.5px] text-ink-soft transition-colors hover:text-ink hover:underline hover:decoration-clay/70 hover:underline-offset-[6px]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <a
              href="tel:+913340000000"
              className="hidden text-[13px] tabular-nums text-ink-soft transition-colors hover:text-ink xl:inline"
            >
              +91 33 4000 0000
            </a>
            <a href="#enquiry" className="btn btn-ink h-10 px-4 text-[13px] md:hidden">
              Enquire
            </a>
            <a href="#enquiry" className="btn btn-ink hidden h-10 px-5 text-[13px] md:inline-flex">
              Plan your trip
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              className="inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-line text-ink transition-colors hover:border-ink lg:hidden"
            >
              <MenuIcon size={19} />
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-[80] flex flex-col bg-paper lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="wrap flex h-[68px] shrink-0 items-center justify-between border-b border-line">
            <a href="#top" onClick={closeMenu} className="inline-flex items-baseline gap-3">
              <span className="font-serif text-[29px] leading-none text-ink">Kestrel</span>
              <span className="translate-y-[-2px] text-[9.5px] uppercase tracking-[0.24em] text-muted">Travel Co.</span>
            </a>
            <button
              type="button"
              onClick={closeMenu}
              aria-label="Close menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-line text-ink"
            >
              <Close size={17} />
            </button>
          </div>

          <nav aria-label="Mobile" className="wrap flex-1 overflow-y-auto py-4">
            {NAV.map((item, i) => (
              <a
                key={item.href}
                href={item.href}
                onClick={closeMenu}
                className="flex items-baseline justify-between border-b border-line py-5"
              >
                <span className="font-serif text-[34px] leading-none text-ink">{item.label}</span>
                <span className="text-[11px] tabular-nums uppercase tracking-[0.18em] text-muted">0{i + 1}</span>
              </a>
            ))}

            <div className="pt-8 text-[14px] leading-[1.7] text-ink-soft">
              <p className="eyebrow text-muted">Kolkata office</p>
              <p className="mt-3">
                14B Dover Lane, Kolkata 700029 <span className="text-muted">(demo)</span>
              </p>
              <p className="mt-1 flex flex-wrap gap-x-5">
                <a href="tel:+913340000000" className="tabular-nums underline decoration-line underline-offset-4">
                  +91 33 4000 0000
                </a>
                <a
                  href={`https://wa.me/919000000000?text=${WHATSAPP_TEXT}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-line underline-offset-4"
                >
                  WhatsApp <span className="text-muted">(demo number)</span>
                </a>
              </p>
              <p className="mt-1 text-muted">Mon–Sat · 10:00–19:00 IST</p>
            </div>

            <div className="pt-8">
              <a href="#enquiry" onClick={closeMenu} className="btn btn-clay w-full">
                Plan your trip <ArrowRight />
              </a>
            </div>
            <p className="pb-8 pt-5 text-[12px] text-muted">Concept demo — enquiries are previewed, not sent.</p>
          </nav>
        </div>
      )}
    </>
  )
}
