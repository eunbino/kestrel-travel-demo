import { steps } from '../data/content.js'
import EnquiryForm from './EnquiryForm.jsx'

const WHATSAPP_TEXT = encodeURIComponent(
  'Hello Kestrel, I would like help planning a trip. I was looking at your packages online.'
)

export default function Enquiry({ formSeed }) {
  return (
    <section id="enquiry" aria-labelledby="enquiry-title" className="bg-ink text-paper">
      <div className="wrap grid gap-12 py-16 md:py-24 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <p className="eyebrow text-paper/50">Enquiry · No booking needed</p>
          <h2
            id="enquiry-title"
            className="mt-3 max-w-[18ch] font-serif text-[38px] leading-[1.02] text-balance text-paper md:text-[48px]"
          >
            Tell us where and when. We’ll take it from there.
          </h2>
          <p className="mt-5 max-w-[42ch] text-[15.5px] leading-[1.75] text-paper/65">
            Every enquiry is read by a trip manager in our Kolkata office — not a call centre. You get a reply with
            two or three stay options and a full price within one working day.
          </p>

          <ol className="mt-9 border-t border-paper/15">
            {steps.map((s, i) => (
              <li key={s.title} className="grid grid-cols-[36px_1fr] gap-4 border-b border-paper/15 py-5">
                <span className="font-serif text-[22px] leading-none tabular-nums text-clay-light">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="text-[15px] font-medium text-paper">{s.title}</h3>
                  <p className="mt-1 text-[14px] leading-[1.65] text-paper/60">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>

          <dl className="mt-8 grid grid-cols-1 gap-x-8 gap-y-5 text-[13.5px] sm:grid-cols-2">
            <div>
              <dt className="text-[10.5px] uppercase tracking-[0.16em] text-paper/40">Office</dt>
              <dd className="mt-1.5 leading-[1.65] text-paper/80">
                14B Dover Lane, Kolkata 700029
                <br />
                <span className="text-paper/40">(demo address)</span>
              </dd>
            </div>
            <div>
              <dt className="text-[10.5px] uppercase tracking-[0.16em] text-paper/40">Hours</dt>
              <dd className="mt-1.5 leading-[1.65] text-paper/80">
                Mon–Sat · 10:00–19:00 IST
                <br />
                On-trip line · 07:00–24:00 IST
              </dd>
            </div>
            <div>
              <dt className="text-[10.5px] uppercase tracking-[0.16em] text-paper/40">Phone</dt>
              <dd className="mt-1.5 leading-[1.65] text-paper/80">
                <a
                  href="tel:+913340000000"
                  className="tabular-nums underline decoration-paper/25 underline-offset-4 transition-colors hover:text-paper"
                >
                  +91 33 4000 0000
                </a>{' '}
                <span className="text-paper/40">(demo)</span>
              </dd>
            </div>
            <div>
              <dt className="text-[10.5px] uppercase tracking-[0.16em] text-paper/40">Email &amp; WhatsApp</dt>
              <dd className="mt-1.5 leading-[1.65] text-paper/80">
                <a
                  href="mailto:enquiries@kestreltravel.in"
                  className="underline decoration-paper/25 underline-offset-4 transition-colors hover:text-paper"
                >
                  enquiries@kestreltravel.in
                </a>
                <br />
                <a
                  href={`https://wa.me/919000000000?text=${WHATSAPP_TEXT}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-paper/25 underline-offset-4 transition-colors hover:text-paper"
                >
                  WhatsApp <span className="text-paper/40">(demo number)</span>
                </a>
              </dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-7">
          <div className="bg-paper text-ink shadow-[0_40px_90px_-50px_rgba(0,0,0,0.75)]">
            <EnquiryForm formSeed={formSeed} />
          </div>
        </div>
      </div>
    </section>
  )
}
