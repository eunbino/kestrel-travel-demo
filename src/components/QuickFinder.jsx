import { useMemo, useState } from 'react'
import { ArrowRight } from './icons.jsx'

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]

export function upcomingMonths(now = new Date()) {
  const out = []
  for (let i = 1; i <= 12; i += 1) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1)
    out.push({
      value: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      label: `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`
    })
  }
  return out
}

export default function QuickFinder({ packages, onSearch }) {
  const months = useMemo(() => upcomingMonths(), [])
  const [destinationId, setDestinationId] = useState('')
  const [month, setMonth] = useState('')
  const [travellers, setTravellers] = useState('2')

  function handleSubmit(e) {
    e.preventDefault()
    onSearch({
      destinationId,
      month,
      travellers: travellers === '7+' ? '7' : travellers
    })
  }

  return (
    <section aria-label="Find a package" className="border-y border-line bg-paper-2">
      <form onSubmit={handleSubmit} className="wrap grid gap-6 py-7 lg:grid-cols-12 lg:items-end lg:gap-8 lg:py-8">
        <div className="lg:col-span-3">
          <p className="eyebrow text-muted">Find a package</p>
          <p className="mt-2 font-serif text-[27px] leading-[1.05] text-ink">Where are you thinking?</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-9 lg:grid-cols-[1.35fr_1fr_0.8fr_auto] lg:items-end">
          <div>
            <label htmlFor="finder-destination" className="label">
              Destination
            </label>
            <select
              id="finder-destination"
              className="input select"
              value={destinationId}
              onChange={(e) => setDestinationId(e.target.value)}
            >
              <option value="">Anywhere</option>
              {packages.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.short} — {p.days}D / {p.nights}N
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="finder-month" className="label">
              Travel month
            </label>
            <select
              id="finder-month"
              className="input select"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
            >
              <option value="">Any month</option>
              {months.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="finder-travellers" className="label">
              Travellers
            </label>
            <select
              id="finder-travellers"
              className="input select tabular-nums"
              value={travellers}
              onChange={(e) => setTravellers(e.target.value)}
            >
              {['1', '2', '3', '4', '5', '6', '7+'].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn btn-ink h-12 sm:col-span-2 lg:col-span-1">
            Show packages <ArrowRight />
          </button>
        </div>
      </form>
    </section>
  )
}
