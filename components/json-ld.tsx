type JsonLdProps = {
  data: Record<string, unknown>
}

/**
 * Renders a JSON-LD block. `<` is escaped so text inside the data cannot close
 * the script element early.
 */
export function JsonLd({ data }: JsonLdProps) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c')

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}
