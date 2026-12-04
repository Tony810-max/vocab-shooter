import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import VocabBank from "@/components/VocabBank";
import { getServerT } from "@/lib/i18n-server";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { VOCAB, wordSlug } from "@/lib/vocab";

export const metadata = pageMetadata({
  title: `Kho từ vựng — tìm kiếm ${VOCAB.length} từ tiếng Anh kèm nghĩa, phiên âm, ví dụ`,
  description: `Kho từ vựng Vocab Shooter: tìm kiếm ${VOCAB.length} từ tiếng Anh A1–B2 và TOEIC theo từ hoặc nghĩa tiếng Việt, lọc theo trình độ và chủ đề. Mỗi từ có phiên âm, nghĩa tiếng Việt và câu ví dụ — bấm vào từ bất kỳ để xem chi tiết.`,
  keywords: ["kho từ vựng", "từ vựng tiếng anh", "tra từ tiếng anh", "từ vựng TOEIC"],
  canonical: "/tu-vung/kho-tu",
});

export default async function VocabBankPage() {
  const { t } = await getServerT();
  const words = VOCAB.map((w) => ({
    word: w.word,
    meaning: w.meaning,
    phonetic: w.phonetic ?? null,
    example: w.example,
    level: w.level,
    topic: w.topic,
    href: `/tu-vung/${w.level.toLowerCase()}/${wordSlug(w.word)}`,
  }));
  return (
    <>
      <div className="page-head">
        <Breadcrumbs
          items={[
            { name: t("home"), href: "/" },
            { name: t("vocabNav"), href: "/tu-vung" },
            { name: t("vocabBankTitle") },
          ]}
        />
        <h1>{t("vocabBankTitle")}</h1>
        <p>
          {t("vocabBankBrowse", { n: VOCAB.length })}
          {" — "}
          {t("vocabBankSearch")}
        </p>
      </div>

      <VocabBank words={words} />

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Trang chủ", url: SITE_URL },
          { name: "Từ vựng", url: `${SITE_URL}/tu-vung` },
          { name: "Kho từ vựng", url: `${SITE_URL}/tu-vung/kho-tu` },
        ])}
      />
    </>
  );
}
