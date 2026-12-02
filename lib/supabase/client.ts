// Supabase client cho trình duyệt (dùng trong Client Components).
// Đọc URL + anon key từ biến môi trường NEXT_PUBLIC_*.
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
  return createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}
