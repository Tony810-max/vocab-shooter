import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd, itemListJsonLd, pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { LEVELS, LEVEL_META, VOCAB, getWordsByLevel, wordSlug } from "@/lib/vocab";

export const metadata = pageMetadata({
  title: "Từ vựng tiếng Anh A1–B2 — 120 từ kèm nghĩa và ví dụ",
  description:
    "Danh sách 120 từ vựng tiếng Anh trình độ A1, A2, B1, B2 kèm nghĩa tiếng Việt và câu ví dụ. Bấm vào từng từ để xem chi tiết và chơi từ đó trong game Vocab Shooter.",
  keywords: ["từ vựng tiếng anh", "từ vựng A1", "từ vựng A2", "từ vựng B1", "từ vựng B2"],
  canonical: "/tu-vung",
});

export default function VocabIndexPage() {
  return (
    <>
      <div className="page-head">
        <Breadcrumbs items={[{ name: "Trang chủ", href: "/" }, { name: "Từ vựng" }]} />
        <h1>Từ vựng tiếng Anh A1–B2</h1>
        <p>
          Toàn bộ <b>120 từ vựng</b> trong game Vocab Shooter — 30 từ mỗi trình độ, kèm nghĩa tiếng
          Việt và câu ví dụ. Bấm vào một từ để xem trang riêng của từ đó và chơi từ đó trong game.
        </p>
      </div>

      {LEVELS.map((level) => {
        const words = getWordsByLevel(level);
        return (
          <section className="seo-section" key={level} aria-label={`Từ vựng ${level}`}>
            <h2>
              <Link href={`/tu-vung/${level.toLowerCase()}`}>
                {LEVEL_META[level].label} — {words.length} từ
              </Link>
            </h2>
            <p>{LEVEL_META[level].desc}</p>
            <ul className="word-list">
              {words.map((w) => (
                <li key={w.word}>
                  <Link href={`/tu-vung/${level.toLowerCase()}/${wordSlug(w.word)}`}>{w.word}</Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <section className="seo-section">
        <p>
          Tổng cộng: <b>{VOCAB.length} từ</b>. <Link href="/">← Quay lại chơi game</Link>
        </p>
      </section>

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Trang chủ", url: SITE_URL },
          { name: "Từ vựng", url: `${SITE_URL}/tu-vung` },
        ])}
      />
      <JsonLd
        data={itemListJsonLd({
          name: "Từ vựng tiếng Anh A1–B2",
          items: LEVELS.map((level) => ({
            name: LEVEL_META[level].label,
            url: `${SITE_URL}/tu-vung/${level.toLowerCase()}`,
          })),
        })}
      />
    </>
  );
}
