/** Render một khối JSON-LD (đã type-check bằng schema-dts ở lib/seo.ts). */
export default function JsonLd({ data }: { data: object }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
  );
}
