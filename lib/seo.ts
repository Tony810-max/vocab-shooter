import type { Metadata } from "next";
import type {
  BreadcrumbList,
  DefinedTerm,
  FAQPage,
  ItemList,
  WebApplication,
  WithContext,
} from "schema-dts";
import { SITE_URL } from "./site";
import { VOCAB, wordSlug, type VocabWord } from "./vocab";

export const OG_IMAGE = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "Vocab Shooter — Xạ thủ bắn từ vựng: game gõ từ tiếng Anh dưới đáy biển",
};

/**
 * Metadata chuẩn cho một trang: title (được ghép với title template ở layout),
 * description, canonical, Open Graph + Twitter (kèm og:image tĩnh).
 */
export function pageMetadata({
  title,
  description,
  keywords,
  canonical,
  robots,
}: {
  title: string;
  description: string;
  keywords?: string[];
  canonical: string;
  // Trang riêng tư (đăng nhập / đăng ký / hồ sơ) thì noindex:
  // vẫn cho bot theo link nhưng không đưa vào kết quả tìm kiếm.
  robots?: { index: boolean; follow: boolean };
}): Metadata {
  return {
    title,
    description,
    keywords,
    ...(robots ? { robots } : {}),
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}${canonical === "/" ? "" : canonical}`,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE.url],
    },
  };
}

/** JSON-LD WebApplication cho toàn site (đặt ở layout). */
export function webApplicationJsonLd(): WithContext<WebApplication> {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Vocab Shooter",
    alternateName: "Xạ thủ bắn từ vựng",
    url: SITE_URL,
    applicationCategory: "EducationalApplication",
    operatingSystem: "Web",
    inLanguage: ["vi", "en"],
    description: `Game gõ từ tiếng Anh dưới đáy biển: nhìn từ, gõ đúng, bắn cá! Luyện ${VOCAB.length} từ vựng A1–B2.`,
    offers: { "@type": "Offer", price: "0", priceCurrency: "VND" },
    author: { "@type": "Organization", name: "Vocab Shooter" },
  };
}

/** JSON-LD FAQPage. */
export function faqJsonLd(faqs: { q: string; a: string }[]): WithContext<FAQPage> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

/** JSON-LD BreadcrumbList. Mục cuối (trang hiện tại) không cần url. */
export function breadcrumbJsonLd(
  items: { name: string; url?: string }[],
): WithContext<BreadcrumbList> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      ...(item.url ? { item: item.url } : {}),
    })),
  };
}

/** JSON-LD ItemList (danh sách từ của một level / danh sách các level). */
export function itemListJsonLd({
  name,
  items,
}: {
  name: string;
  items: { name: string; url: string }[];
}): WithContext<ItemList> {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      url: item.url,
    })),
  };
}

/** JSON-LD DefinedTerm cho một từ vựng (trang từ). */
export function definedTermJsonLd(word: VocabWord): WithContext<DefinedTerm> {
  const wordUrl = `${SITE_URL}/tu-vung/${word.level.toLowerCase()}/${wordSlug(word.word)}`;
  return {
    "@context": "https://schema.org",
    "@type": "DefinedTerm",
    name: word.word,
    description: `${word.word} nghĩa là “${word.meaning}”. Ví dụ: ${word.example}`,
    url: wordUrl,
    inDefinedTermSet: {
      "@type": "DefinedTermSet",
      name: `Từ vựng ${word.level} — Vocab Shooter`,
      url: `${SITE_URL}/tu-vung/${word.level.toLowerCase()}`,
    },
  };
}
