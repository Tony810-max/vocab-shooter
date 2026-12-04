// Supabase client cho trình duyệt (dùng trong Client Components).
// Đọc URL + anon key từ biến môi trường NEXT_PUBLIC_*.
//
// Anon key ở đây PHẢI là Publishable key (sb_publishable_...) — trong
// Supabase Dashboard → Settings → API Keys, key có nhãn "Publishable".
// TUYỆT ĐỐI KHÔNG điền Secret key (sb_secret_..., tức service_role) vào
// NEXT_PUBLIC_SUPABASE_ANON_KEY: key bí mật lọt ra trình duyệt sẽ bị
// Supabase chặn ("Forbidden use of secret API key in browser") và bị lộ
// công khai trong file JS của site — đã từng xảy ra 2026-12-04, xem MEMORY.
//
// Không bao giờ throw khi biến môi trường thiếu: nếu chưa cấu hình thì dùng
// placeholder để việc build (chạy với env mẫu) không vỡ; lúc đó mọi thao
// tác auth sẽ lỗi mạng và AuthForm sẽ dịch thành thông báo thân thiện.
// KHÔNG dùng service_role key ở đây (và không ở đâu trong app).
import { createBrowserClient } from "@supabase/ssr";

export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://placeholder.supabase.co";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "placeholder";

/** Đã cấu hình Supabase thật hay vẫn đang dùng placeholder? */
export function isSupabaseConfigured(): boolean {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
  const key = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();
  return (
    url.startsWith("https://") &&
    !url.includes("placeholder") &&
    key.length > 10 &&
    key !== "placeholder"
  );
}

export function createClient() {
  if (SUPABASE_ANON_KEY.startsWith("sb_secret_")) {
    // Cấu hình sai: Secret key đã lọt vào biến anon key. Báo rõ trong
    // console để lần sau phát hiện ngay thay vì đọc lỗi khó hiểu của Supabase.
    console.error(
      "NEXT_PUBLIC_SUPABASE_ANON_KEY đang chứa Secret key (sb_secret_...) — hãy thay bằng Publishable key (sb_publishable_...).",
    );
  }
  return createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}
