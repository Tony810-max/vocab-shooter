// Nút Đăng xuất: signOut ở client rồi refresh để header cập nhật.
// Không xóa tiến trình đã lưu — dữ liệu vẫn ở trong tài khoản.
"use client";

import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import { createClient } from "@/lib/supabase/client";

export default function SignOutButton() {
  const router = useRouter();
  const { t } = useLanguage();
  return (
    <button
      className="link-button"
      type="button"
      onClick={async () => {
        await createClient().auth.signOut();
        router.push("/");
        router.refresh();
      }}
    >
      {t("logout")}
    </button>
  );
}
