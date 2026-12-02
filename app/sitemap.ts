import type { MetadataRoute } from "next";
import { LEVELS, VOCAB, wordSlug } from "@/lib/vocab";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/tu-vung`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/cach-choi`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/dang-nhap`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/dang-ky`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    // /ho-so KHÔNG có trong sitemap: nội dung riêng tư của từng tài khoản.
  ];
  for (const level of LEVELS) {
    entries.push({
      url: `${SITE_URL}/tu-vung/${level.toLowerCase()}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }
  for (const w of VOCAB) {
    entries.push({
      url: `${SITE_URL}/tu-vung/${w.level.toLowerCase()}/${wordSlug(w.word)}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }
  return entries;
}
