import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd, itemListJsonLd, pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { LEVELS, LEVEL_META, getWordsByLevel, wordSlug, type Level } from "@/lib/vocab";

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
  return pageMetadata({
    title: `Từ vựng ${level} — 30 từ tiếng Anh ${label} kèm nghĩa và ví dụ`,
    description: `${LEVEL_META[level].desc} Danh sách 30 từ vựng ${level} trong Vocab Shooter kèm nghĩa tiếng Việt và câu ví dụ — bấm vào từng từ để chơi từ đó trong game.`,
    keywords: [`từ vựng ${level.toLowerCase()}`, "từ vựng tiếng anh", "học từ vựng"],
    canonical: `/tu-vung/${level.toLowerCase()}`,
  });
}

export default async function LevelPage({ params }: { params: Promise<{ level: string }> }) {
  const { level: raw } = await params;
  const level = parseLevel(raw);
  if (!level) notFound();
  const words = getWordsByLevel(level);
  const levelUrl = `${SITE_URL}/tu-vung/${level.toLowerCase()}`;

  return (
    <>
      <div className="page-head">
        <Breadcrumbs
          items={[
            { name: "Trang chủ", href: "/" },
            { name: "Từ vựng", href: "/tu-vung" },
            { name: level },
          ]}
        />
        <h1>
          Từ vựng {level} — {LEVEL_META[level].label}
        </h1>
        <p>
          {LEVEL_META[level].desc} Dưới đây là {words.length} từ vựng {level} trong game Vocab
          Shooter, kèm nghĩa tiếng Việt và câu ví dụ.
        </p>
      </div>

      <section className="seo-section">
        <table className="word-table">
          <thead>
            <tr>
              <th>Từ</th>
              <th>Nghĩa tiếng Việt</th>
              <th>Ví dụ</th>
            </tr>
          </thead>
          <tbody>
            {words.map((w) => (
              <tr key={w.word}>
                <td>
                  <Link href={`/tu-vung/${level.toLowerCase()}/${wordSlug(w.word)}`}>{w.word}</Link>
                </td>
                <td>{w.meaning}</td>
                <td>
                  <i>{w.example}</i>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          Trình độ khác:{" "}
          {LEVELS.filter((l) => l !== level).map((l, i) => (
            <span key={l}>
              {i > 0 ? " • " : ""}
              <Link href={`/tu-vung/${l.toLowerCase()}`}>{l}</Link>
            </span>
          ))}{" "}
          • <Link href="/tu-vung">Tất cả 120 từ</Link> • <Link href="/">Chơi game</Link>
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
