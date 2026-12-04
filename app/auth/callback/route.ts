// Callback sau khi bấm link trong email (Supabase Auth):
// đổi `code` lấy session rồi chuyển về trang đích.
// - Xác thực email (flow=verify, mặc định): về /dang-nhap?verified=1 để
//   hiện toast "đã xác thực thành công" (trước đây về trang chủ, không có
//   thông báo gì nên user không biết mình đã xác thực xong).
// - Đặt lại mật khẩu (flow=reset): về ?next=... (/ho-so) để đổi mật khẩu mới.
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";
  const safeNext = next.startsWith("/") ? next : "/";
  const flow = searchParams.get("flow");
  const destination = flow === "reset" ? safeNext : "/dang-nhap?verified=1";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const forwardedHost = request.headers.get("x-forwarded-host");
      if (origin.includes("localhost")) {
        return NextResponse.redirect(`${origin}${destination}`);
      }
      if (forwardedHost) {
        return NextResponse.redirect(`https://${forwardedHost}${destination}`);
      }
      return NextResponse.redirect(`${origin}${destination}`);
    }
  }

  // Không có code hoặc đổi code lỗi: quay về trang đăng nhập kèm lỗi.
  return NextResponse.redirect(`${origin}/dang-nhap?error=callback`);
}
