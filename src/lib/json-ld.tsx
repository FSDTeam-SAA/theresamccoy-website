/**
 * JSON-LD structured data.
 *
 * `JSON.stringify` alone is not safe inside a `<script>` element: a value
 * containing `</script>` would close it. Characters that matter to the HTML
 * parser (`<`, `>`, `&`) and the JS line separators are written as unicode
 * escapes, which JSON parsers read back unchanged.
 *
 * The block has `type="application/ld+json"`, so browsers treat it as data and
 * never execute it; it needs no CSP nonce.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
