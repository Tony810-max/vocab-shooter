#!/usr/bin/env python3
"""Generate lib/toeic.ts from the parsed TOEIC JSON.

Usage:
  python3 scripts/parse-toeic.py /tmp/toeic_raw.txt /tmp/toeic_parsed.json
  python3 scripts/gen-toeic-ts.py /tmp/toeic_parsed.json lib/toeic.ts

Drops entries whose slug collides with an earlier entry (same word written
two ways, e.g. "set up" vs "set-up") and entries with an empty meaning.
"""
import json
import re
import sys


def ts_str(s: str) -> str:
    return json.dumps(s, ensure_ascii=False)


def main():
    src, out = sys.argv[1], sys.argv[2]
    data = json.load(open(src, encoding="utf-8"))
    words = data["words"]
    stats = data["stats"]
    seen_slugs: set[str] = set()
    kept = []
    for w in words:
        slug = w["word"].lower().replace(" ", "-")
        if slug in seen_slugs:
            continue
        seen_slugs.add(slug)
        if not w["meaning"]:
            continue
        kept.append(w)
    from collections import Counter
    by_level = Counter(w["level"] for w in kept)
    lines = []
    lines.append("// Từ vựng TOEIC — trích từ file PDF \"1500 từ vựng TOEIC thường gặp\"")
    lines.append("// (115 trang, 7 part) do người dùng gửi 2026-12-04.")
    lines.append("// Tạo tự động bằng scripts/parse-toeic.py + scripts/gen-toeic-ts.py —")
    lines.append("// KHÔNG sửa tay file này; sửa parser rồi chạy lại 2 lệnh trên.")
    lines.append(f"// Tổng: {len(kept)} từ riêng biệt "
                f"(A2: {by_level.get('A2', 0)}, B1: {by_level.get('B1', 0)}, "
                f"B2: {by_level.get('B2', 0)}), "
                f"{sum(1 for w in kept if w['phonetic'])} từ có phiên âm, "
                f"{sum(1 for w in kept if w['example'])} từ có ví dụ.")
    lines.append("// Độ khó (level) được xếp bằng heuristic trong parser: độ dài từ +")
    lines.append("// số âm tiết + cụm từ; từ đã có trong 120 từ gốc thì giữ level gốc")
    lines.append("// (xem lib/vocab.ts — TOEIC chỉ bổ sung, không ghi đè).")
    lines.append("import type { VocabWord } from \"./vocab\";")
    lines.append("")
    lines.append("export const TOEIC_VOCAB: VocabWord[] = [")
    for w in kept:
        lines.append("  {")
        lines.append(f"    word: {ts_str(w['word'])},")
        lines.append(f"    meaning: {ts_str(w['meaning'])},")
        lines.append(f"    example: {ts_str(w['example'])},")
        lines.append(f"    level: {ts_str(w['level'])},")
        lines.append(f"    topic: {ts_str(w['topic'])},")
        if w["phonetic"]:
            lines.append(f"    phonetic: {ts_str(w['phonetic'])},")
        if w["pos"]:
            lines.append(f"    pos: {ts_str(w['pos'])},")
        lines.append("    source: \"toeic-1500\",")
        lines.append("  },")
    lines.append("];")
    open(out, "w", encoding="utf-8").write("\n".join(lines) + "\n")
    # Giữ file đúng chuẩn prettier của repo (chạy lại sau mỗi lần gen).
    import subprocess
    subprocess.run(["npx", "prettier", "--write", out],
                   cwd=".", capture_output=True)
    print(f"wrote {out}: {len(kept)} words "
          f"(input unique {stats['unique_words']}, "
          f"with phonetic {sum(1 for w in kept if w['phonetic'])}, "
          f"with example {sum(1 for w in kept if w['example'])})")


if __name__ == "__main__":
    main()
