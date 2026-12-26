/*
 * Runtime settings — edit this file on the server; no rebuild needed.
 *
 * demoMode: true   → the enquiry form validates and shows the email-notification preview.
 *                     Nothing is sent or stored. This is what the GitHub Pages demo runs.
 * demoMode: false  → the form posts to formEndpoint (php/send-inquiry.php) and shows the
 *                     server's response. Switch it after uploading dist/ + php/ to a PHP host.
 */
window.KESTREL_CONFIG = {
  demoMode: true,
  formEndpoint: 'php/send-inquiry.php',
  csrf: true,
  phone: '+91 33 4000 0000',
  whatsapp: '919000000000',
  email: 'enquiries@kestreltravel.in'
}
