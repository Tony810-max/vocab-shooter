import Link from "next/link";
import clsx from "clsx";
import { getServerT } from "@/lib/i18n-server";
import {
  LEVEL_META,
  LEVEL_NAMES_EN,
  POS_LABELS,
  TOPIC_LABELS,
  TOPIC_LABELS_EN,
  wordSlug,
  type VocabWord,
} from "@/lib/vocab";

/** Thẻ chi tiết một từ vựng: từ, phiên âm, loại từ, nghĩa, ví dụ, level,
 *  topic + nút chơi từ này. Phiên âm luôn hiện khi có (hầu hết từ TOEIC
 *  đều có phiên âm IPA trong file PDF gốc). Nhãn giao diện dịch theo
 *  cookie `locale`; bản thân từ/nghĩa/ví dụ giữ nguyên. */
export default async function WordCard({ word }: { word: VocabWord }) {
  const { locale, t } = await getServerT();
  const levelLabel =
    locale === "en"
      ? `${word.level} — ${LEVEL_NAMES_EN[word.level]}`
      : LEVEL_META[word.level].label;
  const topicLabel = locale === "en" ? TOPIC_LABELS_EN[word.topic] : TOPIC_LABELS[word.topic];
  return (
    <article className="word-card">
      <h1 className="word-big">{word.word}</h1>
      {word.phonetic && (
        <p className="phonetic">
          {word.phonetic}
          {word.pos && (
            <>
              {" • "}
              {POS_LABELS[word.pos] ?? word.pos}
            </>
          )}
        </p>
      )}
      {!word.phonetic && word.pos && <p className="phonetic">{POS_LABELS[word.pos] ?? word.pos}</p>}
      <p className="meaning">
        <b>{t("meaningLabel")}:</b> {word.meaning}
      </p>
      {word.example && (
        <p className="example">
          <b>{t("exampleLabel")}:</b> “{word.example}”
        </p>
      )}
      <p className="meta">
        {t("levelLabel")}: <Link href={`/tu-vung/${word.level.toLowerCase()}`}>{levelLabel}</Link> •{" "}
        {t("topicLabel")}: {topicLabel}
        {word.source === "toeic-1500" && ` • ${t("toeicWord")}`}
      </p>
      <p>
        <Link className={clsx("btn", "btn-big")} href={`/?word=${wordSlug(word.word)}#game`}>
          ▶ {t("playThisWord")}
        </Link>
      </p>
      <p>{t("playThisWordHint", { word: word.word })}</p>
    </article>
  );
}
