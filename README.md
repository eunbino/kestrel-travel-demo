# Kestrel Travel Co. — Travel Packages & Enquiry Lead Generation (Live Demo)

A boutique travel-studio website built as a working demo for a **travel packages lead-generation**
brief: eight fixed-date holiday packages, a day-by-day itinerary drawer, and a qualified enquiry
form that validates six required fields and previews the email notification the agency receives.

- **Live demo:** https://eunbino.github.io/kestrel-travel-demo/
- **Stack:** React 19 · Vite 8 · Tailwind CSS 4 · self-hosted fonts (Instrument Serif + Inter Variable) — zero external requests
- **Hosting:** GitHub Pages (`gh-pages` branch, static build)
- **Enquiry backend for production:** [`php/send-inquiry.php`](php/send-inquiry.php) — see [SETUP.md](SETUP.md)

> **Concept demo.** Kestrel Travel Co. is a fictional brand. Prices, reviews and contact details are
> illustrative. The enquiry form runs in **Demo mode**: it validates and shows the email notification
> preview; nothing is sent or stored. Flip one flag in `config.js` to post to the PHP endpoint on a
> live server.

---

## What is in the demo

### Home (single page, in this order)

| Block | What it does |
| --- | --- |
| Demo notice + sticky header | One-line note that enquiries are previewed; wordmark; section nav; phone; `Plan your trip` CTA. Full-screen menu below 1024 px |
| Hero | Editorial split: headline, two-line studio intro, `Browse packages` + `Plan your trip`, four plain facts, and a documentary photograph (Dal Lake, Srinagar) with caption |
| **Find a package** | Destination · Travel month · Travellers → filters the grid, scrolls to it, and pre-fills the enquiry form (destination, travellers, approximate dates) |
| **Packages** (8) | Category tabs with counts (`All / Domestic / International / Honeymoon / Adventure / Family`), 4:3 photographs, duration, departure city, highlight line, from-price in INR (`tabular-nums`), rating + review count, `Details` and `Enquire` |
| Package detail drawer | Modal on desktop, full-height sheet on mobile with sticky price bar. Overview, highlights, day-by-day itinerary, included / not included, good-to-know, price card with best time, departure, group size and stay. `Request this package` closes it, sets **Preferred destination**, scrolls to the form and focuses the name field |
| Why Kestrel | Four numbered points and four plain stats — no icon grid, no badges |
| Beyond the list | Dark editorial band: private itineraries (Italy, Vietnam, Bhutan, Georgia…) → pre-fills `Somewhere else` in the form |
| Traveller stories | Three short, specific reviews (Gulmarg gondola, the Kerala driver, the Leh rest days) with city, route and month |
| **Enquiry form** | Name · Phone · Email · Preferred destination · Departure date · Return date · Number of travellers (+ optional notes), hop-pit `website` field, live validation, `Somewhere else` reveals a "where?" field |
| Submission result | **Demo mode** notice: "This is the email Kestrel's office would receive." — the full notification (From / To / Reply-To / Subject, field table, plain-text alternative) in an email-style preview card. `Edit this enquiry` and `Start a new enquiry` |
| Floating actions | `Quick enquiry` (desktop) and `WhatsApp · demo` pill linking to `wa.me` with a pre-filled message |
| Footer | Brand, package links (open the drawer), section links, office hours and demo contact details, fictional-brand disclaimer |

### Enquiry form — the six required fields

| Field | Control | Rules (client **and** server) |
| --- | --- | --- |
| Name | text | 2–80 characters, letters and `.'’-` |
| Phone number | tel | `+` optional, 10–15 digits after removing spaces, dashes, brackets |
| Email | email | `filter_var` / RFC-style check, ≤ 254 characters |
| Preferred destination | select | One of 8 packages, "Not sure yet", or "Somewhere else…" (+ required detail field) |
| Travel dates | two date inputs | Real dates, departure not in the past, return after departure, ≤ 90 nights |
| Number of travellers | stepper | 1–20 |
| Notes | textarea | Optional, ≤ 800 characters (server allows 1000) |

Errors appear under the field on blur and on submit; the first invalid field receives focus.
The server repeats every rule and returns `422` with per-field messages.

---

## Demo mode vs. live mode

`public/config.js` (copied to `dist/config.js`, editable without a rebuild):

```js
window.KESTREL_CONFIG = {
  demoMode: true,                       // true = preview only · false = POST to PHP
  formEndpoint: 'php/send-inquiry.php',
  csrf: true,
  phone: '+91 33 4000 0000',
  whatsapp: '919000000000',
  email: 'enquiries@kestreltravel.in'
}
```

| | `demoMode: true` (this deployment) | `demoMode: false` (PHP host) |
| --- | --- | --- |
| Validation | Client-side | Client + server (`422` errors shown inline) |
| Submit | Simulated; notification preview card | `GET ?action=token` → `POST` FormData with CSRF token |
| Result | "This is the email Kestrel's office would receive." | Server returns `{ ok, reference }`; the notification was emailed to `MAIL_TO` |
| Storage | None | None unless `ENQUIRY_LOG` is set |

### `php/send-inquiry.php` at a glance

- Honeypot (`website`), session-bound **CSRF** token (HttpOnly, SameSite=Lax, 2-hour expiry, rotated after send), per-IP **rate limit** (5 / 15 min)
- Strict server-side validation; **header-injection guards**; Reply-To only from a `FILTER_VALIDATE_EMAIL` address
- Email via **PHPMailer SMTP** when installed (`composer require phpmailer/phpmailer`, `USE_SMTP=true`), otherwise PHP `mail()` with a correct `multipart/alternative` body: **HTML + plain text**
- Optional visitor auto-reply, optional JSON-lines lead log
- `GET ?action=token` → `{ ok, token }` · `POST` → `{ ok, reference, message }` / `{ ok:false, errors }`
- Configuration through `.env` (see `.env.example`); full instructions in **[SETUP.md](SETUP.md)**

---

## Design notes

| Token | Value |
| --- | --- |
| Paper / sand | `#F6F4EF` · `#EFEBE2` · `#E4DCCD` |
| Ink (deep slate) | `#14212B` · soft `#3D4A53` · muted `#6A747B` |
| Muted terracotta | `#A8573A` (on dark: `#D7997C`) |
| Hairlines | 1px `#D9D2C4`; no drop shadows on cards, no gradients, no glassmorphism |
| Display | Instrument Serif 400 (headings, day numbers, prices stay in Inter with `tabular-nums`) |
| Text / UI | Inter Variable 400–600 · 16 px body · 11 px tracked uppercase labels |
| Layout | 1240 px container · 20/40 px gutters · breakpoints tested at 390 / 768 / 1440 px |

Photography: ten documentary-style frames (Dal Lake hero, eight destinations, an Amalfi band),
cropped to a single 4:3 set (960×720) plus 16:9 hero (1344×756) and 21:9 band (1344×576),
WebP, with one shared grade applied in `scripts/process_images.py` (saturation −9 %, matte
blacks, rolled highlights, fine grain).

Accessibility: semantic landmarks and headings, skip link, labelled controls, `aria-invalid` /
`aria-describedby` errors, `aria-pressed` filters, focus-visible rings, focus trap + Esc close +
focus restore on the drawer and menu, reduced-motion support.

---

## Local development

```bash
npm install
npm run dev             # http://localhost:5173/kestrel-travel-demo/
npm run build           # → dist/ (base /kestrel-travel-demo/)
npm run build:root      # → dist/ for a domain root (base /)
npm run deploy          # push dist/ to the gh-pages branch (requires origin remote)
python3 scripts/process_images.py   # re-crop + grade raw-img/*.png → public/images/*.webp
```

### Verification

`qa_live.py` drives the live site (or a local server) with Playwright and writes
`qa-live-report.json`:

```bash
pip install playwright && playwright install chromium
python3 qa_live.py                                   # live GitHub Pages URL
LIVE_URL=http://localhost:8765/kestrel-travel-demo/ python3 qa_live.py   # local dist/
```

It checks every asset (HTTP 200), console errors, failed requests and broken images; the
category filters; the drawer → `Request this package` → destination pre-fill and focus;
validation errors for all six fields; a valid submission → notification preview (subject,
rows, plain-text part); the quick finder pre-fill; and horizontal overflow at 390, 768 and
1440 px. Screenshots are saved to `shots/`.

---

## Project structure

```
├── index.html                 meta, Open Graph, JSON-LD (TravelAgency), config.js
├── public/
│   ├── config.js              runtime settings (demoMode, endpoint, contacts)
│   ├── favicon.svg · robots.txt · sitemap.xml · .nojekyll
│   └── images/                graded WebP photographs
├── src/
│   ├── data/packages.js       8 packages: itinerary, inclusions, prices, tags
│   ├── data/content.js        why-us points, stats, steps, traveller stories
│   ├── lib/validate.js        field rules + date helpers
│   ├── lib/inquiry.js         builds the email-notification preview
│   ├── lib/submit.js          token + POST to php/send-inquiry.php (live mode)
│   └── components/            Header, Hero, QuickFinder, Packages, PackageCard,
│                              PackageModal, WhyUs, PrivateBand, Stories, Enquiry,
│                              EnquiryForm, EmailPreview, Footer, FloatingActions
├── php/send-inquiry.php       production enquiry endpoint (CSRF, honeypot, mail)
├── .env.example               configuration template
├── SETUP.md                   deployment + backend guide
├── scripts/                   process_images.py · deploy.sh
├── raw-img/                   source photographs (not deployed)
└── qa_live.py                 Playwright verification + screenshots
```

---

## License

MIT — see [LICENSE](LICENSE).
