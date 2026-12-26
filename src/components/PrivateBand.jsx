import { ArrowRight } from './icons.jsx'

export default function PrivateBand({ onPrivate }) {
  const base = import.meta.env.BASE_URL

  return (
    <section aria-labelledby="private-title" className="bg-ink text-paper">
      <div className="grid lg:grid-cols-12">
        <figure className="relative min-h-[260px] lg:col-span-7 lg:min-h-[480px]">
          <img
            src={`${base}images/band-amalfi.webp`}
            width="1344"
            height="576"
            alt="Pastel houses and terraced lemon groves stacked on the cliffs of the Amalfi Coast, Italy"
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </figure>

        <div className="flex flex-col justify-center px-5 py-12 sm:px-10 md:py-16 lg:col-span-5 lg:px-12 xl:px-16">
          <p className="eyebrow text-paper/50">Beyond the list</p>
          <h2
            id="private-title"
            className="mt-4 max-w-[16ch] font-serif text-[36px] leading-[1.04] text-balance text-paper md:text-[44px]"
          >
            Thinking of Italy, Vietnam, Bhutan or Georgia?
          </h2>
          <p className="mt-5 max-w-[42ch] text-[15.5px] leading-[1.75] text-paper/65">
            We build private itineraries to about twenty destinations a year, and we only quote what we can book
            ourselves. Send a rough month and a budget per head — you will get two or three plan options with real
            prices, not a brochure.
          </p>
          <div className="mt-8">
            <button type="button" onClick={onPrivate} className="btn btn-paper">
              Start a private itinerary <ArrowRight />
            </button>
          </div>
          <p className="mt-6 text-[12px] leading-[1.6] text-paper/40">
            Amalfi Coast, Italy — one of last summer’s private routes, 9 nights.
          </p>
        </div>
      </div>
    </section>
  )
}
