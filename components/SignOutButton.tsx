// Nút Đăng xuất: signOut ở client rồi refresh để header cập nhật.
// Không xóa tiến trình đã lưu — dữ liệu vẫn ở trong tài khoản.
"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SignOutButton() {
  const router = useRouter();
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
      Đăng xuất
    </button>
  );
}
