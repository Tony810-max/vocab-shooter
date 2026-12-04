"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { LEVELS, TOPIC_LABELS, TOPIC_LABELS_EN, type Level, type Topic } from "@/lib/vocab";

/** Một dòng trong kho từ — server chuẩn bị sẵn, client chỉ lọc/hiển thị. */
export interface BankWord {
  word: string;
  meaning: string;
  phonetic: string | null;
  example: string;
  level: Level;
  topic: Topic;
  href: string;
}

const PAGE_SIZE = 100;

/** So khớp không dấu: gõ "qua tao" vẫn tìm ra "quả táo". */
function norm(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
}

export default function VocabBank({ words }: { words: BankWord[] }) {
  const { t, locale } = useLanguage();
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<"all" | Level>("all");
  const [topic, setTopic] = useState<"all" | Topic>("all");
  const [visible, setVisible] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    const q = norm(query.trim());
    return words.filter((w) => {
      if (level !== "all" && w.level !== level) return false;
      if (topic !== "all" && w.topic !== topic) return false;
      if (!q) return true;
      return norm(w.word).includes(q) || norm(w.meaning).includes(q);
    });
  }, [words, query, level, topic]);

  const shown = filtered.slice(0, visible);
  const topicLabel = (tp: Topic) => (locale === "en" ? TOPIC_LABELS_EN[tp] : TOPIC_LABELS[tp]);

  return (
    <section className="seo-section" aria-label={t("vocabBankTitle")}>
      <div className="bank-controls">
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setVisible(PAGE_SIZE);
          }}
          placeholder={t("vocabBankSearch")}
          aria-label={t("vocabBankSearch")}
        />
        <select
          value={level}
          onChange={(e) => {
            setLevel(e.target.value as "all" | Level);
            setVisible(PAGE_SIZE);
          }}
          aria-label={t("levelLabel")}
        >
          <option value="all">{t("vocabBankAllLevels")}</option>
          {LEVELS.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
        <select
          value={topic}
          onChange={(e) => {
            setTopic(e.target.value as "all" | Topic);
            setVisible(PAGE_SIZE);
          }}
          aria-label={t("topicLabel")}
        >
          <option value="all">{t("vocabBankAllTopics")}</option>
          {(Object.keys(TOPIC_LABELS) as Topic[]).map((tp) => (
            <option key={tp} value={tp}>
              {topicLabel(tp)}
            </option>
          ))}
        </select>
      </div>

      <p>
        <b>{t("vocabBankResults", { n: filtered.length })}</b>
        {query.trim() || level !== "all" || topic !== "all" ? (
          <>
            {" — "}
            <Link href="/tu-vung">{t("allWords", { n: words.length })}</Link>
          </>
        ) : null}
      </p>

      {filtered.length === 0 ? (
        <p>{t("vocabBankNoResults")}</p>
      ) : (
        <>
          <table className="word-table">
            <thead>
              <tr>
                <th>{t("wordColumn")}</th>
                <th>{t("phoneticColumn")}</th>
                <th>{t("meaningColumn")}</th>
                <th>{t("exampleColumn")}</th>
                <th>{t("levelLabel")}</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((w) => (
                <tr key={w.word}>
                  <td>
                    <Link href={w.href}>{w.word}</Link>
                  </td>
                  <td>{w.phonetic ?? "—"}</td>
                  <td>{w.meaning}</td>
                  <td>
                    <i>{w.example}</i>
                  </td>
                  <td>{w.level}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length > visible && (
            <p>
              <button
                type="button"
                className="btn"
                onClick={() => setVisible((v) => v + PAGE_SIZE)}
              >
                {t("vocabBankShowMore")} ({filtered.length - visible})
              </button>
            </p>
          )}
        </>
      )}
    </section>
  );
}
