import { formatINR } from '../data/packages.js'

export default function PackageCard({ pkg, onOpen, onEnquire }) {
  const base = import.meta.env.BASE_URL

  return (
    <article className="group flex flex-col" data-package={pkg.id}>
      <button
        type="button"
        onClick={() => onOpen(pkg)}
        aria-label={`View details for ${pkg.short}: ${pkg.title}`}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-sand text-left"
      >
        <img
          src={`${base}${pkg.image}`}
          width="960"
          height="720"
          alt={pkg.imageAlt}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-[1100ms] ease-out group-hover:scale-[1.03]"
        />
      </button>

      <div className="flex flex-1 flex-col pt-4">
        <div className="flex items-baseline justify-between gap-4 text-[11px] uppercase tracking-[0.16em] text-muted">
          <span>
            {pkg.region} · {pkg.scope === 'domestic' ? 'Domestic' : 'International'}
          </span>
          <span className="shrink-0 normal-case tracking-normal">
            <span className="tabular-nums text-ink-soft">{pkg.rating.toFixed(1)}</span>
            <span className="text-muted"> · {pkg.reviews} reviews</span>
          </span>
        </div>

        <h3 className="mt-2 font-serif text-[26px] leading-[1.08] text-ink md:text-[27px]">
          <button
            type="button"
            onClick={() => onOpen(pkg)}
            className="text-left decoration-clay/60 underline-offset-[5px] transition-colors hover:text-clay hover:underline"
          >
            {pkg.title}
          </button>
        </h3>

        <p className="mt-1.5 text-[13.5px] text-ink-soft">
          {pkg.days} days · {pkg.nights} nights · {pkg.departure}
        </p>

        <p className="mt-3 flex-1 text-[14.5px] leading-[1.55] text-ink-soft">{pkg.highlightLine}</p>

        <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-t border-line pt-4">
          <div>
            <p className="text-[10.5px] uppercase tracking-[0.16em] text-muted">From</p>
            <p className="mt-1 text-[20px] font-medium leading-none tracking-[-0.01em] text-ink tabular-nums">
              {formatINR(pkg.price)} <span className="text-[12px] font-normal tracking-normal text-muted">/ person</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpen(pkg)}
              className="inline-flex h-10 items-center justify-center rounded-[2px] border border-ink/25 px-4 text-[13px] font-medium text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
            >
              Details
            </button>
            <button
              type="button"
              onClick={() => onEnquire(pkg)}
              className="inline-flex h-10 items-center justify-center rounded-[2px] bg-ink px-4 text-[13px] font-medium text-paper transition-colors hover:bg-clay"
            >
              Enquire
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
