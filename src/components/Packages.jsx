import { useMemo } from 'react'
import { categories } from '../data/packages.js'
import PackageCard from './PackageCard.jsx'

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]

function monthLabel(value) {
  const [y, m] = value.split('-').map(Number)
  return `${MONTH_NAMES[m - 1]} ${y}`
}

export default function Packages({
  packages,
  visible,
  category,
  onCategory,
  finder,
  onClearFinder,
  onOpen,
  onEnquire
}) {
  const counts = useMemo(() => {
    const out = { all: packages.length }
    for (const c of categories) {
      if (c.id === 'all') continue
      out[c.id] = packages.filter((p) => p.tags.includes(c.id)).length
    }
    return out
  }, [packages])

  const finderPkg = finder && finder.destinationId ? packages.find((p) => p.id === finder.destinationId) : null
  const finderSummary = finder
    ? [
        finderPkg ? finderPkg.title : 'All destinations',
        finder.month ? monthLabel(finder.month) : null,
        finder.travellers ? `${finder.travellers} ${finder.travellers === '1' ? 'traveller' : 'travellers'}` : null
      ]
        .filter(Boolean)
        .join(' · ')
    : ''

  return (
    <section id="packages" aria-labelledby="packages-title">
      <div className="wrap py-16 md:py-24">
        <div className="flex flex-col gap-6 border-b border-line pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[36rem]">
            <p className="eyebrow text-muted">Packages · 2026–27</p>
            <h2 id="packages-title" className="mt-3 font-serif text-[38px] leading-[1.02] text-balance text-ink md:text-[48px]">
              Routes we run every season.
            </h2>
          </div>
          <p className="max-w-[40ch] text-[14px] leading-[1.65] text-ink-soft lg:text-right">
            Prices are per person on twin sharing and include stays, transfers and the meals listed on each route.
            Flights are quoted separately unless the route says otherwise.
          </p>
        </div>

        <div className="mt-7 flex items-center justify-between gap-4">
          <div
            role="group"
            aria-label="Filter packages by category"
            className="no-scrollbar -mx-5 flex gap-6 overflow-x-auto px-5 md:mx-0 md:gap-8 md:px-0"
          >
            {categories.map((c) => {
              const active = category === c.id
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onCategory(c.id)}
                  aria-pressed={active}
                  className={`shrink-0 border-b-2 pb-2 text-[13.5px] tracking-[0.01em] transition-colors ${
                    active
                      ? 'border-clay font-medium text-ink'
                      : 'border-transparent text-muted hover:text-ink'
                  }`}
                >
                  {c.label}
                  <span className="ml-1.5 text-[11px] tabular-nums text-muted">{counts[c.id]}</span>
                </button>
              )
            })}
          </div>
          <p className="hidden shrink-0 text-[12px] tabular-nums text-muted sm:block" aria-live="polite">
            {visible.length} of {packages.length} routes
          </p>
        </div>

        {finder && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border border-clay/25 bg-clay-tint/50 px-4 py-3 text-[13.5px] text-ink-soft">
            <p>
              <span className="font-medium text-clay">Showing:</span> {finderSummary}
              <span className="hidden text-muted md:inline"> — the enquiry form below has been pre-filled.</span>
            </p>
            <button
              type="button"
              onClick={onClearFinder}
              className="text-[13px] underline decoration-clay/40 underline-offset-4 transition-colors hover:text-clay"
            >
              Show all packages
            </button>
          </div>
        )}

        <div className="mt-9 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 xl:grid-cols-3" id="package-grid">
          {visible.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} onOpen={onOpen} onEnquire={onEnquire} />
          ))}
        </div>

        <p className="mt-12 max-w-[62ch] text-[13px] leading-[1.7] text-muted">
          Every route can be run privately on your own dates for two people or more. Tell us the month in the enquiry
          form and we will send the private price with your reply.
        </p>
      </div>
    </section>
  )
}
