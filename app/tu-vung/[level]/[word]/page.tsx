import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import WordCard from "@/components/WordCard";
import { getServerT } from "@/lib/i18n-server";
import { breadcrumbJsonLd, definedTermJsonLd, pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { VOCAB, getRelatedWords, getWordBySlug, getWordsByLevel, wordSlug } from "@/lib/vocab";

export function generateStaticParams() {
  return VOCAB.map((w) => ({
    level: w.level.toLowerCase(),
    word: wordSlug(w.word),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ level: string; word: string }>;
}): Promise<Metadata> {
  const { level, word: slug } = await params;
  const w = getWordBySlug(level, slug);
  if (!w) return {};
  return pageMetadata({
    // Mẫu "X nghĩa là gì?" đúng với cách người Việt search từ mới.
    title: `${w.word} nghĩa là gì? Ví dụ, phát âm (${w.level})`,
    description: `${w.word} nghĩa là “${w.meaning}”. Ví dụ: ${w.example} Từ vựng ${w.level} trong game Vocab Shooter — chơi ngay từ này trong game!`,
    keywords: [
      w.word,
      `${w.word} nghĩa là gì`,
      `từ vựng ${w.level.toLowerCase()}`,
      "nghĩa tiếng việt",
      "học từ vựng",
    ],
    canonical: `/tu-vung/${w.level.toLowerCase()}/${wordSlug(w.word)}`,
  });
}

export default async function WordPage({
  params,
}: {
  params: Promise<{ level: string; word: string }>;
}) {
  const { level, word: slug } = await params;
  const w = getWordBySlug(level, slug);
  if (!w) notFound();
  const { t } = await getServerT();
  const related = getRelatedWords(w, 6);
  const levelUrl = `${SITE_URL}/tu-vung/${w.level.toLowerCase()}`;
  const wordUrl = `${levelUrl}/${wordSlug(w.word)}`;

  return (
    <>
      <div className="page-head">
        <Breadcrumbs
          items={[
            { name: t("home"), href: "/" },
            { name: t("vocabNav"), href: "/tu-vung" },
            { name: w.level, href: `/tu-vung/${w.level.toLowerCase()}` },
            { name: w.word },
          ]}
        />
      </div>

      <section className="seo-section">
        <WordCard word={w} />

        <h2>{t("relatedWords", { level: w.level })}</h2>
        <ul className="word-list">
          {related.map((r) => (
            <li key={r.word}>
              <Link href={`/tu-vung/${r.level.toLowerCase()}/${wordSlug(r.word)}`}>{r.word}</Link>
            </li>
          ))}
        </ul>
        <p>
          <Link href={`/tu-vung/${w.level.toLowerCase()}`}>
            {t("viewAllLevel", { n: getWordsByLevel(w.level).length, level: w.level })}
          </Link>{" "}
          • <Link href="/tu-vung">{t("allWords", { n: VOCAB.length })}</Link> •{" "}
          <Link href="/">{t("playNow")}</Link>
        </p>
      </section>

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Trang chủ", url: SITE_URL },
          { name: "Từ vựng", url: `${SITE_URL}/tu-vung` },
          { name: `Từ vựng ${w.level}`, url: levelUrl },
          { name: w.word, url: wordUrl },
        ])}
      />
      <JsonLd data={definedTermJsonLd(w)} />
    </>
  );
}
