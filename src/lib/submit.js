// Posts the enquiry to php/send-inquiry.php on a live PHP host.
// On the GitHub Pages demo this is never called (config.demoMode is true).

function getConfig() {
  return (typeof window !== 'undefined' && window.KESTREL_CONFIG) || {}
}

async function fetchToken(endpoint) {
  const res = await fetch(`${endpoint}?action=token`, {
    method: 'GET',
    credentials: 'same-origin',
    headers: { Accept: 'application/json' }
  })
  if (!res.ok) throw new Error('Could not start a secure session. Please refresh and try again.')
  const data = await res.json()
  if (!data || !data.token) throw new Error('Could not start a secure session. Please refresh and try again.')
  return data.token
}

export async function submitInquiry(fields, packageList) {
  const cfg = getConfig()
  const endpoint = cfg.formEndpoint || 'php/send-inquiry.php'
  const pkg = packageList.find((p) => p.id === fields.destination)

  const body = new FormData()
  body.append('name', fields.name.trim())
  body.append('phone', fields.phone.trim())
  body.append('email', fields.email.trim())
  body.append('destination', fields.destination)
  body.append('destination_short', pkg ? pkg.short : '')
  body.append('destination_other', fields.destination === 'other' ? fields.destinationOther.trim() : '')
  body.append('depart_date', fields.departDate)
  body.append('return_date', fields.returnDate)
  body.append('travellers', String(fields.travellers))
  body.append('notes', fields.notes || '')
  body.append('website', fields.website || '') // honeypot — humans never fill this

  if (cfg.csrf !== false) {
    body.append('csrf_token', await fetchToken(endpoint))
  }

  const res = await fetch(endpoint, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
    body
  })

  let data = null
  try {
    data = await res.json()
  } catch {
    // non-JSON response — fall through to the generic error below
  }

  if (!res.ok || !data || data.ok !== true) {
    const message =
      (data && (data.message || (data.errors && Object.values(data.errors)[0]))) ||
      'We could not send your enquiry just now. Please email enquiries@kestreltravel.in directly.'
    const err = new Error(message)
    err.errors = (data && data.errors) || null
    throw err
  }

  return data
}
