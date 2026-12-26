# SETUP — putting Kestrel Travel Co. live

This repository holds two things:

1. **The website** — a static React build (`dist/` after `npm run build`). It runs on any
   static host: GitHub Pages (the demo), cPanel, Hostinger, Cloudways, S3 + CloudFront, Netlify.
2. **The enquiry backend** — `php/send-inquiry.php`, a single dependency-free PHP file that
   validates the form again on the server and emails each enquiry to the agency inbox
   (HTML + plain-text parts).

The public demo is intentionally in **Demo mode**: the form validates, shows the exact
email notification the agency would receive, and sends nothing. Switching to live takes
two edits (below).

---

## 1. Files

| Path | Purpose |
| --- | --- |
| `dist/` | Production build of the site (index.html, assets/, images/, config.js, php/, .env.example, SETUP.md) |
| `src/data/packages.js` | The 8 packages: titles, prices (INR), itineraries, inclusions — every card, filter, modal and form option reads from here |
| `src/data/content.js` | "Why Kestrel" points, traveller stories, enquiry steps |
| `public/config.js` → `dist/config.js` | Runtime switch: `demoMode`, `formEndpoint`, `csrf`, phone/WhatsApp/email |
| `php/send-inquiry.php` | Enquiry endpoint: CSRF, honeypot, validation, rate limit, email |
| `.env.example` | Configuration template for the PHP endpoint |
| `scripts/process_images.py` | Crops + grades the destination photographs to a consistent 4:3 / 16:9 set |
| `qa_live.py` | Playwright checks against the live URL (console errors, failed requests, flows) |

---

## 2. Static hosting (no PHP) — demo only

```bash
npm install
npm run build           # base path /kestrel-travel-demo/ (GitHub Pages project site)
npm run deploy          # pushes dist/ to the gh-pages branch
```

For a custom domain or a web root (`https://yourdomain.com/`), build with the root base:

```bash
npm run build:root      # vite build --base=/
```

Upload the **contents of `dist/`** to `public_html/` (or equivalent).

With `config.js` left at `demoMode: true`, the enquiry form continues to show the
notification preview and never posts anywhere. That is the right setting for a design
demo or staging site.

---

## 3. Going live with email notifications (PHP host)

**Requirements:** PHP 8.1+, `ext-filter`, `ext-mbstring`, and either a working `mail()`
(MTA) or SMTP credentials. HTTPS is strongly recommended.

### Step 1 — Upload

Upload the contents of `dist/` to the web root (for example `public_html/`). You should have:

```
public_html/
  index.html
  assets/
  images/
  config.js
  .nojekyll
  php/
    send-inquiry.php
```

### Step 2 — Configure `.env`

Copy `.env.example` to `.env` **one level above `php/`** (recommended — outside the web root,
e.g. `/home/USER/domains/yourdomain.com/.env`), or next to the script if that is not
possible. Then set at least:

```ini
MAIL_TO=you@yourdomain.com
MAIL_FROM=no-reply@yourdomain.com
MAIL_FROM_NAME="Kestrel Travel Co."
```

`MAIL_FROM` should be a mailbox on your own domain so SPF and DKIM line up. The script
never puts visitor input into the From or Subject header raw, and Reply-To is only set
after `filter_var(..., FILTER_VALIDATE_EMAIL)` passes.

### Step 3 — SMTP (recommended)

```bash
composer require phpmailer/phpmailer     # creates vendor/ next to php/
```

Set `USE_SMTP=true` and fill `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`,
`SMTP_SECURE` (`tls` for port 587 or `ssl` for 465). Without PHPMailer the script falls
back to PHP's `mail()`.

### Step 4 — Switch the form to live

Edit `config.js` in the web root:

```js
window.KESTREL_CONFIG = {
  demoMode: false,                       // ← posts to the PHP endpoint
  formEndpoint: 'php/send-inquiry.php',
  csrf: true,
  ...
}
```

No rebuild is needed.

### Step 5 — Test

- Open the site, fill the form and submit. The success card shows the server's reference
  (e.g. `KT-261226-4F9A`) and the confirmation that the notification was emailed.
- If the reply is a validation error, the endpoint returns `422` with per-field messages;
  these are shown inline in the form.
- To test locally: `php -S localhost:8000 -t dist` (after `npm run build:root`), with
  `MAIL_TO` pointed at a test inbox or an SMTP catcher such as Mailtrap, then open
  `http://localhost:8000/`.

---

## 4. How the endpoint protects itself

| Layer | What it does |
| --- | --- |
| Honeypot | Hidden `website` field. If it is filled, the request gets a normal "thank you" response and no email is sent. |
| CSRF | The page asks `GET send-inquiry.php?action=token` for a 64-hex token bound to an `HttpOnly`, `SameSite=Lax` session cookie; the POST must echo it. Tokens expire after 2 hours and are rotated after each successful send. |
| Rate limit | Per-IP: 5 enquiries per 15 minutes by default (`RATE_LIMIT_MAX`, `RATE_LIMIT_WINDOW`). Extra requests get `429` and a `Retry-After` header. |
| Validation | Server-side rules mirror the browser: name (letters, 2–80), phone (`+?` + 10–15 digits), email (`FILTER_VALIDATE_EMAIL`), destination (whitelist), dates (real dates, not in the past, return after departure, ≤ 90 nights), travellers (1–20), notes ≤ 1000. |
| Header injection | Every header value is rebuilt or sanitised: CR/LF stripped, emails validated, subject built from whitelisted labels and integers, Reply-To is the validated visitor email only. |
| Output | JSON only; no user input is echoed back unescaped; all email HTML is passed through `htmlspecialchars`. |
| Logs | Optional JSON-lines backup of leads via `ENQUIRY_LOG` (keep it outside the web root; written with `0600`). Errors go to the PHP error log with a `[kestrel-enquiry]` prefix. |

Disable the token check only for testing: `ENFORCE_CSRF=false`.

---

## 5. The email that lands in the inbox

- **Subject:** `New enquiry — Kerala Backwaters — 4 travellers — 12–18 Feb 2027`
- **From / To:** `MAIL_FROM` → `MAIL_TO`
- **Reply-To:** the visitor's email — hitting Reply answers them directly
- **Body:** `multipart/alternative` — an HTML table and a plain-text version
- **Optional auto-reply** (`AUTO_REPLY=true`): a short confirmation to the visitor that
  includes their reference and a promise to reply within one working day

The preview card on the demo site shows the same fields and wording.

---

## 6. Replacing content

| What | Where |
| --- | --- |
| Packages, prices, itineraries, inclusions | `src/data/packages.js` (also add the id + label to `DESTINATIONS` in `php/send-inquiry.php`) |
| Why-us points, stories, steps | `src/data/content.js` |
| Phone, WhatsApp, email, demo/live switch | `public/config.js` |
| Destination photos | replace `public/images/pkg-*.webp` (4:3, 960×720) or re-run `python3 scripts/process_images.py` with new files in `raw-img/` |
| Office address, hours, footer text | `src/components/Footer.jsx`, `Enquiry.jsx` |

---

## 7. Privacy notes

- The demo stores nothing in the browser (no cookies, no localStorage, no analytics, no
  external requests — fonts and images are self-hosted).
- The PHP endpoint keeps nothing except the optional `ENQUIRY_LOG`; session data is only
  the CSRF token.
- Replace the placeholder contact details (phone `+91 33 4000 0000`, WhatsApp
  `+91 90000 00000`, addresses, `@kestreltravel.in` mailboxes) with the agency's real ones
  before launch.
