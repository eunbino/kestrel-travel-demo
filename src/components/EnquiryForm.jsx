import { useEffect, useMemo, useRef, useState } from 'react'
import { packages, formatINR } from '../data/packages.js'
import { FIELD_ORDER, validateField, validateAll, addDays, todayISO } from '../lib/validate.js'
import { buildNotification } from '../lib/inquiry.js'
import { submitInquiry } from '../lib/submit.js'
import EmailPreview from './EmailPreview.jsx'
import { ArrowRight, Info, Minus, Plus } from './icons.jsx'

const EMPTY = {
  name: '',
  phone: '',
  email: '',
  destination: '',
  destinationOther: '',
  departDate: '',
  returnDate: '',
  travellers: '2',
  notes: '',
  website: ''
}

const IDS = {
  name: 'f-name',
  phone: 'f-phone',
  email: 'f-email',
  destination: 'f-destination',
  destinationOther: 'f-destination-other',
  departDate: 'f-depart',
  returnDate: 'f-return',
  travellers: 'f-travellers',
  notes: 'f-notes'
}

function Field({ id, label, error, hint, className = '', children }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="label">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-err`} className="mt-1.5 text-[12.5px] leading-[1.45] text-err">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-[12px] leading-[1.45] text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

export default function EnquiryForm({ formSeed }) {
  const [fields, setFields] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [status, setStatus] = useState('idle') // idle | submitting | done
  const [result, setResult] = useState(null)
  const [submitError, setSubmitError] = useState('')
  const [pulse, setPulse] = useState(0)
  const resultHeadingRef = useRef(null)

  const selectedPkg = useMemo(() => packages.find((p) => p.id === fields.destination), [fields.destination])
  const destIsOther = fields.destination === 'other'
  const minDate = todayISO()

  // Pre-fill from the quick finder, a package card or the private-itinerary band.
  useEffect(() => {
    if (!formSeed) return
    setFields((prev) => {
      const next = { ...prev }
      if (formSeed.destinationId) next.destination = formSeed.destinationId
      if (formSeed.travellers) next.travellers = String(formSeed.travellers)
      if (formSeed.month) {
        const pkg = packages.find((p) => p.id === formSeed.destinationId)
        const nights = pkg ? pkg.nights : 6
        const depart = `${formSeed.month}-10`
        next.departDate = depart
        next.returnDate = addDays(depart, nights)
      }
      return next
    })
    setErrors({})
    setTouched({})
    setStatus('idle')
    setResult(null)
    setSubmitError('')
    setPulse((p) => p + 1)

    if (formSeed.destinationId === 'other') {
      window.setTimeout(() => document.getElementById('f-destination-other')?.focus({ preventScroll: true }), 700)
    }
  }, [formSeed])

  function setField(name, value) {
    const next = { ...fields, [name]: value }
    setFields(next)

    if (touched[name] || errors[name]) {
      setErrors((e) => ({ ...e, [name]: validateField(name, next) }))
    }
    if (name === 'destination' && (touched.destinationOther || errors.destinationOther)) {
      setErrors((e) => ({ ...e, destinationOther: validateField('destinationOther', next) }))
    }
    if (name === 'destination' && value !== 'other' && errors.destinationOther) {
      setErrors((e) => ({ ...e, destinationOther: '' }))
    }
    if (name === 'departDate' && (touched.returnDate || errors.returnDate)) {
      setErrors((e) => ({ ...e, returnDate: validateField('returnDate', next) }))
    }
  }

  function blur(name) {
    setTouched((t) => (t[name] ? t : { ...t, [name]: true }))
    setErrors((e) => ({ ...e, [name]: validateField(name, fields) }))
  }

  function bumpTravellers(delta) {
    const current = Number(fields.travellers) || 1
    const next = Math.min(20, Math.max(1, current + delta))
    setTouched((t) => ({ ...t, travellers: true }))
    setField('travellers', String(next))
  }

  function resetForm() {
    setFields(EMPTY)
    setErrors({})
    setTouched({})
    setResult(null)
    setSubmitError('')
    setStatus('idle')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitError('')

    // Honeypot: a real visitor never fills this hidden field.
    if (fields.website) return

    const errs = validateAll(fields)
    setErrors(errs)
    setTouched(Object.fromEntries(FIELD_ORDER.map((n) => [n, true])))

    const firstInvalid = FIELD_ORDER.find((n) => errs[n])
    if (firstInvalid) {
      document.getElementById(IDS[firstInvalid])?.focus()
      return
    }

    const config = window.KESTREL_CONFIG || {}
    setStatus('submitting')

    try {
      if (config.demoMode !== false) {
        await new Promise((resolve) => window.setTimeout(resolve, 650))
        const notification = buildNotification(fields, packages, new Date())
        setResult({ mode: 'demo', notification })
        setStatus('done')
        window.setTimeout(() => resultHeadingRef.current?.focus({ preventScroll: false }), 60)
      } else {
        const data = await submitInquiry(fields, packages)
        const notification = buildNotification(fields, packages, new Date())
        setResult({
          mode: 'live',
          notification,
          reference: (data && data.reference) || notification.reference
        })
        setStatus('done')
        window.setTimeout(() => resultHeadingRef.current?.focus({ preventScroll: false }), 60)
      }
    } catch (err) {
      setStatus('idle')
      setSubmitError(err.message || 'Something went wrong. Please try again, or email us directly.')
    }
  }

  if (status === 'done' && result) {
    const isDemo = result.mode === 'demo'
    return (
      <div className="p-5 text-ink sm:p-8 md:p-10" data-testid="enquiry-result">
        <p className="eyebrow text-clay">{isDemo ? 'Demo mode · Nothing was sent' : 'Enquiry sent'}</p>
        <h3
          ref={resultHeadingRef}
          tabIndex={-1}
          className="mt-3 max-w-[22ch] font-serif text-[30px] leading-[1.05] text-ink outline-none sm:text-[34px]"
        >
          {isDemo ? 'This is the email Kestrel’s office would receive.' : 'Thank you — your enquiry is on its way.'}
        </h3>
        <p className="mt-3 max-w-[58ch] text-[14.5px] leading-[1.65] text-ink-soft">
          {isDemo ? (
            <>
              This is a static demo, so the form did not send or save anything. On the live server the same submission
              is posted to{' '}
              <code className="rounded-[2px] bg-paper-2 px-1.5 py-0.5 text-[12.5px] text-ink">php/send-inquiry.php</code>
              , which emails the notification below to <span className="text-ink">enquiries@kestreltravel.in</span>.
            </>
          ) : (
            <>
              The notification below has been emailed to enquiries@kestreltravel.in. Your reference is{' '}
              <span className="tabular-nums text-ink">{result.reference}</span>.
            </>
          )}
        </p>

        <EmailPreview n={result.notification} mode={result.mode} reference={result.reference} />

        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <button
            type="button"
            onClick={() => {
              setStatus('idle')
              setResult(null)
            }}
            className="btn btn-line h-11 px-5 text-[13px]"
          >
            Edit this enquiry
          </button>
          <button type="button" onClick={resetForm} className="link-arrow text-[13.5px]">
            Start a new enquiry <ArrowRight size={14} />
          </button>
        </div>
      </div>
    )
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="relative p-5 text-ink sm:p-8 md:p-10" data-testid="enquiry-form">
      <div className="flex items-start gap-3 border border-clay/30 bg-clay-tint/60 px-4 py-3.5">
        <Info size={16} className="mt-0.5 shrink-0 text-clay" />
        <p className="text-[12.5px] leading-[1.6] text-ink-soft">
          <strong className="font-medium text-ink">Demo mode.</strong> This form does not send or store anything.
          Submit it to see the exact email notification the Kestrel office would receive. On a live PHP host,{' '}
          <code className="text-[12px] text-ink">php/send-inquiry.php</code> sends it.
        </p>
      </div>

      <div className="mt-7 flex items-baseline justify-between gap-4 border-b border-line pb-4">
        <h3 className="font-serif text-[28px] leading-none text-ink">Enquiry form</h3>
        <span className="text-[12px] text-muted">
          <span className="text-clay">*</span> Required
        </span>
      </div>

      {selectedPkg && (
        <p className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-[13px] text-ink-soft" data-testid="enquiry-context">
          <span className="text-clay">Enquiring about</span>
          <span className="font-medium text-ink">{selectedPkg.title}</span>
          <span className="text-muted">
            · {selectedPkg.days} days / {selectedPkg.nights} nights · from {formatINR(selectedPkg.price)} per person
          </span>
        </p>
      )}

      <div className="mt-6 grid gap-x-5 gap-y-5 sm:grid-cols-2">
        <Field id="f-name" label="Full name *" error={touched.name && errors.name}>
          <input
            id="f-name"
            name="name"
            type="text"
            autoComplete="name"
            className="input"
            placeholder="Ananya Sen"
            value={fields.name}
            onChange={(e) => setField('name', e.target.value)}
            onBlur={() => blur('name')}
            aria-required="true"
            aria-invalid={touched.name && errors.name ? 'true' : undefined}
            aria-describedby={touched.name && errors.name ? 'f-name-err' : undefined}
          />
        </Field>

        <Field
          id="f-phone"
          label="Phone number *"
          error={touched.phone && errors.phone}
          hint="Include the country code if you are outside India."
        >
          <input
            id="f-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            className="input tabular-nums"
            placeholder="+91 98300 00000"
            value={fields.phone}
            onChange={(e) => setField('phone', e.target.value)}
            onBlur={() => blur('phone')}
            aria-required="true"
            aria-invalid={touched.phone && errors.phone ? 'true' : undefined}
            aria-describedby={touched.phone && errors.phone ? 'f-phone-err' : 'f-phone-hint'}
          />
        </Field>

        <Field id="f-email" label="Email *" error={touched.email && errors.email}>
          <input
            id="f-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            className="input"
            placeholder="you@example.com"
            value={fields.email}
            onChange={(e) => setField('email', e.target.value)}
            onBlur={() => blur('email')}
            aria-required="true"
            aria-invalid={touched.email && errors.email ? 'true' : undefined}
            aria-describedby={touched.email && errors.email ? 'f-email-err' : undefined}
          />
        </Field>

        <div key={pulse} className={pulse ? 'field-pulse rounded-[2px]' : ''}>
          <Field id="f-destination" label="Preferred destination *" error={touched.destination && errors.destination}>
            <select
              id="f-destination"
              name="destination"
              className="input select"
              value={fields.destination}
              onChange={(e) => setField('destination', e.target.value)}
              onBlur={() => blur('destination')}
              aria-required="true"
              aria-invalid={touched.destination && errors.destination ? 'true' : undefined}
              aria-describedby={touched.destination && errors.destination ? 'f-destination-err' : undefined}
            >
              <option value="" disabled>
                Select a destination
              </option>
              {packages.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.short} — {p.title}
                </option>
              ))}
              <option value="unsure">Not sure yet — help me choose</option>
              <option value="other">Somewhere else…</option>
            </select>
          </Field>
        </div>

        {destIsOther && (
          <Field
            id="f-destination-other"
            label="Where are you thinking of? *"
            error={touched.destinationOther && errors.destinationOther}
            className="sm:col-span-2"
          >
            <input
              id="f-destination-other"
              name="destination_other"
              type="text"
              className="input"
              placeholder="Country, city or route — e.g. Vietnam, 10 nights"
              maxLength={120}
              value={fields.destinationOther}
              onChange={(e) => setField('destinationOther', e.target.value)}
              onBlur={() => blur('destinationOther')}
              aria-required="true"
              aria-invalid={touched.destinationOther && errors.destinationOther ? 'true' : undefined}
              aria-describedby={touched.destinationOther && errors.destinationOther ? 'f-destination-other-err' : undefined}
            />
          </Field>
        )}

        <Field id="f-depart" label="Departure date *" error={touched.departDate && errors.departDate}>
          <input
            id="f-depart"
            name="depart_date"
            type="date"
            className="input tabular-nums"
            min={minDate}
            value={fields.departDate}
            onChange={(e) => setField('departDate', e.target.value)}
            onBlur={() => blur('departDate')}
            aria-required="true"
            aria-invalid={touched.departDate && errors.departDate ? 'true' : undefined}
            aria-describedby={touched.departDate && errors.departDate ? 'f-depart-err' : undefined}
          />
        </Field>

        <Field id="f-return" label="Return date *" error={touched.returnDate && errors.returnDate}>
          <input
            id="f-return"
            name="return_date"
            type="date"
            className="input tabular-nums"
            min={fields.departDate || minDate}
            value={fields.returnDate}
            onChange={(e) => setField('returnDate', e.target.value)}
            onBlur={() => blur('returnDate')}
            aria-required="true"
            aria-invalid={touched.returnDate && errors.returnDate ? 'true' : undefined}
            aria-describedby={touched.returnDate && errors.returnDate ? 'f-return-err' : undefined}
          />
        </Field>

        <Field
          id="f-travellers"
          label="Number of travellers *"
          error={touched.travellers && errors.travellers}
          hint="Children under 12 count as travellers."
        >
          <div className="flex h-12 items-stretch overflow-hidden rounded-[2px] border border-line bg-[#fcfbf8]">
            <button
              type="button"
              onClick={() => bumpTravellers(-1)}
              aria-label="Decrease travellers"
              disabled={Number(fields.travellers) <= 1}
              className="inline-flex w-12 shrink-0 items-center justify-center text-ink-soft transition-colors hover:bg-paper-2 hover:text-ink disabled:opacity-35"
            >
              <Minus />
            </button>
            <input
              id="f-travellers"
              name="travellers"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              className="w-full min-w-0 border-x border-line bg-transparent text-center text-[15px] tabular-nums outline-none"
              value={fields.travellers}
              onChange={(e) => setField('travellers', e.target.value.replace(/[^\d]/g, '').slice(0, 2))}
              onBlur={() => blur('travellers')}
              aria-required="true"
              aria-invalid={touched.travellers && errors.travellers ? 'true' : undefined}
              aria-describedby={touched.travellers && errors.travellers ? 'f-travellers-err' : 'f-travellers-hint'}
            />
            <button
              type="button"
              onClick={() => bumpTravellers(1)}
              aria-label="Increase travellers"
              disabled={Number(fields.travellers) >= 20}
              className="inline-flex w-12 shrink-0 items-center justify-center text-ink-soft transition-colors hover:bg-paper-2 hover:text-ink disabled:opacity-35"
            >
              <Plus />
            </button>
          </div>
        </Field>

        <Field
          id="f-notes"
          label="Notes (optional)"
          error={touched.notes && errors.notes}
          className="sm:col-span-2"
        >
          <textarea
            id="f-notes"
            name="notes"
            rows={3}
            maxLength={800}
            className="input"
            placeholder="Anything we should know — budget per head, hotel preference, senior travellers, a celebration…"
            value={fields.notes}
            onChange={(e) => setField('notes', e.target.value)}
            onBlur={() => blur('notes')}
            aria-invalid={touched.notes && errors.notes ? 'true' : undefined}
            aria-describedby={touched.notes && errors.notes ? 'f-notes-err' : undefined}
          />
        </Field>
      </div>

      {/* Honeypot — hidden from people and assistive tech; bots fill it in. */}
      <div className="pointer-events-none absolute -left-[9999px] top-0 h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor="f-website">Website</label>
        <input
          id="f-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={fields.website}
          onChange={(e) => setField('website', e.target.value)}
        />
      </div>

      <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={status === 'submitting'}
          className="btn btn-clay h-12 w-full px-7 disabled:cursor-wait disabled:opacity-70 sm:w-auto"
          data-testid="submit-enquiry"
        >
          {status === 'submitting' ? 'Checking your details…' : 'Send enquiry'}
          {status !== 'submitting' && <ArrowRight />}
        </button>
        <p className="text-[12.5px] leading-[1.5] text-muted sm:max-w-[24ch] sm:text-right">
          We reply within one working day. No payment is taken on this form.
        </p>
      </div>

      {submitError && (
        <p role="alert" className="mt-4 border border-err/30 bg-err/5 px-4 py-3 text-[13px] text-err">
          {submitError}
        </p>
      )}

      <p className="mt-4 text-[12px] leading-[1.6] text-muted">
        By sending this you agree that Kestrel Travel may email or call you about this trip only. We do not sell or
        share your details.
      </p>
    </form>
  )
}
