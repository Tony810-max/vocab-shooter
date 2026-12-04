import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import { getServerT } from "@/lib/i18n-server";
import { breadcrumbJsonLd, itemListJsonLd, pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import {
  LEVELS,
  LEVEL_DESCS_EN,
  LEVEL_META,
  LEVEL_NAMES_EN,
  VOCAB,
  getWordsByLevel,
  wordSlug,
} from "@/lib/vocab";

export const metadata = pageMetadata({
  title: `Từ vựng tiếng Anh A1–B2 — ${VOCAB.length} từ kèm nghĩa và ví dụ`,
  description: `Danh sách ${VOCAB.length} từ vựng tiếng Anh trình độ A1, A2, B1, B2 kèm nghĩa tiếng Việt và câu ví dụ. Bấm vào từng từ để xem chi tiết và chơi từ đó trong game Vocab Shooter.`,
  keywords: ["từ vựng tiếng anh", "từ vựng A1", "từ vựng A2", "từ vựng B1", "từ vựng B2"],
  canonical: "/tu-vung",
});

export default async function VocabIndexPage() {
  const { locale, t } = await getServerT();
  return (
    <>
      <div className="page-head">
        <Breadcrumbs items={[{ name: t("home"), href: "/" }, { name: t("vocabNav") }]} />
        <h1>{t("vocabTitle")}</h1>
        <p>
          {locale === "en" ? (
            <>
              All <b>{VOCAB.length} words</b> in Vocab Shooter — the original 120 A1–B2 words plus
              1,300+ common TOEIC words, with Vietnamese meanings, pronunciation and example
              sentences. Click a word to see its page and play it in the game.
            </>
          ) : (
            <>
              Toàn bộ <b>{VOCAB.length} từ vựng</b> trong game Vocab Shooter — 120 từ gốc A1–B2 cộng
              hơn 1.300 từ TOEIC thường gặp, kèm nghĩa tiếng Việt, phiên âm và câu ví dụ. Bấm vào
              một từ để xem trang riêng của từ đó và chơi từ đó trong game.
            </>
          )}
        </p>
      </div>

      <p>
        <Link href="/tu-vung/kho-tu">🔍 {t("vocabBankBrowse", { n: VOCAB.length })}</Link>
      </p>

      {LEVELS.map((level) => {
        const words = getWordsByLevel(level);
        const label =
          locale === "en" ? `${level} — ${LEVEL_NAMES_EN[level]}` : LEVEL_META[level].label;
        const desc = locale === "en" ? LEVEL_DESCS_EN[level] : LEVEL_META[level].desc;
        return (
          <section className="seo-section" key={level} aria-label={`Từ vựng ${level}`}>
            <h2>
              <Link href={`/tu-vung/${level.toLowerCase()}`}>
                {label} — {words.length} {locale === "en" ? "words" : "từ"}
              </Link>
            </h2>
            <p>{desc}</p>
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
          {locale === "en" ? (
            <>
              Total: <b>{VOCAB.length} words</b>. <Link href="/">← Back to the game</Link>
            </>
          ) : (
            <>
              Tổng cộng: <b>{VOCAB.length} từ</b>. <Link href="/">← Quay lại chơi game</Link>
            </>
          )}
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
