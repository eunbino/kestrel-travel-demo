#!/usr/bin/env python3
"""Live-site verification for Kestrel Travel Co. (GitHub Pages or local dist/).

    python3 qa_live.py                 # live GitHub Pages URL
    python3 qa_live.py --local         # serve ./dist at http://localhost:8765/kestrel-travel-demo/

Checks asset status codes, the enquiry flow at desktop (1440 px), tablet (768 px) and
mobile (390 px) widths, collects console errors, failed requests and broken images,
checks horizontal overflow, and saves the four live screenshots into shots/.
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
OUT = ROOT / 'shots'
OUT.mkdir(exist_ok=True)

LOCAL = '--local' in sys.argv
URL = os.environ.get('LIVE_URL') or ('http://localhost:8765/kestrel-travel-demo/' if LOCAL else 'https://eunbino.github.io/kestrel-travel-demo/')
REPORT_PATH = ROOT / ('qa-local-report.json' if LOCAL else 'qa-live-report.json')

report = {'url': URL, 'errors': [], 'failed': [], 'responses': {}, 'checks': {}, 'issues': []}


def check(name, value, expected=True):
    ok = value == expected
    report['checks'][name] = value
    if not ok:
        report['issues'].append(f'{name}: got {value!r}, expected {expected!r}')
    return ok


def http_status(path):
    out = subprocess.run(
        ['curl', '-sS', '-L', '-o', '/dev/null', '-w', '%{http_code}', '--max-time', '30', URL + path],
        capture_output=True, text=True, check=False,
    )
    code = out.stdout.strip()
    return int(code) if code.isdigit() else (out.stderr.strip() or 'no status')


def attach_listeners(pg, tag):
    pg.on('pageerror', lambda e: report['errors'].append(f'{tag} pageerror: {e}'))
    pg.on('console', lambda m: report['errors'].append(f'{tag} console: {m.text}') if m.type == 'error' else None)
    pg.on('requestfailed', lambda r: report['failed'].append(f'{tag} FAILED {r.url} :: {r.failure}'))
    pg.on('response', lambda r: report['failed'].append(f'{tag} HTTP {r.status} {r.url}') if r.status >= 400 else None)


def scroll_through(pg, step=650, pause=90):
    height = pg.evaluate('document.documentElement.scrollHeight')
    y = 0
    while y < height:
        pg.evaluate('(y) => window.scrollTo(0, y)', y)
        pg.wait_for_timeout(pause)
        y += step
        height = pg.evaluate('document.documentElement.scrollHeight')
    pg.wait_for_timeout(350)


def broken_images(pg):
    return pg.evaluate(
        """() => Array.from(document.images)
            .filter(img => !img.complete || img.naturalWidth === 0)
            .map(img => img.currentSrc || img.src)"""
    )


def main():
    srv = None
    site = None
    if LOCAL:
        site = Path(tempfile.mkdtemp(prefix='kestrel-site-'))
        os.symlink(ROOT / 'dist', site / 'kestrel-travel-demo')
        srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8765', '-d', str(site)],
                               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        time.sleep(1.2)

    try:
        # ── Static assets answer 200 ─────────────────────────────────────────
        assets = [
            '', 'favicon.svg', 'robots.txt', 'sitemap.xml', 'config.js', 'php/send-inquiry.php',
            'images/hero-dal-lake.webp', 'images/band-amalfi.webp',
            'images/pkg-kashmir.webp', 'images/pkg-kerala.webp', 'images/pkg-ladakh.webp',
            'images/pkg-meghalaya.webp', 'images/pkg-bali.webp', 'images/pkg-kyoto.webp',
            'images/pkg-swiss.webp', 'images/pkg-cappadocia.webp',
        ]
        for path in assets:
            report['responses'][path or '(page)'] = http_status(path)
        check('assets.all_200', all(v == 200 for v in report['responses'].values()), True)

        with sync_playwright() as p:
            browser = p.chromium.launch()

            # ═════════════════════════ DESKTOP 1440 px ════════════════════════
            ctx = browser.new_context(viewport={'width': 1440, 'height': 900})
            pg = ctx.new_page()
            attach_listeners(pg, 'desktop')

            resp = pg.goto(URL, wait_until='networkidle')
            check('desktop.main_status', resp.status, 200)
            pg.wait_for_timeout(700)

            check('desktop.title', pg.title(), 'Kestrel Travel Co. — Holiday packages from Kolkata | Concept Demo')
            check('desktop.h1', ' '.join(pg.inner_text('h1').split()), 'The hills, the backwaters, or a week in the Alps.')
            check('desktop.font_inter', pg.evaluate("""async () => {
                const f = await document.fonts.load('500 16px "Inter Variable"', 'Kestrel Travel 0123456789');
                return f.length > 0 && Array.from(document.fonts).some(x => x.family.replace(/["']/g, '') === 'Inter Variable' && x.status === 'loaded');
            }"""))
            check('desktop.font_serif', pg.evaluate("""async () => {
                const f = await document.fonts.load('40px "Instrument Serif"', 'Kestrel');
                return f.length > 0 && Array.from(document.fonts).some(x => x.family.replace(/["']/g, '') === 'Instrument Serif' && x.status === 'loaded');
            }"""))
            check('desktop.h1_font', '"Instrument Serif"' in pg.eval_on_selector('h1', 'el => getComputedStyle(el).fontFamily'))
            check('desktop.body_font', pg.eval_on_selector('body', 'el => getComputedStyle(el).fontFamily').startswith('"Inter Variable"'))
            check('desktop.body_font_px', pg.evaluate("getComputedStyle(document.body).fontSize"), '16px')
            check('desktop.hero_img_ok', pg.eval_on_selector('figure img', 'el => el.complete && el.naturalWidth === 1344'))
            check('desktop.demo_notice', 'previewed, not sent' in pg.inner_text('body').lower())
            check('desktop.no_hscroll', pg.evaluate('document.documentElement.scrollWidth <= window.innerWidth'))

            # Sticky header stays at the top after scrolling
            pg.evaluate('window.scrollTo(0, 900)')
            pg.wait_for_timeout(300)
            check('desktop.header_sticky', pg.eval_on_selector('#site-header', 'el => Math.round(el.getBoundingClientRect().top) === 0'))
            pg.evaluate('window.scrollTo(0, 0)')
            pg.wait_for_timeout(500)

            pg.screenshot(path=str(OUT / 'live-desktop-hero.png'))

            # Scroll the whole page once to load lazy images, then check them
            scroll_through(pg)
            check('desktop.broken_images', broken_images(pg), [])
            check('desktop.image_count', pg.eval_on_selector_all('img', 'els => els.length') >= 10)

            # ── Category filters ────────────────────────────────────────────
            pg.evaluate("document.getElementById('packages').scrollIntoView({behavior: 'instant', block: 'start'})")
            pg.wait_for_timeout(600)
            pg.screenshot(path=str(OUT / 'live-desktop-packages.png'))

            def cards():
                return pg.eval_on_selector_all('#package-grid article', 'els => els.map(e => e.dataset.package)')

            check('desktop.cards_all', len(cards()), 8)
            check('desktop.grid_cols_1440', pg.evaluate("getComputedStyle(document.getElementById('package-grid')).gridTemplateColumns.split(' ').length"), 3)
            check('desktop.card_ratio', round(pg.eval_on_selector('#package-grid article img', 'el => el.getBoundingClientRect().width / el.getBoundingClientRect().height'), 2), 1.33)

            expects = {
                'Domestic': ['kashmir', 'kerala', 'ladakh', 'meghalaya'],
                'International': ['bali', 'japan', 'switzerland', 'turkey'],
                'Honeymoon': ['kerala', 'bali', 'switzerland', 'turkey'],
                'Adventure': ['ladakh', 'meghalaya', 'turkey'],
                'Family': ['kashmir', 'meghalaya', 'japan'],
            }
            group = pg.locator('#packages [role="group"] button')
            for i, (label, ids) in enumerate(expects.items()):
                group.nth(i + 1).click()
                pg.wait_for_timeout(250)
                check(f'desktop.filter_{label.lower()}', sorted(cards()), sorted(ids))
            check('desktop.filter_pressed', group.nth(5).get_attribute('aria-pressed'), 'true')
            group.nth(0).click()
            pg.wait_for_timeout(250)
            check('desktop.filter_all', len(cards()), 8)

            # ── Drawer: Kerala → Request this package → pre-filled form ─────
            pg.locator('#package-grid article[data-package="kerala"] h3 button').click()
            pg.wait_for_timeout(500)
            check('desktop.modal_open', bool(pg.query_selector('[role="dialog"]')))
            check('desktop.modal_title', pg.inner_text('#package-modal-title'), 'Munnar, Thekkady, Alleppey & Marari')
            check('desktop.modal_itinerary_days', pg.eval_on_selector_all('[role="dialog"] ol > li', 'els => els.length'), 7)
            check('desktop.modal_included', pg.eval_on_selector_all('[role="dialog"] section.sm\\:grid-cols-2 ul', 'els => els.map(u => u.children.length)'), [7, 5])
            check('desktop.modal_body_locked', pg.evaluate("document.body.style.overflow"), 'hidden')

            pg.locator('[role="dialog"] button', has_text='Request this package').first.click()
            pg.wait_for_timeout(1500)
            check('desktop.modal_closed_after_request', pg.query_selector('[role="dialog"]') is None)
            check('desktop.prefill_destination', pg.eval_on_selector('#f-destination', 'el => el.value'), 'kerala')
            check('desktop.prefill_context', 'Munnar, Thekkady, Alleppey & Marari' in pg.inner_text('[data-testid="enquiry-context"]'))
            check('desktop.prefill_focus_name', pg.evaluate('document.activeElement && document.activeElement.id'), 'f-name')
            check('desktop.body_unlocked', pg.evaluate("document.body.style.overflow"), '')

            # ── Validation: six required fields ─────────────────────────────
            pg.click('[data-testid="submit-enquiry"]')
            pg.wait_for_timeout(350)
            errs = pg.eval_on_selector_all('[id$="-err"]', 'els => els.map(e => e.id)')
            for field in ['name', 'phone', 'email', 'depart', 'return']:
                check(f'desktop.error_{field}', f'f-{field}-err' in errs)
            check('desktop.error_focus_first', pg.evaluate('document.activeElement && document.activeElement.id'), 'f-name')
            check('desktop.error_count', len(errs), 5)
            check('desktop.result_absent_on_error', pg.query_selector('[data-testid="enquiry-result"]') is None)

            # Each field's own rule
            pg.fill('#f-email', 'not-an-email')
            pg.locator('#f-email').blur()
            pg.fill('#f-phone', '12345')
            pg.locator('#f-phone').blur()
            pg.fill('#f-name', 'A')
            pg.locator('#f-name').blur()
            pg.locator('#f-depart').fill('2027-02-18')
            pg.locator('#f-return').fill('2027-02-12')
            pg.locator('#f-return').blur()
            pg.wait_for_timeout(200)
            check('desktop.email_rule', 'doesn’t look right' in pg.inner_text('#f-email-err'))
            check('desktop.phone_rule', 'valid number' in pg.inner_text('#f-phone-err'))
            check('desktop.name_rule', 'too short' in pg.inner_text('#f-name-err'))
            check('desktop.return_after_depart_rule', 'after departure' in pg.inner_text('#f-return-err'))

            # ── Valid submission → notification preview ─────────────────────
            pg.fill('#f-name', 'Ananya Sen')
            pg.fill('#f-phone', '+91 98300 12345')
            pg.fill('#f-email', 'ananya.sen@example.com')
            pg.locator('#f-depart').fill('2027-02-12')
            pg.locator('#f-return').fill('2027-02-18')
            pg.fill('#f-travellers', '4')
            pg.fill('#f-notes', 'Honeymoon trip — please ask for the front cabin on the houseboat.')
            pg.wait_for_timeout(200)
            pg.click('[data-testid="submit-enquiry"]')
            pg.wait_for_selector('[data-testid="enquiry-result"]', timeout=5000)
            pg.wait_for_timeout(300)

            check('desktop.result_demo_label', 'DEMO MODE · NOTHING WAS SENT' in pg.inner_text('[data-testid="enquiry-result"]').upper())
            subject = pg.inner_text('[data-testid="email-subject"]')
            check('desktop.email_subject', subject, 'New enquiry — Kerala Backwaters — 4 travellers — 12–18 Feb 2027')
            preview = pg.inner_text('[data-testid="email-preview"]')
            for needle in ['enquiries@kestreltravel.in', 'ananya.sen@example.com', 'Ananya Sen', '+91 98300 12345',
                           'Kerala Backwaters — Munnar, Thekkady, Alleppey & Marari', '12 Feb 2027', '18 Feb 2027',
                           '4 travellers', 'Honeymoon trip', 'NEW WEBSITE ENQUIRY']:
                check(f'desktop.preview_has::{needle[:32]}', needle in preview.replace('\n', ' ').replace('  ', ' ') or needle.lower() in preview.lower())
            check('desktop.preview_plaintext', 'plain-text alternative' in preview.lower())

            pg.evaluate("document.querySelector('[data-testid=\"enquiry-result\"]').scrollIntoView({behavior: 'instant', block: 'start'})")
            pg.wait_for_timeout(500)
            pg.screenshot(path=str(OUT / 'live-desktop-enquiry.png'))

            # Edit → the form returns with values intact
            pg.get_by_role('button', name='Edit this enquiry').click()
            pg.wait_for_timeout(300)
            check('desktop.edit_keeps_values', pg.eval_on_selector('#f-name', 'el => el.value'), 'Ananya Sen')

            # ── Quick finder → filter + form pre-fill ───────────────────────
            pg.evaluate("document.getElementById('finder-destination').scrollIntoView({behavior: 'instant', block: 'center'})")
            pg.wait_for_timeout(300)
            pg.select_option('#finder-destination', 'bali')
            pg.select_option('#finder-month', index=3)  # 3rd month after the current one
            pg.select_option('#finder-travellers', '4')
            pg.get_by_role('button', name='Show packages').click()
            pg.wait_for_timeout(1500)
            check('desktop.finder_cards', cards(), ['bali'])
            month_value = pg.eval_on_selector('#finder-month', 'el => el.value')
            expected_depart = f'{month_value}-10'
            check('desktop.finder_prefill_destination', pg.eval_on_selector('#f-destination', 'el => el.value'), 'bali')
            check('desktop.finder_prefill_travellers', pg.eval_on_selector('#f-travellers', 'el => el.value'), '4')
            check('desktop.finder_prefill_depart', pg.eval_on_selector('#f-depart', 'el => el.value'), expected_depart)
            check('desktop.finder_bar', 'Showing:' in pg.inner_text('#packages'))
            pg.get_by_role('button', name='Show all packages').click()
            pg.wait_for_timeout(300)
            check('desktop.finder_cleared', len(cards()), 8)

            # ── "Somewhere else" reveals the detail field ───────────────────
            pg.select_option('#f-destination', 'other')
            pg.wait_for_timeout(200)
            check('desktop.other_field_shown', bool(pg.query_selector('#f-destination-other')))
            pg.select_option('#f-destination', 'kerala')
            pg.wait_for_timeout(200)
            check('desktop.other_field_hidden', pg.query_selector('#f-destination-other') is None)

            # ── Floating actions exist with safe demo links ─────────────────
            wa = pg.eval_on_selector('a[href^="https://wa.me/"]', 'el => el.href')
            check('desktop.whatsapp_link', wa.startswith('https://wa.me/919000000000?text='))
            check('desktop.whatsapp_label', 'demo' in pg.inner_text('a[href^="https://wa.me/"]').lower())
            ctx.close()

            # ═════════════════════════ TABLET 768 px ══════════════════════════
            ctx = browser.new_context(viewport={'width': 768, 'height': 1024})
            pg = ctx.new_page()
            attach_listeners(pg, 'tablet')
            pg.goto(URL, wait_until='networkidle')
            pg.wait_for_timeout(500)
            check('tablet.no_hscroll', pg.evaluate('document.documentElement.scrollWidth <= window.innerWidth'))
            scroll_through(pg)
            check('tablet.grid_cols_768', pg.evaluate("getComputedStyle(document.getElementById('package-grid')).gridTemplateColumns.split(' ').length"), 2)
            check('tablet.broken_images', broken_images(pg), [])
            ctx.close()

            # ═════════════════════════ MOBILE 390 px ══════════════════════════
            ctx = browser.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
            pg = ctx.new_page()
            attach_listeners(pg, 'mobile')
            pg.goto(URL, wait_until='networkidle')
            pg.wait_for_timeout(600)
            check('mobile.no_hscroll', pg.evaluate('document.documentElement.scrollWidth <= window.innerWidth'))
            check('mobile.h1_font_px', pg.evaluate("parseFloat(getComputedStyle(document.querySelector('h1')).fontSize) >= 44"))
            check('mobile.hero_img_ok', pg.eval_on_selector('figure img', 'el => el.complete && el.naturalWidth === 1344'))
            pg.screenshot(path=str(OUT / 'live-mobile-hero.png'))

            # menu
            pg.get_by_role('button', name='Open menu').click()
            pg.wait_for_timeout(350)
            check('mobile.menu_open', bool(pg.query_selector('[role="dialog"][aria-label="Menu"]')))
            check('mobile.menu_links', pg.eval_on_selector_all('[aria-label="Menu"] a', 'els => els.length') >= 4)
            pg.get_by_role('button', name='Close menu').click()
            pg.wait_for_timeout(300)
            check('mobile.menu_closed', pg.query_selector('[aria-label="Menu"]') is None)

            # packages → drawer → request → prefill
            pg.evaluate("document.getElementById('packages').scrollIntoView({behavior: 'instant', block: 'start'})")
            pg.wait_for_timeout(500)
            check('mobile.grid_one_col', pg.evaluate("getComputedStyle(document.getElementById('package-grid')).gridTemplateColumns.split(' ').length"), 1)
            pg.locator('#package-grid article[data-package="kashmir"] h3 button').click()
            pg.wait_for_timeout(500)
            check('mobile.modal_open', bool(pg.query_selector('[role="dialog"]')))
            check('mobile.modal_sticky_bar', pg.eval_on_selector('[role="dialog"] .sticky.bottom-0', 'el => el.getBoundingClientRect().bottom <= window.innerHeight + 1'))
            pg.locator('[role="dialog"] .sticky.bottom-0 button', has_text='Request this package').click()
            pg.wait_for_timeout(1500)
            check('mobile.prefill_destination', pg.eval_on_selector('#f-destination', 'el => el.value'), 'kashmir')
            check('mobile.modal_closed', pg.query_selector('[role="dialog"]') is None)

            # submit a valid enquiry on mobile too
            pg.fill('#f-name', 'Rohan Ghosh')
            pg.fill('#f-phone', '9830012345')
            pg.fill('#f-email', 'rohan.ghosh@example.com')
            pg.locator('#f-depart').fill('2027-03-05')
            pg.locator('#f-return').fill('2027-03-11')
            pg.click('[data-testid="submit-enquiry"]')
            pg.wait_for_selector('[data-testid="enquiry-result"]', timeout=5000)
            pg.wait_for_timeout(300)
            check('mobile.result_shown', 'office would receive' in pg.inner_text('[data-testid="enquiry-result"]').lower())
            check('mobile.preview_subject', pg.inner_text('[data-testid="email-subject"]'), 'New enquiry — Kashmir Valley — 2 travellers — 5–11 Mar 2027')
            check('mobile.result_no_hscroll', pg.evaluate('document.documentElement.scrollWidth <= window.innerWidth'))
            check('mobile.broken_images', broken_images(pg), [])
            pg.evaluate("document.querySelector('[data-testid=\"enquiry-result\"]').scrollIntoView({behavior: 'instant', block: 'start'})")
            pg.wait_for_timeout(400)
            pg.screenshot(path=str(OUT / 'live-mobile-enquiry.png'))
            ctx.close()

            browser.close()
    finally:
        if srv is not None:
            srv.terminate()
        if site is not None:
            shutil.rmtree(site, ignore_errors=True)

    check('console_errors_zero', report['errors'], [])
    check('failed_requests_zero', report['failed'], [])

    report['ok'] = len(report['issues']) == 0
    REPORT_PATH.write_text(json.dumps(report, indent=2, ensure_ascii=False))
    passed = sum(1 for v in report['checks'].values() if v is not False)
    print(f'checks: {len(report["checks"])} total · issues: {len(report["issues"])}')
    for issue in report['issues']:
        print('  ✗', issue)
    print('report:', REPORT_PATH)
    return 0 if report['ok'] else 1


if __name__ == '__main__':
    sys.exit(main())
