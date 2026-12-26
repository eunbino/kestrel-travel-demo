export default function EmailPreview({ n, mode, reference }) {
  const ref = reference || n.reference

  return (
    <figure className="mt-6 overflow-hidden border border-line bg-[#fcfbf8]" data-testid="email-preview">
      <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line bg-paper-2 px-4 py-2.5 text-[10.5px] uppercase tracking-[0.16em] text-muted sm:px-5">
        <span>Email notification · HTML + plain text</span>
        <span className="normal-case tracking-normal">{mode === 'demo' ? 'Preview only' : 'Sent'}</span>
      </figcaption>

      <div className="border-b border-line px-4 py-4 text-[13px] leading-[1.7] sm:px-5">
        <dl className="grid grid-cols-[58px_1fr] gap-x-3 gap-y-1 sm:grid-cols-[72px_1fr]">
          <dt className="text-muted">From</dt>
          <dd className="break-words text-ink-soft">{n.from}</dd>
          <dt className="text-muted">To</dt>
          <dd className="text-ink-soft">{n.to}</dd>
          <dt className="text-muted">Reply-To</dt>
          <dd className="break-all text-ink-soft">{n.replyTo}</dd>
          <dt className="text-muted">Subject</dt>
          <dd className="font-medium text-ink" data-testid="email-subject">
            {n.subject}
          </dd>
        </dl>
      </div>

      <div className="px-4 py-5 sm:px-6">
        <div className="flex items-baseline justify-between gap-4 border-b-2 border-clay pb-2.5">
          <span className="font-serif text-[21px] leading-none text-ink">Kestrel</span>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted">New website enquiry</span>
        </div>

        <table className="mt-1 w-full text-[13.5px]">
          <tbody>
            {n.rows.map((r) => (
              <tr key={r.label} className="border-b border-line-soft align-top last:border-b-0">
                <th
                  scope="row"
                  className="w-[120px] py-2.5 pr-4 text-left align-top text-[11px] font-normal uppercase tracking-[0.1em] text-muted sm:w-[168px] sm:text-[11.5px]"
                >
                  {r.label}
                </th>
                <td className="whitespace-pre-line break-words py-2.5 text-ink">{r.value}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="mt-4 text-[12.5px] leading-[1.6] text-muted">
          Reply to this email to answer {n.firstName} directly at <span className="text-ink-soft">{n.email}</span>.
          Enquiry reference: <span className="tabular-nums text-ink-soft">{ref}</span>.
        </p>
      </div>

      <details className="group border-t border-line px-4 py-3 text-[13px] sm:px-5">
        <summary className="cursor-pointer list-none text-[12.5px] text-muted transition-colors hover:text-ink">
          <span className="mr-1.5 inline-block transition-transform group-open:rotate-90" aria-hidden="true">
            ›
          </span>
          Plain-text alternative (text/plain part)
        </summary>
        <pre className="mt-3 overflow-x-auto whitespace-pre-wrap break-words font-sans text-[12.5px] leading-[1.65] text-ink-soft">
          {n.plainText}
        </pre>
      </details>
    </figure>
  )
}
