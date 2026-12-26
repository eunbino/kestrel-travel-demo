import { whyItems, stats } from '../data/content.js'

export default function WhyUs() {
  return (
    <section id="why" aria-labelledby="why-title" className="border-t border-line">
      <div className="wrap grid gap-12 py-16 md:py-24 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <p className="eyebrow text-muted">Why Kestrel</p>
          <h2 id="why-title" className="mt-3 font-serif text-[38px] leading-[1.02] text-balance text-ink md:text-[48px]">
            The parts most agents leave out.
          </h2>
          <p className="mt-5 max-w-[36ch] text-[15.5px] leading-[1.7] text-ink-soft">
            We are nine people in a two-room office off Dover Lane. We answer our own phones and we have slept in most
            of the beds we sell.
          </p>

          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-line pt-6">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="text-[10.5px] uppercase tracking-[0.16em] text-muted">{s.label}</dt>
                <dd className="mt-1.5 font-serif text-[28px] leading-none text-ink">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-7 lg:col-start-6">
          <ol className="border-t border-line">
            {whyItems.map((item, i) => (
              <li
                key={item.title}
                className="grid grid-cols-[40px_1fr] gap-4 border-b border-line py-7 sm:grid-cols-[64px_1fr] sm:gap-6 md:py-8"
              >
                <span className="pt-0.5 font-serif text-[24px] leading-none tabular-nums text-clay">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="font-serif text-[25px] leading-tight text-ink md:text-[27px]">{item.title}</h3>
                  <p className="mt-2.5 max-w-[58ch] text-[15px] leading-[1.7] text-ink-soft">{item.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
