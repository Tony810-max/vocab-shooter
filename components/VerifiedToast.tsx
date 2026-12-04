// Toast hiện sau khi bấm link xác thực trong email: /dang-nhap?verified=1
// (thành công) hoặc /dang-nhap?error=callback (link lỗi/hết hạn).
// Trang đăng nhập (server component) truyền verified/error qua props để
// không cần useSearchParams + Suspense. Toast tự tắt sau 6s và dọn sạch
// query param khỏi URL để F5 không hiện lại.
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";

export default function VerifiedToast({ verified, error }: { verified: boolean; error?: string }) {
  const { t } = useLanguage();
  const router = useRouter();
  const show = verified || error === "callback";
  const [visible, setVisible] = useState(show);

  useEffect(() => {
    if (!show) return;
    const timer = setTimeout(() => setVisible(false), 6000);
    // Dọn query param khỏi URL (toast vẫn hiện nhờ state nội bộ).
    router.replace("/dang-nhap", { scroll: false });
    return () => clearTimeout(timer);
    // Chỉ chạy 1 lần khi toast xuất hiện.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show]);

  if (!visible) return null;

  const isError = error === "callback";
  return (
    <div
      className={`toast ${isError ? "toast-error" : "toast-success"}`}
      role={isError ? "alert" : "status"}
    >
      <span className="toast-icon" aria-hidden="true">
        {isError ? (
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          >
            <path d="M12 8v5" />
            <path d="M12 16.5v.01" />
            <circle cx="12" cy="12" r="9" />
          </svg>
        ) : (
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        )}
      </span>
      <span>{isError ? t("callbackErrorToast") : t("verifiedToast")}</span>
      <button
        type="button"
        className="toast-close"
        aria-label={t("close")}
        onClick={() => setVisible(false)}
      >
        ✕
      </button>
    </div>
  );
}
