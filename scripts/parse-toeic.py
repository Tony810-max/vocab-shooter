#!/usr/bin/env python3
"""Parse the TOEIC PDF (pdftotext -raw output) into structured words.

Usage:
  pdftotext -raw <pdf> /tmp/toeic_raw.txt
  python3 scripts/parse-toeic.py /tmp/toeic_raw.txt /tmp/toeic_parsed.json

The PDF has 7 PARTs, each restarting STT at 1. An entry looks like:
  64 convince (V)/kənˈvɪns/ Thuyết phục You'll need to convince them...
  Bạn nên thuyết phục họ...
i.e. number + word + (POS) + /phonetic/ + Vietnamese meaning + English
example + Vietnamese translation of the example. Layout varies by part
(Part 4/5 put the number on its own line, some words wrap over lines),
so the parser works on space-joined entry text, not on columns.
"""
import json
import re
import sys
import unicodedata

COMMON_EN = {
    "the", "a", "an", "is", "are", "was", "were", "to", "of", "in", "on",
    "for", "with", "i", "we", "she", "he", "it", "they", "you", "my", "his",
    "her", "our", "their", "this", "that", "there", "please", "can", "will",
    "would", "have", "has", "had", "be", "been", "not", "and", "or", "at",
    "by", "from", "as", "if", "when", "because", "do", "does", "did",
    "should", "could", "may", "might", "must", "very", "more", "most",
    "all", "some", "any", "no", "yes", "but", "so", "than", "then",
    "here", "out", "up", "down", "over", "under", "into", "about",
    "after", "before", "between", "through", "during", "each", "every",
    "one", "two", "first", "new", "good", "great", "many", "much",
    "people", "time", "day", "year", "work", "life", "way", "man",
    "woman", "child", "mr", "mrs", "ms",
}

POS_MAP = {
    "noun": "n", "verb": "v", "adjective": "adj", "adverb": "adv",
    "pronoun": "pron", "a": "adj",
}
POS_RE = re.compile(
    r"\((n|v|adj|adv|a|phr|prep|conj|interj|pron|pronoun|noun|verb|adjective|adverb|num|det|aux)\)",
    re.IGNORECASE,
)
PHON_RE = re.compile(r"/([^/\n]{2,60})/")
MARKER_RE = re.compile(r"\b(phrasal verb|idioms?|idoms?)\b", re.IGNORECASE)


def has_vn_diacritic(s: str) -> bool:
    return any(
        "Mn" in unicodedata.name(c, "") or c in "đĐ"
        for c in unicodedata.normalize("NFD", s)
    )


def clean_spaces(s: str) -> str:
    return re.sub(r"\s+", " ", s).strip(" \t,;:")


def split_header_body(joined: str):
    """Return (word_raw, pos, phonetic, rest) from space-joined entry text."""
    text = clean_spaces(joined)
    pos_m = POS_RE.search(text)
    phon_m = PHON_RE.search(text)
    marker_m = MARKER_RE.search(text)
    cut = len(text)
    pos = ""
    if pos_m:
        pos = POS_MAP.get(pos_m.group(1).lower(), pos_m.group(1).lower())
        cut = min(cut, pos_m.start())
    if phon_m:
        cut = min(cut, phon_m.start())
    if marker_m:
        cut = min(cut, marker_m.start())
        if not pos:
            pos = "phr" if "phrasal" in marker_m.group(0).lower() else "idiom"
    word_raw = clean_spaces(text[:cut])
    # Strip a leading STT number.
    word_raw = re.sub(r"^\d+\s+", "", word_raw)
    # Dọn mảnh vụn trong từ: "(CFO)" (viết tắt), "()" rỗng, "~ing", "(N/..."
    # (loại từ lỗi), và khoảng trắng quanh dấu gạch nối ("High -income").
    word_raw = re.sub(r"\s*\([A-Z]{2,}\)\s*", " ", word_raw)
    word_raw = re.sub(r"\(\s*\)", "", word_raw)
    word_raw = re.sub(r"\s*~[a-z]+", "", word_raw)
    word_raw = re.sub(r"\s*\([A-Za-z/].*$", "", word_raw)
    word_raw = re.sub(r"\s+-\s*", "-", word_raw)
    word_raw = re.sub(r"\(\s*$", "", word_raw)
    word_raw = clean_spaces(word_raw)
    # If no POS/phonetic/marker was found, the word is the leading run of
    # plain ASCII words (meaning starts at the first Vietnamese token).
    if cut == len(text):
        tokens = word_raw.split(" ")
        word_tokens = []
        for tok in tokens:
            if has_vn_diacritic(tok) or tok.isdigit():
                break
            if not re.fullmatch(r"[A-Za-z][A-Za-z'’\-]*", tok):
                break
            word_tokens.append(tok)
        word_raw = " ".join(word_tokens)
        rest = clean_spaces(text[len(word_raw):])
        return word_raw, pos, "", rest
    rest_start = cut
    if pos_m:
        rest_start = max(rest_start, pos_m.end())
    if phon_m:
        rest_start = max(rest_start, phon_m.end())
    if marker_m:
        rest_start = max(rest_start, marker_m.end())
    phonetic = ""
    if phon_m:
        phonetic = "/" + clean_spaces(phon_m.group(1)) + "/"
    return word_raw, pos, phonetic, clean_spaces(text[rest_start:])


def _is_ascii_token(tok: str) -> bool:
    # Dấu nháy typographic (’) và gạch ngang dài vẫn là tiếng Anh.
    return all(ord(c) < 128 or c in "’‘“”–—" for c in tok)


def split_meaning_example(rest: str):
    """Split 'meaning (VN) + example (EN) + translation (VN)'.

    Vietnamese meaning words almost always carry diacritics, while the
    English example is a run of pure-ASCII tokens. The example is the
    first run of >=4 consecutive ASCII tokens containing a common English
    word (or >=5 ASCII tokens). Many PDF examples have no terminal
    period, so the run ends at the first token with a diacritic (the
    Vietnamese translation of the example).
    """
    if not rest:
        return "", ""
    tokens = rest.split(" ")
    n = len(tokens)
    i = 1
    while i < n - 2:
        if not _is_ascii_token(tokens[i]):
            i += 1
            continue
        # Số thứ tự rớt lại ("Ngủ 1. I don't...") thì bỏ qua.
        if re.fullmatch(r"\d+\.?", tokens[i]):
            i += 1
            continue
        j = i
        while j < n and _is_ascii_token(tokens[j]):
            j += 1
        run = tokens[i:j]
        # Ví dụ ngắn ("No parking here") chỉ có 3 token: chấp nhận nếu bắt
        # đầu bằng chữ hoa và có từ tiếng Anh thông dụng.
        if len(run) < 3 or (len(run) == 3 and not tokens[i][:1].isupper()):
            i += 1
            continue
        if len(run) < 4 and tokens[i][:1].islower():
            i += 1
            continue
        head = [w.strip("',.!?").lower() for w in run[:8]]
        common = sum(1 for w in head if w in COMMON_EN)
        # Lowercase run start that is not a common English word is usually
        # the tail of the Vietnamese meaning ("Va li", "Lẫn nhau", "ra"):
        # if a capitalised token follows within 3 tokens, the real
        # English sentence starts there — restart from it.
        if tokens[i][0].islower() and tokens[i].strip("',.!?").lower() not in COMMON_EN:
            cap = next(
                (k for k in range(i + 1, min(i + 4, j)) if tokens[k][:1].isupper()),
                None,
            )
            if cap is not None:
                i = cap
                continue
            if common < 2:
                i += 1
                continue
        if common == 0 and len(run) < 5:
            i += 1
            continue
        example = clean_spaces(" ".join(run))
        if len(example) > 240:
            cut = max(example.rfind(". "), example.rfind("! "), example.rfind("? "))
            example = clean_spaces(example[: cut + 1]) if cut > 30 else ""
        meaning = clean_spaces(" ".join(tokens[:i]))
        meaning = re.sub(r"^\((n|v|adj|adv|a|pron)\)\s*", "", meaning)
        meaning = re.sub(r"\s*\((n|v|adj|adv|a|pron)\)\s*", " ", meaning)
        meaning = clean_spaces(meaning)
        # Dọn mảnh vụn: phiên âm rớt lại ở đầu nghĩa (vd "lɔɳ/ ..."), số thứ
        # tự rớt lại ở cuối nghĩa (vd "Ngủ 1.").
        mtoks = meaning.split(" ")
        while mtoks and ("/" in mtoks[0] or any(c in mtoks[0] for c in "ɔəɛɪʊʌɑːˌˈˑɳŋʃʒθð")):
            mtoks.pop(0)
        while mtoks and re.fullmatch(r"\d+\.", mtoks[-1]):
            mtoks.pop()
        return clean_spaces(" ".join(mtoks)), example
    # Không tìm được ví dụ: nghĩa là toàn bộ phần còn lại, nhưng vẫn dọn
    # các nhãn loại từ "(n)/(v)" còn sót.
    meaning = clean_spaces(rest)
    meaning = re.sub(r"^\((n|v|adj|adv|a|pron)\)\s*", "", meaning)
    meaning = re.sub(r"\s*\((n|v|adj|adv|a|pron)\)\s*", " ", meaning)
    return clean_spaces(meaning), ""


def syllables(word: str) -> int:
    w = re.sub(r"[^a-z]", "", word.lower())
    groups = re.findall(r"[aeiouy]+", w)
    return max(1, len(groups))


def assign_level(word: str, letters: int) -> str:
    if " " in word.strip():
        return "B1" if letters <= 10 else "B2"
    if letters <= 4:
        return "A2"
    if letters <= 6:
        return "B1"
    if letters <= 8:
        return "B1" if syllables(word) <= 2 else "B2"
    return "B2"


TRAVEL_KW = {
    "hotel", "airport", "flight", "ticket", "tour", "beach", "luggage",
    "passport", "travel", "trip", "journey", "voyage", "cruise", "station",
    "train", "bus", "taxi", "car", "road", "bridge", "village", "island",
    "restaurant", "menu", "reservation", "booking", "guest", "tourist",
    "sightseeing", "museum", "park", "garden", "weather", "season",
}
DAILY_KW = {
    "food", "eat", "drink", "cook", "family", "mother", "father", "child",
    "house", "home", "room", "kitchen", "clothes", "shoe", "health",
    "doctor", "hospital", "school", "friend", "happy", "love", "money",
    "shop", "market", "store", "price", "cheap", "expensive",
}


def assign_topic(word: str) -> str:
    w = word.lower()
    if any(k in w for k in TRAVEL_KW):
        return "travel"
    if any(k in w for k in DAILY_KW):
        return "daily"
    return "work"


def parse(path: str):
    text = open(path, encoding="utf-8", errors="replace").read()
    lines = text.splitlines()
    # Split into parts.
    parts = []  # list of (part_no, lines)
    cur_no, cur_lines = None, []
    for ln in lines:
        m = re.match(r"\s*PART\s+(\d+)\s*$", ln)
        if m:
            if cur_no is not None:
                parts.append((cur_no, cur_lines))
            cur_no, cur_lines = int(m.group(1)), []
        elif cur_no is not None:
            cur_lines.append(ln)
    if cur_no is not None:
        parts.append((cur_no, cur_lines))

    entries = []  # (part, num, joined_text)
    for part_no, plines in parts:
        cur = None  # [num, [lines]]
        for ln in plines:
            s = ln.strip()
            if not s:
                continue
            if s in ("STT Từ vựng Loại từ - Phiên", "âm", "Nghĩa Ví dụ",
                     "STT Từ vựng Loại từ- Phiên âm Nghĩa Ví dụ",
                     "STT Từ vựng Loại từ - phiên âm Nghĩa Ví dụ",
                     "STT Từ vựng Loại từ - Phiên Nghĩa Ví dụ",
                     "ST Từ vựng Loại từ- Phiên Nghĩa Dịch",
                     "T", "STT", "Nghĩa", "Ví dụ"):
                continue
            m_num_only = re.fullmatch(r"(\d{1,4})", s)
            m_num_start = re.match(r"(\d{1,4})\s+(.+)$", s)
            if m_num_only:
                if cur:
                    entries.append((part_no, cur[0], " ".join(cur[1])))
                cur = [int(m_num_only.group(1)), []]
            elif m_num_start and re.match(
                r"[A-Za-zÀ-ỹ]", m_num_start.group(2)
            ):
                # A new entry starts here (number + word...). Guard: a line
                # like "1000 words." inside an example also matches, but
                # examples never start a line with a bare number + capital
                # word followed by (POS)/phonetic within a few tokens, and
                # STT numbers are sequential-ish. Accept it as a start.
                if cur:
                    entries.append((part_no, cur[0], " ".join(cur[1])))
                cur = [int(m_num_start.group(1)), [m_num_start.group(2)]]
            elif cur is not None:
                cur[1].append(s)
        if cur:
            entries.append((part_no, cur[0], " ".join(cur[1])))

    parsed = []
    rejected = []
    for part_no, num, joined in entries:
        word_raw, pos, phonetic, rest = split_header_body(joined)
        word = clean_spaces(word_raw).lower()
        word = re.sub(r"\s+", " ", word)
        # Bỏ dấu tiếng Pháp/Latinh trong từ để gõ được ("décor" -> "decor").
        word = "".join(
            c for c in unicodedata.normalize("NFD", word)
            if unicodedata.category(c) != "Mn"
        )
        if not re.fullmatch(r"[a-z][a-z'’\- ]{1,39}", word):
            rejected.append((part_no, num, joined[:120], "bad-word:" + word))
            continue
        if word in ("the", "a", "an"):
            rejected.append((part_no, num, joined[:120], "stopword"))
            continue
        meaning, example = split_meaning_example(rest)
        if not meaning or len(meaning) > 160 or meaning.startswith("-") or "/" in meaning:
            rejected.append((part_no, num, joined[:120], "bad-meaning"))
            continue
        if len(example) > 240:
            example = ""
        letters = len(re.sub(r"[^a-z]", "", word))
        parsed.append({
            "word": word,
            "pos": pos,
            "phonetic": phonetic,
            "meaning": meaning,
            "example": example,
            "level": assign_level(word, letters),
            "topic": assign_topic(word),
            "part": part_no,
            "source": "toeic-1500",
        })
    return parsed, rejected, len(entries)


def main():
    src, out = sys.argv[1], sys.argv[2]
    parsed, rejected, raw_entries = parse(src)
    # Deduplicate by word: prefer an entry with phonetic, then with example.
    best = {}
    for e in parsed:
        k = e["word"]
        if k not in best:
            best[k] = e
            continue
        cur = best[k]
        score = lambda x: (1 if x["phonetic"] else 0, 1 if x["example"] else 0,
                           len(x["meaning"]))
        if score(e) > score(cur):
            best[k] = e
    deduped = sorted(best.values(), key=lambda e: (e["level"], e["word"]))
    from collections import Counter
    stats = {
        "raw_entry_blocks": raw_entries,
        "parsed_entries": len(parsed),
        "unique_words": len(deduped),
        "with_phonetic": sum(1 for e in deduped if e["phonetic"]),
        "with_example": sum(1 for e in deduped if e["example"]),
        "by_level": dict(Counter(e["level"] for e in deduped)),
        "by_part_unique": dict(Counter(e["part"] for e in deduped)),
        "rejected": len(rejected),
    }
    json.dump({"stats": stats, "words": deduped,
               "rejected_sample": rejected[:40]}, open(out, "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)
    print(json.dumps(stats, ensure_ascii=False, indent=1))
    print("rejected sample:")
    for r in rejected[:15]:
        print(" ", r)


if __name__ == "__main__":
    main()
