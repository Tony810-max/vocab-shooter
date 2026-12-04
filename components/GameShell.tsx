"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import clsx from "clsx";
import AdSlot from "@/components/AdSlot";
import { createClient } from "@/lib/supabase/client";
import { getWordBySlug } from "@/lib/vocab";

// Game canvas chỉ chạy ở client: tải lười (ssr:false) để không chặn first paint
// và HTML SEO của trang chủ.
const VocabGame = dynamic(() => import("@/components/VocabGame"), { ssr: false });

/**
 * Khu vực chơi game + quảng cáo XUNG QUANH game.
 *
 * - Quảng cáo chỉ nằm quanh game (banner trên/dưới, rail trái/phải) và ngay
 *   DƯỚI popup kết thúc game. KHÔNG có quảng cáo trong game hay trong popup.
 * - Rail trái/phải chỉ hiện trên màn hình rộng (min-width 1280px, xem globals.css).
 * - Toàn màn hình (Fullscreen API) hoặc chế độ Phóng to sẽ ẨN toàn bộ quảng cáo
 *   qua state — vì các khung quảng cáo nằm ngoài phần tử fullscreen nên không
 *   thể chỉ dùng CSS :fullscreen. Thoát fullscreen / thu nhỏ thì quảng cáo hiện lại.
 */
export default function GameShell() {
  const gameWrapRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [enlarged, setEnlarged] = useState(false);
  // Đã đăng nhập hay chưa — đọc session ở client MỘT lần khi mount, chỉ để
  // game biết có nên lưu tiến trình cuối ván hay không (header vẫn lấy user
  // ở server, đây không phải nguồn trạng thái đăng nhập của site).
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    let alive = true;
    createClient()
      .auth.getSession()
      .then(({ data }) => {
        if (alive) setIsLoggedIn(!!data.session);
      })
      .catch(() => {
        /* Supabase chưa cấu hình / lỗi mạng: coi như khách, game vẫn chơi được. */
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await gameWrapRef.current?.requestFullscreen();
      }
    } catch {
      /* Fullscreen không khả dụng (vd: iframe bị chặn): bỏ qua */
    }
  }, []);

  const toggleEnlarge = useCallback(() => setEnlarged((v) => !v), []);

  const adsVisible = !isFullscreen && !enlarged;

  return (
    <div id="game" className={clsx("game-layout", enlarged && "enlarged")}>
      {adsVisible && <AdSlot slot="topBanner" />}

      <div className="game-with-rails">
        {adsVisible && (
          <aside className="ad-rail ad-rail-left" aria-label="Quảng cáo">
            <AdSlot slot="leftRail" variant="rail" />
          </aside>
        )}

        <div className="game-center" ref={gameWrapRef}>
          <Suspense fallback={null}>
            <GameWithWord
              isFullscreen={isFullscreen}
              enlarged={enlarged}
              isLoggedIn={isLoggedIn}
              onToggleFullscreen={toggleFullscreen}
              onToggleEnlarge={toggleEnlarge}
            />
          </Suspense>
        </div>

        {adsVisible && (
          <aside className="ad-rail ad-rail-right" aria-label="Quảng cáo">
            <AdSlot slot="rightRail" variant="rail" />
          </aside>
        )}
      </div>

      {adsVisible && <AdSlot slot="bottomBanner" />}
    </div>
  );
}

/** Đọc ?word=<slug> (deep-link từ trang từ vựng) và nạp từ đó vào game. */
function GameWithWord(props: {
  isFullscreen: boolean;
  enlarged: boolean;
  isLoggedIn: boolean;
  onToggleFullscreen: () => void;
  onToggleEnlarge: () => void;
}) {
  const searchParams = useSearchParams();
  const slug = searchParams.get("word") ?? "";
  // Tìm từ theo slug trên mọi level (slug là duy nhất trong toàn bộ từ vựng).
  const initialWord = slug
    ? ((["A1", "A2", "B1", "B2"] as const)
        .map((level) => getWordBySlug(level, slug))
        .find((w) => w !== undefined) ?? null)
    : null;
  return <VocabGame initialWord={initialWord} {...props} />;
}
