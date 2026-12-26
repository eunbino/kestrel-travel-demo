// Client-side validation for the enquiry form. The PHP endpoint runs the same
// rules again — never trust the browser alone.

export const FIELD_ORDER = [
  'name',
  'phone',
  'email',
  'destination',
  'destinationOther',
  'departDate',
  'returnDate',
  'travellers',
  'notes'
]

export function todayISO() {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

export function addDays(iso, days) {
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d + days))
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0')
  const dd = String(dt.getUTCDate()).padStart(2, '0')
  return `${dt.getUTCFullYear()}-${mm}-${dd}`
}

export function daysBetween(fromISO, toISO) {
  const [y1, m1, d1] = fromISO.split('-').map(Number)
  const [y2, m2, d2] = toISO.split('-').map(Number)
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000)
}

export function normalisePhone(raw) {
  return String(raw || '').replace(/[\s\-().]/g, '')
}

export function validateField(name, fields) {
  const value = fields[name] ?? ''

  switch (name) {
    case 'name': {
      const v = String(value).trim()
      if (!v) return 'Please enter your full name.'
      if (v.length < 2) return 'That looks too short — please enter your full name.'
      if (v.length > 80) return 'Please keep your name under 80 characters.'
      return ''
    }
    case 'phone': {
      const v = normalisePhone(value)
      if (!v) return 'Please enter a phone number we can reach you on.'
      if (!/^\+?\d{10,15}$/.test(v)) return 'Enter a valid number with country code, e.g. +91 98300 00000.'
      return ''
    }
    case 'email': {
      const v = String(value).trim()
      if (!v) return 'Please enter your email address.'
      if (v.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'That email address doesn’t look right. Check for typos.'
      return ''
    }
    case 'destination': {
      if (!value) return 'Choose a destination, or pick “Not sure yet”.'
      return ''
    }
    case 'destinationOther': {
      if (fields.destination !== 'other') return ''
      const v = String(value).trim()
      if (v.length < 2) return 'Tell us the place or country you have in mind.'
      if (v.length > 120) return 'Please keep this under 120 characters.'
      return ''
    }
    case 'departDate': {
      if (!value) return 'Choose a departure date.'
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return 'Use the date picker to choose a date.'
      if (value < todayISO()) return 'Choose a date from today onwards.'
      return ''
    }
    case 'returnDate': {
      if (!value) return 'Choose a return date.'
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return 'Use the date picker to choose a date.'
      if (fields.departDate && value <= fields.departDate) return 'The return date must be after departure.'
      if (fields.departDate && daysBetween(fields.departDate, value) > 90) return 'For trips over 90 days, mention it in the notes and we’ll plan it separately.'
      return ''
    }
    case 'travellers': {
      const n = Number(value)
      if (!value || !Number.isInteger(n)) return 'How many people are travelling?'
      if (n < 1) return 'At least one traveller, please.'
      if (n > 20) return 'For more than 20 people, add a note and we’ll call you.'
      return ''
    }
    case 'notes': {
      if (String(value).length > 800) return 'Please keep notes under 800 characters.'
      return ''
    }
    default:
      return ''
  }
}

export function validateAll(fields) {
  const errors = {}
  for (const name of FIELD_ORDER) {
    const msg = validateField(name, fields)
    if (msg) errors[name] = msg
  }
  return errors
}
