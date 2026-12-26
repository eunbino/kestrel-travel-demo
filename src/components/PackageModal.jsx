import { useEffect, useRef } from 'react'
import { ArrowRight, Close } from './icons.jsx'
import { formatINR } from '../data/packages.js'

export default function PackageModal({ pkg, onClose, onRequest }) {
  const panelRef = useRef(null)
  const closeRef = useRef(null)

  useEffect(() => {
    if (!pkg) return undefined
    const prevFocus = document.activeElement
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 40)

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        return
      }
      if (e.key !== 'Tab' || !panelRef.current) return
      const nodes = panelRef.current.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
      if (!nodes.length) return
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus()
    }
  }, [pkg, onClose])

  if (!pkg) return null
  const base = import.meta.env.BASE_URL

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6">
      <div className="fade-in absolute inset-0 bg-ink/60" onMouseDown={onClose} aria-hidden="true" />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="package-modal-title"
        className="modal-in relative flex max-h-[100dvh] w-full flex-col overflow-y-auto bg-paper sm:max-h-[92vh] sm:max-w-[980px]"
      >
        <div className="sticky top-0 z-20 h-0">
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close package details"
            className="absolute right-3 top-3 inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-paper/95 text-ink transition-colors hover:bg-ink hover:text-paper"
          >
            <Close size={17} />
          </button>
        </div>

        <div className="shrink-0">
          <div className="aspect-[16/9] w-full overflow-hidden bg-sand sm:aspect-[16/6.4]">
            <img
              src={`${base}${pkg.image}`}
              width="960"
              height="720"
              alt={pkg.imageAlt}
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="px-5 pb-10 pt-6 sm:px-8 md:px-10 md:pt-8">
          <p className="eyebrow text-clay">
            {pkg.region} · {pkg.scope === 'domestic' ? 'Domestic' : 'International'} · {pkg.days} days / {pkg.nights}{' '}
            nights
          </p>

          <div className="mt-2 flex flex-wrap items-start justify-between gap-x-8 gap-y-3">
            <h2
              id="package-modal-title"
              className="max-w-[22ch] font-serif text-[34px] leading-[1.02] text-balance text-ink md:text-[42px]"
            >
              {pkg.title}
            </h2>
            <div className="pt-1 text-[13px] leading-[1.6] text-muted sm:text-right">
              <span className="tabular-nums text-ink-soft">{pkg.rating.toFixed(1)}</span> · {pkg.reviews} reviews
              <br />
              {pkg.departure}
            </div>
          </div>

          <div className="mt-8 grid gap-10 md:grid-cols-[1fr_292px] md:gap-12">
            <div className="order-2 md:order-1">
              <p className="max-w-[62ch] text-[15.5px] leading-[1.7] text-ink-soft">{pkg.overview}</p>

              <section className="mt-8">
                <h3 className="eyebrow text-muted">Highlights</h3>
                <ul className="mt-4 space-y-2.5">
                  {pkg.highlights.map((h) => (
                    <li key={h} className="flex gap-3 text-[14.5px] leading-[1.6] text-ink">
                      <span aria-hidden="true" className="mt-[10px] h-[3px] w-[3px] shrink-0 rounded-full bg-clay" />
                      {h}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="mt-9">
                <div className="flex items-baseline justify-between border-b border-line pb-3">
                  <h3 className="eyebrow text-muted">Day by day</h3>
                  <span className="text-[12px] text-muted">
                    {pkg.days} days · {pkg.nights} nights
                  </span>
                </div>
                <ol>
                  {pkg.itinerary.map((item) => (
                    <li
                      key={item.day}
                      className="grid grid-cols-[48px_1fr] gap-4 border-b border-line py-4 sm:grid-cols-[64px_1fr] sm:gap-5"
                    >
                      <div>
                        <span className="block text-[10px] uppercase tracking-[0.16em] text-muted">Day</span>
                        <span className="font-serif text-[26px] leading-none tabular-nums text-clay">
                          {item.day.replace(/\D/g, '').padStart(2, '0')}
                        </span>
                      </div>
                      <div>
                        <h4 className="text-[15px] font-medium text-ink">{item.title}</h4>
                        <p className="mt-1 text-[14px] leading-[1.65] text-ink-soft">{item.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>

              <section className="mt-9 grid gap-8 sm:grid-cols-2">
                <div>
                  <h3 className="eyebrow text-muted">Included</h3>
                  <ul className="mt-4 space-y-2">
                    {pkg.included.map((x) => (
                      <li key={x} className="flex gap-2.5 text-[14px] leading-[1.55] text-ink">
                        <span aria-hidden="true" className="text-clay">
                          +
                        </span>
                        {x}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="eyebrow text-muted">Not included</h3>
                  <ul className="mt-4 space-y-2">
                    {pkg.excluded.map((x) => (
                      <li key={x} className="flex gap-2.5 text-[14px] leading-[1.55] text-ink-soft">
                        <span aria-hidden="true" className="text-muted">
                          –
                        </span>
                        {x}
                      </li>
                    ))}
                  </ul>
                </div>
              </section>

              <div className="mt-9 border border-line bg-paper-2/60 px-5 py-4">
                <p className="eyebrow text-muted">Good to know</p>
                <p className="mt-2 text-[14px] leading-[1.65] text-ink-soft">{pkg.goodToKnow}</p>
              </div>
            </div>

            <aside className="order-1 md:sticky md:top-4 md:order-2 md:self-start">
              <div className="border border-line bg-[#fcfbf8] p-5 md:p-6">
                <p className="text-[10.5px] uppercase tracking-[0.16em] text-muted">From, per person</p>
                <p className="mt-2 text-[30px] font-medium leading-none tabular-nums tracking-[-0.01em] text-ink">
                  {formatINR(pkg.price)}
                </p>
                <p className="mt-2 text-[12.5px] text-muted">Twin sharing · taxes included</p>

                <dl className="mt-5 space-y-3 border-t border-line pt-4 text-[13.5px]">
                  <div className="flex justify-between gap-4">
                    <dt className="shrink-0 text-muted">Best time</dt>
                    <dd className="text-right text-ink">{pkg.bestTime}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="shrink-0 text-muted">Departs</dt>
                    <dd className="text-right text-ink">{pkg.departure}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="shrink-0 text-muted">Group</dt>
                    <dd className="text-right text-ink">{pkg.groupSize}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="shrink-0 text-muted">Stay</dt>
                    <dd className="text-right text-ink">{pkg.stay}</dd>
                  </div>
                </dl>

                <button type="button" onClick={() => onRequest(pkg)} className="btn btn-clay mt-6 hidden w-full md:inline-flex">
                  Request this package <ArrowRight />
                </button>
                <p className="mt-3 hidden text-center text-[12px] leading-[1.5] text-muted md:block">
                  No payment now. We reply with availability and a full price within one working day.
                </p>
              </div>
            </aside>
          </div>
        </div>

        <div className="sticky bottom-0 z-10 mt-auto flex items-center justify-between gap-4 border-t border-line bg-paper px-5 py-3 md:hidden">
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-muted">From</p>
            <p className="text-[18px] font-medium leading-none tabular-nums text-ink">
              {formatINR(pkg.price)} <span className="text-[11px] font-normal text-muted">/ person</span>
            </p>
          </div>
          <button type="button" onClick={() => onRequest(pkg)} className="btn btn-clay h-11 px-5 text-[13px]">
            Request this package
          </button>
        </div>
      </div>
    </div>
  )
}
