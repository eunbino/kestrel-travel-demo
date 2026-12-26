import { ArrowRight } from './icons.jsx'

const FACTS = ['Since 2011', '2,100+ travellers', '22 routes a year', 'Reply within 1 working day']

export default function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title">
      <div className="wrap pb-10 pt-9 md:pb-14 md:pt-14 lg:pt-16">
        <div className="flex items-center justify-between gap-6 border-b border-line pb-4">
          <p className="eyebrow text-muted">
            Boutique travel studio · Kolkata<span className="hidden sm:inline"> · Since 2011</span>
          </p>
          <p className="eyebrow hidden text-muted sm:block">Winter 2026–27 departures</p>
        </div>

        <div className="mt-7 grid items-center gap-9 md:mt-9 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <h1
              id="hero-title"
              className="font-serif text-[46px] leading-[0.97] tracking-[-0.012em] text-balance text-ink sm:text-[60px] lg:text-[64px] xl:text-[72px]"
            >
              The hills, the backwaters, or a week in the Alps.
            </h1>
            <p className="mt-6 max-w-[47ch] text-[16.5px] leading-[1.65] text-ink-soft">
              Kestrel is a small travel studio in Kolkata. We plan private and small-group holidays across India and
              abroad — flights, stays, transfers, permits, and a trip manager you can call at 11 pm from the airport.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
              <a href="#packages" className="btn btn-ink px-7">
                Browse packages <ArrowRight />
              </a>
              <a href="#enquiry" className="link-arrow">
                Plan your trip <ArrowRight size={14} />
              </a>
            </div>

            <ul className="mt-10 flex flex-wrap gap-y-2 border-t border-line pt-5 text-[13px] text-ink-soft">
              {FACTS.map((fact, i) => (
                <li key={fact} className="flex items-center">
                  {i > 0 && <span aria-hidden="true" className="mx-3 h-[3px] w-[3px] rounded-full bg-clay/70" />}
                  {fact}
                </li>
              ))}
            </ul>
          </div>

          <figure className="lg:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden bg-sand sm:aspect-[16/10] lg:aspect-[5/4]">
              <img
                src={`${import.meta.env.BASE_URL}images/hero-dal-lake.webp`}
                width="1344"
                height="756"
                alt="A wooden shikara boat and boatman on misty Dal Lake in Srinagar, with bare chinar trees and low hills behind"
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-cover object-[50%_58%]"
              />
            </div>
            <figcaption className="mt-3 flex items-baseline justify-between gap-4">
              <span className="font-serif text-[16px] italic text-ink-soft">Dal Lake, Srinagar — 5:40 am, January</span>
              <span className="text-[11px] tabular-nums uppercase tracking-[0.16em] text-muted">Frame 01 / 09</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}
