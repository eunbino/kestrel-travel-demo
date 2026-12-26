// Builds the email-notification preview from the enquiry form values.
// The same shape is produced by php/send-inquiry.php on the live server.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function parts(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return { y, m, d }
}

export function formatDate(iso) {
  if (!iso) return ''
  const { y, m, d } = parts(iso)
  return `${d} ${MONTHS[m - 1]} ${y}`
}

export function formatRange(fromISO, toISO) {
  if (!fromISO || !toISO) return ''
  const a = parts(fromISO)
  const b = parts(toISO)
  if (a.y === b.y && a.m === b.m) return `${a.d}–${b.d} ${MONTHS[a.m - 1]} ${a.y}`
  if (a.y === b.y) return `${a.d} ${MONTHS[a.m - 1]} – ${b.d} ${MONTHS[b.m - 1]} ${a.y}`
  return `${a.d} ${MONTHS[a.m - 1]} ${a.y} – ${b.d} ${MONTHS[b.m - 1]} ${b.y}`
}

export function destinationFull(fields, packageList) {
  if (fields.destination === 'other') return `Somewhere else — ${String(fields.destinationOther).trim()}`
  if (fields.destination === 'unsure') return 'Not sure yet — needs help choosing'
  const pkg = packageList.find((p) => p.id === fields.destination)
  if (!pkg) return 'Not specified'
  return `${pkg.short} — ${pkg.title} (${pkg.days} days / ${pkg.nights} nights, ${pkg.departure})`
}

export function destinationShort(fields) {
  if (fields.destination === 'other') return String(fields.destinationOther).trim() || 'Other destination'
  if (fields.destination === 'unsure') return 'Not sure yet'
  return fields.destinationShort || fields.destination
}

export function istStamp(now) {
  const date = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(now)
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  }).format(now)
  return `${date}, ${time.toLowerCase()} IST`
}

export function makeReference(now) {
  const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: '2-digit', month: '2-digit', day: '2-digit' })
  const stamp = fmt.format(now).replace(/-/g, '')
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let tail = ''
  for (let i = 0; i < 4; i += 1) tail += chars[Math.floor(Math.random() * chars.length)]
  return `KT-${stamp}-${tail}`
}

export function buildNotification(fields, packageList, now = new Date()) {
  const pkg = packageList.find((p) => p.id === fields.destination)
  const shortDest = pkg ? pkg.short : destinationShort(fields)
  const fullDest = destinationFull(fields, packageList)
  const range = formatRange(fields.departDate, fields.returnDate)
  const nights = fields.departDate && fields.returnDate
    ? Math.round((Date.parse(fields.returnDate) - Date.parse(fields.departDate)) / 86400000)
    : 0
  const travellers = Number(fields.travellers)
  const travellerLabel = `${travellers} ${travellers === 1 ? 'traveller' : 'travellers'}`
  const notes = String(fields.notes || '').trim()
  const received = istStamp(now)
  const reference = makeReference(now)
  const firstName = String(fields.name).trim().split(/\s+/)[0]
  const email = String(fields.email).trim()

  const subject = `New enquiry — ${shortDest} — ${travellerLabel} — ${range}`

  const rows = [
    { label: 'Name', value: String(fields.name).trim() },
    { label: 'Phone', value: String(fields.phone).trim() },
    { label: 'Email', value: email },
    { label: 'Preferred destination', value: fullDest },
    { label: 'Travel dates', value: `${formatDate(fields.departDate)} → ${formatDate(fields.returnDate)} · ${nights} ${nights === 1 ? 'night' : 'nights'}` },
    { label: 'Number of travellers', value: travellerLabel },
    { label: 'Notes', value: notes || '—' },
    { label: 'Received', value: received }
  ]

  const plainText = [
    'NEW WEBSITE ENQUIRY — kestreltravel.in',
    '--------------------------------------',
    `Name:                  ${String(fields.name).trim()}`,
    `Phone:                 ${String(fields.phone).trim()}`,
    `Email:                 ${email}`,
    `Preferred destination: ${fullDest}`,
    `Travel dates:          ${formatDate(fields.departDate)} to ${formatDate(fields.returnDate)} (${nights} ${nights === 1 ? 'night' : 'nights'})`,
    `Travellers:            ${travellers}`,
    `Notes:                 ${notes || '-'}`,
    '',
    `Received: ${received}`,
    `Reference: ${reference}`,
    '',
    `Reply to this email to answer ${firstName} directly at ${email}.`
  ].join('\n')

  return {
    from: 'Kestrel Travel Co. <no-reply@kestreltravel.in>',
    to: 'enquiries@kestreltravel.in',
    replyTo: email,
    subject,
    received,
    reference,
    firstName,
    email,
    shortDest,
    rows,
    plainText
  }
}
