import { stories } from '../data/content.js'

export default function Stories() {
  return (
    <section id="stories" aria-labelledby="stories-title" className="border-y border-line bg-paper-2/70">
      <div className="wrap py-16 md:py-24">
        <div className="flex flex-col gap-5 border-b border-line pb-8 md:flex-row md:items-end md:justify-between md:gap-10">
          <div>
            <p className="eyebrow text-muted">Traveller stories</p>
            <h2 id="stories-title" className="mt-3 font-serif text-[38px] leading-[1.02] text-ink md:text-[48px]">
              What people wrote back.
            </h2>
          </div>
          <p className="max-w-[36ch] text-[13.5px] leading-[1.65] text-ink-soft md:text-right">
            4.8 out of 5 across 236 post-trip reviews, collected by email two weeks after return and on Google.
            Quoted verbatim, trimmed for length.
          </p>
        </div>

        <div className="grid gap-x-10 gap-y-12 pt-10 md:grid-cols-3">
          {stories.map((s) => (
            <figure key={s.name} className="flex flex-col">
              <span aria-hidden="true" className="font-serif text-[44px] leading-[0.6] text-clay/70">
                “
              </span>
              <blockquote className="mt-4 font-serif text-[24px] leading-[1.24] text-ink md:text-[25px]">
                {s.quote}
              </blockquote>
              <figcaption className="mt-auto pt-7">
                <div className="border-t border-line pt-4">
                  <p className="text-[14px] font-medium text-ink">{s.name}</p>
                  <p className="mt-0.5 text-[13px] text-muted">{s.meta}</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
