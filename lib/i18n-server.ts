// Đọc ngôn ngữ cho Server Component: từ cookie `locale` (do nút VI | EN
// ở header set). Mặc định tiếng Việt. File riêng (không import vào
// client component) vì `next/headers` chỉ dùng được ở phía server.
import { cookies } from "next/headers";
import { translate, type DictKey, type Locale } from "./i18n";

export async function getServerLocale(): Promise<Locale> {
  const store = await cookies();
  return store.get("locale")?.value === "en" ? "en" : "vi";
}

/** { locale, t } cho Server Component — dùng như t("profileTitle"). */
export async function getServerT(): Promise<{
  locale: Locale;
  t: (key: DictKey, vars?: Record<string, string | number>) => string;
}> {
  const locale = await getServerLocale();
  return { locale, t: (key, vars) => translate(locale, key, vars) };
}
