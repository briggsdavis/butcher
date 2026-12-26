export function JsonLd({ data }: { data: object }) {
  // JSON-LD requires the native script element's object-shaped React API.
  // eslint-disable-next-line react-perf/jsx-no-new-object-as-prop
  const html = { __html: JSON.stringify(data).replace(/</g, "\\u003c") }
  return <script type="application/ld+json" dangerouslySetInnerHTML={html} />
}
