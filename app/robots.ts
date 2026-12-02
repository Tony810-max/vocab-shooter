import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Trang riêng tư / kỹ thuật: không cho bot vào.
        disallow: ["/api/", "/auth/", "/ho-so"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
