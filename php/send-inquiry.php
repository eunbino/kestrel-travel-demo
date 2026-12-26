<?php
declare(strict_types=1);

/**
 * Kestrel Travel Co. — enquiry endpoint
 * -----------------------------------------------------------------------------
 * Receives the website enquiry form (POST, form-data or JSON), validates it on
 * the server and emails the office inbox — HTML part + plain-text alternative.
 *
 *   GET  ?action=token   →  { "ok": true, "token": "…" }   CSRF token (session cookie)
 *   POST                 →  { "ok": true, "reference": "KT-…", "message": "…" }
 *                            or { "ok": false, "errors": { field: message } }
 *
 * Requirements : PHP 8.1+, ext-filter. PHPMailer optional, used when USE_SMTP=true
 *                (composer require phpmailer/phpmailer).
 * Configuration: copy .env.example to .env — one level ABOVE php/ (recommended,
 *                outside the web root) or next to this file. Real environment
 *                variables override values from the .env file.
 *
 * Protections  : honeypot field ("website"), session-bound CSRF token, per-IP
 *                rate limit, strict server-side validation, header-injection
 *                guards, no user input in mail headers except a validated
 *                Reply-To address.
 */

header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store, max-age=0');
header('Referrer-Policy: same-origin');

const DESTINATIONS = [
    'kashmir'     => ['Kashmir Valley', 'Srinagar, Gulmarg & Pahalgam', '6 days / 5 nights · Ex-Delhi'],
    'kerala'      => ['Kerala Backwaters', 'Munnar, Thekkady, Alleppey & Marari', '7 days / 6 nights · Ex-Kochi'],
    'ladakh'      => ['Ladakh Road Trip', 'Leh, Nubra, Turtuk & Pangong', '7 days / 6 nights · Ex-Leh'],
    'meghalaya'   => ['Meghalaya', 'Shillong, Cherrapunji, Dawki & Mawlynnong', '5 days / 4 nights · Ex-Guwahati'],
    'bali'        => ['Bali', 'Ubud, Seminyak & Nusa Penida', '6 days / 5 nights · Ex-Kolkata'],
    'japan'       => ['Kyoto & Tokyo', 'Kyoto, Nara, Hakone & Tokyo in autumn', '8 days / 7 nights · Ex-Kolkata'],
    'switzerland' => ['Swiss Alps', 'Lucerne, Interlaken, Jungfraujoch & Zermatt', '8 days / 7 nights · Ex-Kolkata'],
    'turkey'      => ['Cappadocia & Istanbul', 'Istanbul and Göreme', '6 days / 5 nights · Ex-Kolkata'],
    'unsure'      => ['Not sure yet', 'Needs help choosing a route', ''],
    'other'       => ['Somewhere else', '', ''],
];

const MAX_NOTES = 1000;

/* ------------------------------------------------------------------------- */
/* Bootstrap                                                                  */
/* ------------------------------------------------------------------------- */

$config = kestrel_config();
$method = strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));

if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}

kestrel_session_start();

if ($method === 'GET' && ($_GET['action'] ?? '') === 'token') {
    json_out(['ok' => true, 'token' => issue_csrf_token()]);
}

if ($method !== 'POST') {
    json_out(['ok' => false, 'code' => 'method_not_allowed', 'message' => 'Use POST to send an enquiry.'], 405);
}

try {
    handle_post($config);
} catch (Throwable $e) {
    error_log('[kestrel-enquiry] ' . $e->getMessage());
    json_out([
        'ok'      => false,
        'code'    => 'server_error',
        'message' => 'We could not send your enquiry just now. Please email us directly and we will pick it up.',
    ], 500);
}

/* ------------------------------------------------------------------------- */
/* Request handling                                                           */
/* ------------------------------------------------------------------------- */

function handle_post(array $config): void
{
    $input = read_input();

    // 1. Honeypot — a person never fills this off-screen field. Pretend success.
    if (trim((string) ($input['website'] ?? '')) !== '') {
        json_out(['ok' => true, 'reference' => 'KT-000000-0000', 'message' => 'Thank you — your enquiry has been sent.']);
    }

    // 2. CSRF — token issued by GET ?action=token, bound to this session.
    if (filter_var($config['ENFORCE_CSRF'], FILTER_VALIDATE_BOOLEAN) && !verify_csrf($input)) {
        json_out([
            'ok'      => false,
            'code'    => 'csrf',
            'message' => 'Your session expired. Please refresh the page and send the form again.',
        ], 403);
    }

    // 3. Rate limit — per IP address.
    enforce_rate_limit($config);

    // 4. Validation.
    [$data, $errors] = validate_inquiry($input);
    if ($errors !== []) {
        json_out(['ok' => false, 'code' => 'validation', 'message' => reset($errors), 'errors' => $errors], 422);
    }

    // 5. Compose and send.
    $now       = new DateTimeImmutable('now', new DateTimeZone('Asia/Kolkata'));
    $reference = 'KT-' . $now->format('ymd') . '-' . strtoupper(bin2hex(random_bytes(2)));
    $received  = $now->format('d M Y, h:i a') . ' IST';

    $subject = one_line(sprintf(
        'New enquiry — %s — %d %s — %s',
        $data['destination_short'],
        $data['travellers'],
        $data['travellers'] === 1 ? 'traveller' : 'travellers',
        $data['date_range']
    ));

    $html = render_notification_html($data, $config, $subject, $received, $reference);
    $text = render_notification_text($data, $config, $received, $reference);

    send_mail($config, $config['MAIL_TO'], $subject, $html, $text, $data['email']);

    // Optional confirmation to the traveller.
    if (filter_var($config['AUTO_REPLY'], FILTER_VALIDATE_BOOLEAN)) {
        try {
            $replySubject = one_line('We have your enquiry — ' . $data['destination_short'] . ' (' . $reference . ')');
            send_mail(
                $config,
                $data['email'],
                $replySubject,
                render_autoreply_html($data, $config, $reference),
                render_autoreply_text($data, $config, $reference),
                $config['MAIL_TO']
            );
        } catch (Throwable $e) {
            // The office notification already went out; do not fail the request.
            error_log('[kestrel-enquiry] auto-reply failed: ' . $e->getMessage());
        }
    }

    // 6. Rotate the CSRF token and optionally keep a local copy of the lead.
    unset($_SESSION['csrf_token'], $_SESSION['csrf_time']);
    write_log($config, $data, $reference, $received);

    json_out([
        'ok'        => true,
        'reference' => $reference,
        'message'   => 'Thank you — your enquiry has been sent. We reply within one working day.',
    ]);
}

function read_input(): array
{
    $type = (string) ($_SERVER['CONTENT_TYPE'] ?? '');
    if (stripos($type, 'application/json') !== false) {
        $raw  = (string) file_get_contents('php://input');
        $data = json_decode($raw, true);
        return is_array($data) ? $data : [];
    }
    return $_POST;
}

/* ------------------------------------------------------------------------- */
/* CSRF + rate limit                                                          */
/* ------------------------------------------------------------------------- */

function kestrel_session_start(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');

    session_name('kestrel_csrf');
    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => '/',
        'httponly' => true,
        'samesite' => 'Lax',
        'secure'   => $https,
    ]);
    session_start();
}

function issue_csrf_token(): string
{
    $token                  = bin2hex(random_bytes(32));
    $_SESSION['csrf_token'] = $token;
    $_SESSION['csrf_time']  = time();
    return $token;
}

function verify_csrf(array $input): bool
{
    $sent   = $input['csrf_token'] ?? ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
    $stored = (string) ($_SESSION['csrf_token'] ?? '');
    $issued = (int) ($_SESSION['csrf_time'] ?? 0);

    if (!is_string($sent) || $stored === '' || !hash_equals($stored, $sent)) {
        return false;
    }
    return (time() - $issued) <= 7200;
}

function enforce_rate_limit(array $config): void
{
    $max    = max(1, (int) $config['RATE_LIMIT_MAX']);
    $window = max(60, (int) $config['RATE_LIMIT_WINDOW']);
    $ip     = (string) ($_SERVER['REMOTE_ADDR'] ?? 'unknown');
    $key    = hash('sha256', $ip . '|' . $config['MAIL_TO']);
    $file   = rtrim(sys_get_temp_dir(), '/\\') . '/kestrel_rl_' . substr($key, 0, 24) . '.json';
    $now    = time();

    $hits = [];
    if (is_file($file)) {
        $decoded = json_decode((string) file_get_contents($file), true);
        if (is_array($decoded)) {
            $hits = array_values(array_filter($decoded, static fn ($t): bool => is_int($t) && $t > $now - $window));
        }
    }

    if (count($hits) >= $max) {
        $retry = max(1, min($hits) + $window - $now);
        header('Retry-After: ' . $retry);
        json_out([
            'ok'      => false,
            'code'    => 'rate_limited',
            'message' => 'Too many enquiries from this connection. Please try again in a few minutes or email us directly.',
        ], 429);
    }

    $hits[] = $now;
    @file_put_contents($file, json_encode($hits), LOCK_EX);
}

/* ------------------------------------------------------------------------- */
/* Validation                                                                 */
/* ------------------------------------------------------------------------- */

/**
 * @return array{0: array<string, mixed>, 1: array<string, string>}
 */
function validate_inquiry(array $in): array
{
    $errors = [];

    // --- Name ---------------------------------------------------------------
    $name = one_line((string) ($in['name'] ?? ''));
    if ($name === '' || mb_strlen($name) < 2) {
        $errors['name'] = 'Please enter your full name.';
    } elseif (mb_strlen($name) > 80 || !preg_match("/^[\p{L}\p{M}][\p{L}\p{M}.'’\- ]{1,79}$/u", $name)) {
        $errors['name'] = 'Please enter your name using letters only (up to 80 characters).';
    }

    // --- Phone --------------------------------------------------------------
    $phoneRaw = (string) ($in['phone'] ?? '');
    $phone    = preg_replace('/[\s\-().]/', '', $phoneRaw) ?? '';
    if ($phone === '') {
        $errors['phone'] = 'Please enter a phone number we can reach you on.';
    } elseif (!preg_match('/^\+?\d{10,15}$/', $phone)) {
        $errors['phone'] = 'Enter a valid number with country code, e.g. +91 98300 00000.';
    }

    // --- Email --------------------------------------------------------------
    $email = trim((string) ($in['email'] ?? ''));
    if ($email === '') {
        $errors['email'] = 'Please enter your email address.';
    } elseif (preg_match('/[\r\n]/', $email) || strlen($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors['email'] = 'That email address doesn’t look right. Check for typos.';
    }

    // --- Destination --------------------------------------------------------
    $destination = (string) ($in['destination'] ?? '');
    if ($destination === '' || !array_key_exists($destination, DESTINATIONS)) {
        $errors['destination'] = 'Choose a destination, or pick “Not sure yet”.';
    }

    $otherRaw = one_line((string) ($in['destination_other'] ?? ''));
    if ($destination === 'other') {
        if (mb_strlen($otherRaw) < 2) {
            $errors['destination_other'] = 'Tell us the place or country you have in mind.';
        } elseif (mb_strlen($otherRaw) > 120) {
            $errors['destination_other'] = 'Please keep this under 120 characters.';
        }
    }

    // --- Dates --------------------------------------------------------------
    $today   = (new DateTimeImmutable('now', new DateTimeZone('Asia/Kolkata')))->format('Y-m-d');
    $depart  = parse_ymd((string) ($in['depart_date'] ?? ''));
    $return  = parse_ymd((string) ($in['return_date'] ?? ''));

    if ($depart === null) {
        $errors['depart_date'] = 'Choose a departure date.';
    } elseif ($depart->format('Y-m-d') < $today) {
        $errors['depart_date'] = 'Choose a date from today onwards.';
    }

    $nights = 0;
    if ($return === null) {
        $errors['return_date'] = 'Choose a return date.';
    } elseif ($depart !== null) {
        $nights = (int) $depart->diff($return)->format('%r%a');
        if ($nights <= 0) {
            $errors['return_date'] = 'The return date must be after departure.';
        } elseif ($nights > 90) {
            $errors['return_date'] = 'For trips over 90 days, mention it in the notes and we’ll plan it separately.';
        }
    }

    // --- Travellers ---------------------------------------------------------
    $travellersRaw = (string) ($in['travellers'] ?? '');
    $travellers    = filter_var($travellersRaw, FILTER_VALIDATE_INT);
    if ($travellers === false || $travellers < 1) {
        $errors['travellers'] = 'How many people are travelling?';
    } elseif ($travellers > 20) {
        $errors['travellers'] = 'For more than 20 people, add a note and we’ll call you.';
    }

    // --- Notes --------------------------------------------------------------
    $notes = str_replace(["\r\n", "\r"], "\n", (string) ($in['notes'] ?? ''));
    $notes = str_replace("\0", '', trim($notes));
    if (mb_strlen($notes) > MAX_NOTES) {
        $errors['notes'] = 'Please keep notes under ' . MAX_NOTES . ' characters.';
    }

    if ($errors !== []) {
        return [[], $errors];
    }

    $short = DESTINATIONS[$destination][0];
    $title = DESTINATIONS[$destination][1];
    if ($destination === 'other') {
        $short = $otherRaw;
        $title = 'Somewhere else — ' . $otherRaw;
    } elseif ($destination === 'unsure') {
        $title = 'Not sure yet — needs help choosing';
    } else {
        $title .= ' (' . DESTINATIONS[$destination][2] . ')';
    }

    $data = [
        'name'              => $name,
        'phone'             => $phoneRaw,
        'phone_clean'       => $phone,
        'email'             => $email,
        'destination'       => $destination,
        'destination_short' => $short,
        'destination_title' => $title,
        'depart_date'       => $depart->format('Y-m-d'),
        'return_date'       => $return->format('Y-m-d'),
        'nights'            => $nights,
        'date_range'        => format_range($depart, $return),
        'travellers'        => $travellers,
        'notes'             => $notes,
    ];

    return [$data, []];
}

function parse_ymd(string $value): ?DateTimeImmutable
{
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $value)) {
        return null;
    }
    $d = DateTimeImmutable::createFromFormat('!Y-m-d', $value, new DateTimeZone('Asia/Kolkata'));
    if ($d === false || $d->format('Y-m-d') !== $value) {
        return null;
    }
    return $d;
}

function format_range(DateTimeImmutable $from, DateTimeImmutable $to): string
{
    if ($from->format('Y-m') === $to->format('Y-m')) {
        return $from->format('j') . '–' . $to->format('j M Y');
    }
    if ($from->format('Y') === $to->format('Y')) {
        return $from->format('j M') . ' – ' . $to->format('j M Y');
    }
    return $from->format('j M Y') . ' – ' . $to->format('j M Y');
}

/** Collapse anything that could break a header or a single line. */
function one_line(string $value): string
{
    $value = str_replace(["\r", "\n", "\t", "\0"], ' ', $value);
    $value = preg_replace('/\s+/u', ' ', $value) ?? $value;
    return trim($value);
}

/* ------------------------------------------------------------------------- */
/* Email bodies                                                               */
/* ------------------------------------------------------------------------- */

function render_notification_html(array $d, array $config, string $subject, string $received, string $reference): string
{
    $e = static fn (string $v): string => htmlspecialchars($v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');

    $rows = [
        'Name'                  => $d['name'],
        'Phone'                 => $d['phone'],
        'Email'                 => $d['email'],
        'Preferred destination' => $d['destination_title'],
        'Travel dates'          => fmt_date($d['depart_date']) . ' → ' . fmt_date($d['return_date']) . ' · ' . $d['nights'] . ($d['nights'] === 1 ? ' night' : ' nights'),
        'Number of travellers'  => (string) $d['travellers'],
        'Notes'                 => $d['notes'] !== '' ? $d['notes'] : '—',
        'Received'              => $received,
    ];

    $rowsHtml = '';
    foreach ($rows as $label => $value) {
        $rowsHtml .= '<tr>'
            . '<th align="left" valign="top" style="padding:10px 16px 10px 0;border-bottom:1px solid #e6e1d6;font-size:11px;line-height:16px;letter-spacing:.08em;text-transform:uppercase;color:#6a747b;font-weight:400;width:168px;">' . $e($label) . '</th>'
            . '<td valign="top" style="padding:10px 0;border-bottom:1px solid #e6e1d6;font-size:14px;line-height:22px;color:#14212b;">' . nl2br($e($value)) . '</td>'
            . '</tr>';
    }

    $titleHtml    = $e($subject);
    $brand        = $e($config['MAIL_FROM_NAME']);
    $toEmail      = $e($config['MAIL_TO']);
    $nameHtml     = $e($d['name']);
    $emailHtml    = $e($d['email']);
    $refHtml      = $e($reference);

    return <<<HTML
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{$titleHtml}</title>
</head>
<body style="margin:0;padding:0;background:#f6f4ef;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f6f4ef;">
  <tr>
    <td align="center" style="padding:28px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:620px;background:#fcfbf8;border:1px solid #d9d2c4;">
        <tr>
          <td style="padding:22px 28px 14px 28px;border-bottom:2px solid #a8573a;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="font-family:Georgia,'Times New Roman',serif;font-size:24px;line-height:24px;color:#14212b;">Kestrel</td>
                <td align="right" style="font-family:Arial,Helvetica,sans-serif;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:#6a747b;">New website enquiry</td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:22px 28px 6px 28px;">
            <p style="margin:0 0 14px 0;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:24px;color:#14212b;">
              A new enquiry has come in through the website form. Reply to this email to answer {$nameHtml} directly.
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding:0 28px 6px 28px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif;">
              {$rowsHtml}
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:16px 28px 24px 28px;">
            <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:19px;color:#6a747b;">
              Reply-To is set to {$emailHtml}. Enquiry reference: <span style="color:#3d4a53;">{$refHtml}</span>.<br>
              Sent automatically by the website enquiry form to {$toEmail}. Please reply within one working day.
            </p>
          </td>
        </tr>
      </table>
      <p style="margin:14px 0 0 0;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:17px;color:#96a0a6;">{$brand} · website enquiry notification</p>
    </td>
  </tr>
</table>
</body>
</html>
HTML;
}

function render_notification_text(array $d, array $config, string $received, string $reference): string
{
    $lines = [
        'NEW WEBSITE ENQUIRY — ' . $config['MAIL_FROM_NAME'],
        '--------------------------------------',
        'Name:                  ' . $d['name'],
        'Phone:                 ' . $d['phone'],
        'Email:                 ' . $d['email'],
        'Preferred destination: ' . $d['destination_title'],
        'Travel dates:          ' . fmt_date($d['depart_date']) . ' to ' . fmt_date($d['return_date'])
            . ' (' . $d['nights'] . ($d['nights'] === 1 ? ' night' : ' nights') . ')',
        'Travellers:            ' . $d['travellers'],
        'Notes:                 ' . ($d['notes'] !== '' ? $d['notes'] : '-'),
        '',
        'Received:  ' . $received,
        'Reference: ' . $reference,
        '',
        'Reply to this email to answer ' . $d['name'] . ' directly at ' . $d['email'] . '.',
    ];
    return implode("\n", $lines);
}

function render_autoreply_html(array $d, array $config, string $reference): string
{
    $e        = static fn (string $v): string => htmlspecialchars($v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    $first    = $e(explode(' ', $d['name'])[0]);
    $toName   = $e($config['MAIL_FROM_NAME']);
    $dest     = $e($d['destination_short']);
    $range    = $e($d['date_range']);
    $travWord = $e($d['travellers'] === 1 ? 'traveller' : 'travellers');
    $travNum  = (int) $d['travellers'];
    $refHtml  = $e($reference);

    return <<<HTML
<!doctype html>
<html lang="en">
<body style="margin:0;padding:0;background:#f6f4ef;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f6f4ef;">
    <tr>
      <td align="center" style="padding:28px 16px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background:#fcfbf8;border:1px solid #d9d2c4;">
          <tr><td style="padding:24px 28px 0 28px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:24px;color:#14212b;">
            <p style="margin:0 0 14px 0;">Dear {$first},</p>
            <p style="margin:0 0 14px 0;">Thank you for your enquiry about <strong>{$dest}</strong> ({$range}, {$travNum} {$travWord}).</p>
            <p style="margin:0 0 14px 0;">A trip manager will reply within one working day with two or three stay options and a full price. Your reference is <strong>{$refHtml}</strong>.</p>
            <p style="margin:0 0 22px 0;">If anything is urgent, reply to this email or message us on WhatsApp.</p>
            <p style="margin:0 0 24px 0;">{$toName}</p>
          </td></tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
HTML;
}

function render_autoreply_text(array $d, array $config, string $reference): string
{
    $first = explode(' ', $d['name'])[0];
    return implode("\n", [
        'Dear ' . $first . ',',
        '',
        'Thank you for your enquiry about ' . $d['destination_short'] . ' ('
            . $d['date_range'] . ', ' . $d['travellers'] . ' ' . ($d['travellers'] === 1 ? 'traveller' : 'travellers') . ').',
        '',
        'A trip manager will reply within one working day with two or three stay options and a full price.',
        'Your reference is ' . $reference . '.',
        '',
        'If anything is urgent, reply to this email or message us on WhatsApp.',
        '',
        $config['MAIL_FROM_NAME'],
    ]);
}

function fmt_date(string $ymd): string
{
    $d = parse_ymd($ymd);
    return $d === null ? $ymd : $d->format('j M Y');
}

/* ------------------------------------------------------------------------- */
/* Sending                                                                    */
/* ------------------------------------------------------------------------- */

function send_mail(array $config, string $to, string $subject, string $html, string $text, string $replyTo): void
{
    if (!filter_var($to, FILTER_VALIDATE_EMAIL)) {
        throw new RuntimeException('MAIL_TO is not a valid email address.');
    }

    $from     = filter_var($config['MAIL_FROM'], FILTER_VALIDATE_EMAIL) ? $config['MAIL_FROM'] : $to;
    $fromName = one_line($config['MAIL_FROM_NAME']);
    $subject  = one_line($subject);
    $replyTo  = filter_var($replyTo, FILTER_VALIDATE_EMAIL) ? $replyTo : null;

    $useSmtp = filter_var($config['USE_SMTP'], FILTER_VALIDATE_BOOLEAN);
    $autoload = dirname(__DIR__) . '/vendor/autoload.php';

    if ($useSmtp && is_file($autoload)) {
        require_once $autoload;
        if (class_exists(\PHPMailer\PHPMailer\PHPMailer::class)) {
            send_with_phpmailer($config, $from, $fromName, $to, $subject, $html, $text, $replyTo);
            return;
        }
    }

    send_with_mail($from, $fromName, $to, $subject, $html, $text, $replyTo);
}

function send_with_phpmailer(array $config, string $from, string $fromName, string $to, string $subject, string $html, string $text, ?string $replyTo): void
{
    $mail = new \PHPMailer\PHPMailer\PHPMailer(true);
    $mail->isSMTP();
    $mail->Host       = $config['SMTP_HOST'];
    $mail->Port       = (int) $config['SMTP_PORT'];
    $mail->SMTPAuth   = $config['SMTP_USER'] !== '';
    $mail->Username   = $config['SMTP_USER'];
    $mail->Password   = $config['SMTP_PASS'];

    $secure = strtolower($config['SMTP_SECURE']);
    if ($secure === 'ssl' || $secure === 'smtps') {
        $mail->SMTPSecure = \PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_SMTPS;
    } elseif ($secure === 'tls' || $secure === 'starttls') {
        $mail->SMTPSecure = \PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_STARTTLS;
    }

    $mail->CharSet = 'UTF-8';
    $mail->setFrom($from, $fromName);
    $mail->addAddress($to, one_line($config['MAIL_TO_NAME']));
    if ($replyTo !== null) {
        $mail->addReplyTo($replyTo);
    }
    $mail->Subject = $subject;
    $mail->isHTML(true);
    $mail->Body    = $html;
    $mail->AltBody = $text;
    $mail->send();
}

function send_with_mail(string $from, string $fromName, string $to, string $subject, string $html, string $text, ?string $replyTo): void
{
    $boundary = '=_kestrel_' . bin2hex(random_bytes(8));

    $headers = [
        'MIME-Version: 1.0',
        'From: ' . mb_encode_mimeheader($fromName, 'UTF-8') . ' <' . $from . '>',
        'Content-Type: multipart/alternative; boundary="' . $boundary . '"',
        'X-Mailer: Kestrel-Enquiry/1.0',
    ];
    if ($replyTo !== null) {
        $headers[] = 'Reply-To: ' . $replyTo;
    }

    $body = "--{$boundary}\r\n"
        . "Content-Type: text/plain; charset=UTF-8\r\n"
        . "Content-Transfer-Encoding: base64\r\n\r\n"
        . chunk_split(base64_encode($text), 76, "\r\n") . "\r\n"
        . "--{$boundary}\r\n"
        . "Content-Type: text/html; charset=UTF-8\r\n"
        . "Content-Transfer-Encoding: base64\r\n\r\n"
        . chunk_split(base64_encode($html), 76, "\r\n") . "\r\n"
        . "--{$boundary}--";

    $ok = mail(
        $to,
        mb_encode_mimeheader($subject, 'UTF-8'),
        $body,
        implode("\r\n", $headers),
        '-f' . $from
    );

    if (!$ok) {
        throw new RuntimeException('mail() returned false — check the local MTA or configure SMTP.');
    }
}

/* ------------------------------------------------------------------------- */
/* Logging + output                                                           */
/* ------------------------------------------------------------------------- */

function write_log(array $config, array $data, string $reference, string $received): void
{
    $path = trim((string) $config['ENQUIRY_LOG']);
    if ($path === '') {
        return;
    }
    $line = json_encode([
        'reference'   => $reference,
        'received'    => $received,
        'name'        => $data['name'],
        'phone'       => $data['phone'],
        'email'       => $data['email'],
        'destination' => $data['destination_title'],
        'depart'      => $data['depart_date'],
        'return'      => $data['return_date'],
        'travellers'  => $data['travellers'],
        'ip'          => hash('sha256', (string) ($_SERVER['REMOTE_ADDR'] ?? '')),
    ], JSON_UNESCAPED_UNICODE) . "\n";

    @file_put_contents($path, $line, FILE_APPEND | LOCK_EX);
    @chmod($path, 0600);
}

function json_out(array $payload, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/* ------------------------------------------------------------------------- */
/* Configuration                                                              */
/* ------------------------------------------------------------------------- */

function kestrel_config(): array
{
    $defaults = [
        'MAIL_TO'          => '',
        'MAIL_TO_NAME'     => '',
        'MAIL_FROM'        => '',
        'MAIL_FROM_NAME'   => 'Kestrel Travel Co.',
        'USE_SMTP'         => 'false',
        'SMTP_HOST'        => '',
        'SMTP_PORT'        => '587',
        'SMTP_USER'        => '',
        'SMTP_PASS'        => '',
        'SMTP_SECURE'      => 'tls',
        'ENFORCE_CSRF'     => 'true',
        'RATE_LIMIT_MAX'   => '5',
        'RATE_LIMIT_WINDOW' => '900',
        'AUTO_REPLY'       => 'false',
        'ENQUIRY_LOG'      => '',
    ];

    $file = load_env_file(dirname(__DIR__) . '/.env') ?? load_env_file(__DIR__ . '/.env') ?? [];

    $config = [];
    foreach ($defaults as $key => $default) {
        $value = getenv($key);
        if ($value === false || $value === '') {
            $value = $file[$key] ?? $default;
        }
        $config[$key] = (string) $value;
    }
    return $config;
}

/** @return array<string, string>|null */
function load_env_file(string $path): ?array
{
    if (!is_file($path) || !is_readable($path)) {
        return null;
    }
    $out = [];
    foreach (file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [] as $line) {
        $line = trim($line);
        if ($line === '' || $line[0] === '#' || !str_contains($line, '=')) {
            continue;
        }
        [$key, $value] = explode('=', $line, 2);
        $key   = trim($key);
        $value = trim($value);
        if (strlen($value) >= 2 && (
            ($value[0] === '"' && str_ends_with($value, '"'))
            || ($value[0] === "'" && str_ends_with($value, "'"))
        )) {
            $value = substr($value, 1, -1);
        }
        $out[$key] = $value;
    }
    return $out;
}
