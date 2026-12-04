// Nút đổi ngôn ngữ + context cho client component (game, form đăng nhập...).
// Ngôn ngữ lưu vào cookie `locale` (Server Component đọc để dịch nhãn tĩnh)
// và localStorage; đổi xong gọi router.refresh() để các Server Component
// render lại bằng ngôn ngữ mới. `t` ổn định qua các lần render (đọc locale
// hiện tại từ ref) nên dùng được cả trong vòng lặp game (rAF) mà không
// bị kẹt ở ngôn ngữ lúc mount.
"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { DICT, LOCALE_LABELS, LOCALES, translate, type DictKey, type Locale } from "@/lib/i18n";

interface LanguageCtx {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: DictKey, vars?: Record<string, string | number>) => string;
}

const Ctx = createContext<LanguageCtx>({
  locale: "vi",
  setLocale: () => {},
  t: (key) => DICT.vi[key],
});

export function useLanguage(): LanguageCtx {
  return useContext(Ctx);
}

function readStoredLocale(): Locale {
  if (typeof document === "undefined") return "vi";
  const cookie = document.cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith("locale="));
  const fromCookie = cookie?.slice("locale=".length);
  if (fromCookie === "en" || fromCookie === "vi") return fromCookie;
  const fromStorage = window.localStorage.getItem("locale");
  return fromStorage === "en" ? "en" : "vi";
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [locale, setLocaleState] = useState<Locale>("vi");
  const localeRef = useRef<Locale>("vi");
  const hydratedRef = useRef(false);

  // Lần mount: đọc lựa chọn đã lưu (cookie/localStorage). Mặc định vi nên
  // không lệch hydration (server luôn render vi).
  useEffect(() => {
    const stored = readStoredLocale();
    localeRef.current = stored;
    setLocaleState(stored);
    document.documentElement.lang = stored;
    hydratedRef.current = true;
  }, []);

  const setLocale = useCallback(
    (next: Locale) => {
      localeRef.current = next;
      setLocaleState(next);
      document.cookie = `locale=${next}; max-age=31536000; path=/`;
      window.localStorage.setItem("locale", next);
      document.documentElement.lang = next;
      if (hydratedRef.current) router.refresh();
    },
    [router],
  );

  const t = useCallback(
    (key: DictKey, vars?: Record<string, string | number>) =>
      translate(localeRef.current, key, vars),
    [],
  );

  return <Ctx.Provider value={{ locale, setLocale, t }}>{children}</Ctx.Provider>;
}

/** Nút VI | EN ở header. */
export function LanguageSwitcher() {
  const { locale, setLocale } = useLanguage();
  return (
    <span className="lang-switcher" role="group" aria-label="Ngôn ngữ / Language">
      {LOCALES.map((l) => (
        <button
          key={l}
          type="button"
          aria-pressed={locale === l}
          className={locale === l ? "lang-active" : ""}
          onClick={() => setLocale(l)}
          title={LOCALE_LABELS[l]}
        >
          {l === "vi" ? "VI" : "EN"}
        </button>
      ))}
    </span>
  );
}
