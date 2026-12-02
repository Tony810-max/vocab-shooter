import JsonLd from "@/components/JsonLd";
import { faqJsonLd } from "@/lib/seo";

export interface FaqItem {
  q: string;
  a: string;
}

/** Danh sách FAQ + JSON-LD FAQPage (SEO). */
export default function Faq({ items }: { items: FaqItem[] }) {
  return (
    <section className="seo-section" aria-label="Câu hỏi thường gặp">
      <h2>Câu hỏi thường gặp (FAQ)</h2>
      {items.map((f) => (
        <div className="faq-item" key={f.q}>
          <h3>{f.q}</h3>
          <p>{f.a}</p>
        </div>
      ))}
      <JsonLd data={faqJsonLd(items)} />
    </section>
  );
}
