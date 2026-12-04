import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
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
  type Level,
} from "@/lib/vocab";

export function generateStaticParams() {
  return LEVELS.map((level) => ({ level: level.toLowerCase() }));
}

function parseLevel(param: string): Level | null {
  const up = param.toUpperCase();
  return (LEVELS as string[]).includes(up) ? (up as Level) : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ level: string }>;
}): Promise<Metadata> {
  const { level: raw } = await params;
  const level = parseLevel(raw);
  if (!level) return {};
  const label = LEVEL_META[level].label.split(" — ")[1] ?? "";
  const count = getWordsByLevel(level).length;
  return pageMetadata({
    title: `Từ vựng ${level} — ${count} từ tiếng Anh ${label} kèm nghĩa và ví dụ`,
    description: `${LEVEL_META[level].desc} Danh sách ${count} từ vựng ${level} trong Vocab Shooter kèm nghĩa tiếng Việt và câu ví dụ — bấm vào từng từ để chơi từ đó trong game.`,
    keywords: [`từ vựng ${level.toLowerCase()}`, "từ vựng tiếng anh", "học từ vựng"],
    canonical: `/tu-vung/${level.toLowerCase()}`,
  });
}

export default async function LevelPage({ params }: { params: Promise<{ level: string }> }) {
  const { level: raw } = await params;
  const level = parseLevel(raw);
  if (!level) notFound();
  const { locale, t } = await getServerT();
  const words = getWordsByLevel(level);
  const levelUrl = `${SITE_URL}/tu-vung/${level.toLowerCase()}`;
  const label = locale === "en" ? `${level} — ${LEVEL_NAMES_EN[level]}` : LEVEL_META[level].label;
  const desc = locale === "en" ? LEVEL_DESCS_EN[level] : LEVEL_META[level].desc;

  return (
    <>
      <div className="page-head">
        <Breadcrumbs
          items={[
            { name: t("home"), href: "/" },
            { name: t("vocabNav"), href: "/tu-vung" },
            { name: level },
          ]}
        />
        <h1>{t("levelWords", { level, label: label.split(" — ")[1] ?? label })}</h1>
        <p>
          {desc}{" "}
          {locale === "en"
            ? `Below are ${words.length} ${level} words in Vocab Shooter, with Vietnamese meanings and example sentences.`
            : `Dưới đây là ${words.length} từ vựng ${level} trong game Vocab Shooter, kèm nghĩa tiếng Việt và câu ví dụ.`}
        </p>
      </div>

      <section className="seo-section">
        <table className="word-table">
          <thead>
            <tr>
              <th>{t("wordColumn")}</th>
              <th>{t("phoneticColumn")}</th>
              <th>{t("meaningColumn")}</th>
              <th>{t("exampleColumn")}</th>
            </tr>
          </thead>
          <tbody>
            {words.map((w) => (
              <tr key={w.word}>
                <td>
                  <Link href={`/tu-vung/${level.toLowerCase()}/${wordSlug(w.word)}`}>{w.word}</Link>
                </td>
                <td>{w.phonetic ?? "—"}</td>
                <td>{w.meaning}</td>
                <td>
                  <i>{w.example}</i>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          {t("otherLevels")}:{" "}
          {LEVELS.filter((l) => l !== level).map((l, i) => (
            <span key={l}>
              {i > 0 ? " • " : ""}
              <Link href={`/tu-vung/${l.toLowerCase()}`}>{l}</Link>
            </span>
          ))}{" "}
          • <Link href="/tu-vung">{t("allWords", { n: VOCAB.length })}</Link> •{" "}
          <Link href="/tu-vung/kho-tu">{t("vocabBankTitle")}</Link> •{" "}
          <Link href="/">{t("playNow")}</Link>
        </p>
      </section>

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Trang chủ", url: SITE_URL },
          { name: "Từ vựng", url: `${SITE_URL}/tu-vung` },
          { name: `Từ vựng ${level}`, url: levelUrl },
        ])}
      />
      <JsonLd
        data={itemListJsonLd({
          name: `Từ vựng ${level} — ${LEVEL_META[level].label}`,
          items: words.map((w) => ({
            name: w.word,
            url: `${levelUrl}/${wordSlug(w.word)}`,
          })),
        })}
      />
    </>
  );
}
