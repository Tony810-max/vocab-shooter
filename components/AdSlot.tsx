"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import {
  ADSENSE_CLIENT_ID,
  AD_SLOTS,
  hasRealClientId,
  hasRealSlot,
  type AdSlotName,
} from "@/lib/ads-config";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

const ADS_SCRIPT_SRC = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js";

let adsScriptPromise: Promise<void> | null = null;

function loadAdsScript(): Promise<void> {
  if (typeof document === "undefined") return Promise.resolve();
  if (adsScriptPromise) return adsScriptPromise;
  const existing = document.querySelector(`script[src^="${ADS_SCRIPT_SRC}"]`);
  if (existing) {
    adsScriptPromise = Promise.resolve();
    return adsScriptPromise;
  }
  adsScriptPromise = new Promise<void>((resolve) => {
    const s = document.createElement("script");
    s.async = true;
    s.src = `${ADS_SCRIPT_SRC}?client=${encodeURIComponent(ADSENSE_CLIENT_ID)}`;
    s.setAttribute("crossorigin", "anonymous");
    s.onload = () => resolve();
    s.onerror = () => resolve(); // lỗi tải -> vẫn giữ khung trống
    document.head.appendChild(s);
  });
  return adsScriptPromise;
}

/**
 * Một vị trí quảng cáo AdSense.
 * - Chưa có Publisher ID thật: hiển thị khung placeholder (không tải script AdSense).
 * - Đã có ID thật: chỉ tải script AdSense + push ad unit khi slot tới gần viewport
 *   (IntersectionObserver), để quảng cáo không chặn LCP.
 * - Khung luôn giữ chiều cao tối thiểu (xem globals.css) để tránh layout shift (CLS).
 */
export default function AdSlot({
  slot,
  variant = "banner",
}: {
  slot: AdSlotName;
  variant?: "banner" | "rail";
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const pushedRef = useRef(false);
  const [nearViewport, setNearViewport] = useState(false);
  const real = hasRealClientId() && hasRealSlot(AD_SLOTS[slot]);

  useEffect(() => {
    if (!real) return;
    const el = wrapRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setNearViewport(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNearViewport(true);
          obs.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [real]);

  useEffect(() => {
    if (!real || !nearViewport || pushedRef.current) return;
    pushedRef.current = true;
    void loadAdsScript().then(() => {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch {
        /* AdSense push thất bại: giữ khung trống */
      }
    });
  }, [real, nearViewport]);

  const className = clsx(
    "ad-slot",
    variant === "rail" && "ad-rail-slot",
    !real && "ad-placeholder",
  );

  if (!real) {
    return (
      <div ref={wrapRef} className={className} aria-label="Quảng cáo">
        <div className="ad-placeholder-inner">
          <span className="ad-placeholder-label">QUẢNG CÁO</span>
          <p>
            Quảng cáo Google AdSense sẽ hiển thị tại đây sau khi bạn nhập Publisher ID và được
            duyệt.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div ref={wrapRef} className={className} aria-label="Quảng cáo">
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={ADSENSE_CLIENT_ID}
        data-ad-slot={AD_SLOTS[slot]}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
