import Link from "next/link";
import clsx from "clsx";
import { LEVEL_META, TOPIC_LABELS, wordSlug, type VocabWord } from "@/lib/vocab";

/** Thẻ chi tiết một từ vựng: từ, nghĩa, ví dụ, level, topic + nút chơi từ này. */
export default function WordCard({ word }: { word: VocabWord }) {
  return (
    <article className="word-card">
      <h1 className="word-big">{word.word}</h1>
      <p className="meaning">
        <b>Nghĩa:</b> {word.meaning}
      </p>
      <p className="example">
        <b>Ví dụ:</b> “{word.example}”
      </p>
      <p className="meta">
        Trình độ:{" "}
        <Link href={`/tu-vung/${word.level.toLowerCase()}`}>
          {word.level} — {LEVEL_META[word.level].label}
        </Link>{" "}
        • Chủ đề: {TOPIC_LABELS[word.topic]}
      </p>
      <p>
        <Link className={clsx("btn", "btn-big")} href={`/?word=${wordSlug(word.word)}#game`}>
          ▶ Chơi từ này trong game
        </Link>
      </p>
      <p>
        Bấm nút trên để mở game với từ <b>{word.word}</b> là con cá đầu tiên — gõ đúng từ để bắn hạ
        nó!
      </p>
    </article>
  );
}
