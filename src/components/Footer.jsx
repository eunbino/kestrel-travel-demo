import { packages } from '../data/packages.js'

const WHATSAPP_TEXT = encodeURIComponent(
  'Hello Kestrel, I would like help planning a trip. I was looking at your packages online.'
)

export default function Footer({ onOpenPackage }) {
  return (
    <footer className="bg-[#0e1820] text-paper">
      <div className="wrap pb-8 pt-16 md:pt-20">
        <div className="grid gap-10 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-4">
            <p className="font-serif text-[32px] leading-none">Kestrel</p>
            <p className="mt-1.5 text-[9.5px] uppercase tracking-[0.24em] text-paper/45">Travel Co. · Kolkata</p>
            <p className="mt-5 max-w-[34ch] text-[14px] leading-[1.7] text-paper/60">
              A small travel studio in Kolkata. Private and small-group holidays across India and abroad since 2011.
            </p>
            <p className="mt-4 text-[13px] leading-[1.7] text-paper/45">
              14B Dover Lane, Kolkata 700029 <span className="text-paper/30">(demo address)</span>
            </p>
          </div>

          <nav className="md:col-span-2 md:col-start-6" aria-label="Packages">
            <p className="eyebrow text-paper/40">Packages</p>
            <ul className="mt-4 space-y-2 text-[13.5px] text-paper/70">
              {packages.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => onOpenPackage(p.id)}
                    className="text-left transition-colors hover:text-paper hover:underline hover:decoration-paper/40 hover:underline-offset-4"
                  >
                    {p.short}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="md:col-span-2" aria-label="More">
            <p className="eyebrow text-paper/40">More</p>
            <ul className="mt-4 space-y-2 text-[13.5px] text-paper/70">
              <li>
                <a href="#why" className="transition-colors hover:text-paper">
                  Why Kestrel
                </a>
              </li>
              <li>
                <a href="#stories" className="transition-colors hover:text-paper">
                  Traveller stories
                </a>
              </li>
              <li>
                <a href="#enquiry" className="transition-colors hover:text-paper">
                  Enquiry form
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/919000000000?text=${WHATSAPP_TEXT}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-paper"
                >
                  WhatsApp <span className="text-paper/40">(demo)</span>
                </a>
              </li>
            </ul>
          </nav>

          <div className="md:col-span-3">
            <p className="eyebrow text-paper/40">Office</p>
            <ul className="mt-4 space-y-2 text-[13.5px] leading-[1.6] text-paper/70">
              <li>Mon–Sat · 10:00–19:00 IST</li>
              <li>
                <a href="tel:+913340000000" className="tabular-nums transition-colors hover:text-paper">
                  +91 33 4000 0000 <span className="text-paper/40">(demo)</span>
                </a>
              </li>
              <li>
                <a href="mailto:enquiries@kestreltravel.in" className="transition-colors hover:text-paper">
                  enquiries@kestreltravel.in <span className="text-paper/40">(demo)</span>
                </a>
              </li>
              <li>On-trip line · 07:00–24:00 IST</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-paper/10 pt-6 text-[12px] leading-[1.65] text-paper/40 md:flex-row md:items-start md:justify-between md:gap-8">
          <p className="max-w-[76ch]">
            © 2026 Kestrel Travel Co. — a fictional brand, built as a concept demo to show the design and enquiry flow
            of a travel lead-generation website. No bookings are taken, no payments are processed, and nothing entered
            in the enquiry form is stored. Names, prices and reviews are illustrative.
          </p>
          <p className="shrink-0">
            <a
              href="https://github.com/eunbino/kestrel-travel-demo"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-paper/20 underline-offset-4 transition-colors hover:text-paper/70"
            >
              Source &amp; PHP backend
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
