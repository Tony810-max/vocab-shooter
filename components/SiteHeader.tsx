"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * Header site: tiêu đề là <h1> duy nhất khi ở trang chủ,
 * các trang khác dùng <p> để mỗi trang chỉ có đúng một h1 (h1 của nội dung trang).
 */
export default function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const title = (
    <Link href="/" style={{ color: "inherit", textDecoration: "none" }}>
      🎯 Vocab Shooter <span className="subtitle">— Xạ thủ bắn từ vựng</span>
    </Link>
  );

  return (
    <header className="site-header">
      {isHome ? <h1>{title}</h1> : <p className="site-title">{title}</p>}
      <p className="tagline">Nhìn từ • Gõ đúng • Bắn cá • Nhớ từ!</p>
    </header>
  );
}
