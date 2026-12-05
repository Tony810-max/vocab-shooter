import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  // Không ghi tên brand ở đây: template ở layout tự thêm
  // " | Vocab Shooter — Xạ thủ bắn từ vựng" (trước đây bị lặp tên 2 lần).
  title: "Chính sách bảo mật",
  description:
    "Chính sách bảo mật của Vocab Shooter: game không thu thập thông tin cá nhân, điểm cao nhất chỉ lưu trên trình duyệt của bạn. Thông tin về Google AdSense, Google Tag Manager / Analytics và cookie.",
  canonical: "/privacy",
});

export default function PrivacyPage() {
  return (
    <main className="privacy-page">
      <h1>Chính sách bảo mật / Privacy Policy</h1>
      <p>
        <Link href="/">← Quay lại game / Back to game</Link>
      </p>

      <h2>1. Dữ liệu chúng tôi lưu trữ (tiếng Việt)</h2>
      <p>
        Vocab Shooter là một trò chơi web tĩnh. Chúng tôi <b>không thu thập</b> tên, email hay bất
        kỳ thông tin cá nhân nào của bạn. Điểm cao nhất (best score) chỉ được lưu{" "}
        <b>trên trình duyệt của chính bạn</b> (localStorage) và không bao giờ được gửi đi đâu.
      </p>

      <h2>2. Google AdSense và cookie</h2>
      <p>
        Trang này sử dụng <b>Google AdSense</b> để hiển thị quảng cáo. Google và các đối tác của
        Google có thể sử dụng <b>cookie</b> để hiển thị quảng cáo phù hợp với sở thích của bạn, dựa
        trên các trang web bạn đã truy cập trước đây (quảng cáo cá nhân hóa). Bạn có thể tắt quảng
        cáo cá nhân hóa bất cứ lúc nào tại{" "}
        <a href="https://adssettings.google.com" target="_blank" rel="noopener">
          Cài đặt quảng cáo của Google
        </a>{" "}
        hoặc truy cập{" "}
        <a href="https://www.aboutads.info/choices" target="_blank" rel="noopener">
          aboutads.info/choices
        </a>{" "}
        để từ chối cookie của bên thứ ba.
      </p>
      <p>
        Quảng cáo chỉ được hiển thị sau khi trang web được Google phê duyệt và bạn đã cấu hình đúng
        Publisher ID. Trước thời điểm đó, trang chỉ hiển thị khung quảng cáo mẫu, không tải bất kỳ
        cookie quảng cáo nào. Quảng cáo chỉ hiển thị <b>xung quanh khu vực game</b> (banner
        trên/dưới, hai bên game) — không có quảng cáo trong game.
      </p>

      <h2>3. Google Tag Manager và thống kê truy cập</h2>
      <p>
        Trang này sử dụng <b>Google Tag Manager</b> (container GTM-P6J4LNV7) để quản lý các thẻ đo
        lường, trong đó có <b>Google Analytics 4</b>. Google có thể thu thập dữ liệu sử dụng ẩn danh
        như số lượt truy cập, trang đã xem và thời gian sử dụng — không kèm tên, email hay thông tin
        nhận dạng cá nhân của bạn. Bạn có thể tắt tính năng này bằng tiện ích{" "}
        <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener">
          Google Analytics Opt-out
        </a>
        .
      </p>

      <h2>4. Liên kết bên ngoài</h2>
      <p>
        Trang có thể chứa liên kết tới trang web khác (ví dụ: GitHub). Chúng tôi không chịu trách
        nhiệm về nội dung hay chính sách bảo mật của các trang đó.
      </p>

      <h2>5. Trẻ em</h2>
      <p>Trò chơi phù hợp với mọi lứa tuổi và không thu thập dữ liệu từ trẻ em.</p>

      <hr />

      <h2>1. Data we store (English)</h2>
      <p>
        Vocab Shooter is a static web game. We do <b>not collect</b> your name, email or any
        personal information. Your best score is stored only in <b>your own browser</b>{" "}
        (localStorage) and is never sent anywhere.
      </p>

      <h2>2. Google AdSense and cookies</h2>
      <p>
        This site uses <b>Google AdSense</b> to display ads. Google and its partners may use{" "}
        <b>cookies</b> to serve ads based on your prior visits to this or other websites
        (personalized advertising). You can opt out of personalized advertising at any time in{" "}
        <a href="https://adssettings.google.com" target="_blank" rel="noopener">
          Google Ads Settings
        </a>{" "}
        or at{" "}
        <a href="https://www.aboutads.info/choices" target="_blank" rel="noopener">
          aboutads.info/choices
        </a>
        .
      </p>
      <p>
        Ads are only served after the site is approved by Google and a valid Publisher ID is
        configured. Before that, the page only shows placeholder ad boxes and loads no advertising
        cookies. Ads appear only <b>around the game area</b> (top/bottom banners, side rails) —
        never inside the game.
      </p>

      <h2>3. Google Tag Manager and analytics</h2>
      <p>
        This site uses <b>Google Tag Manager</b> (container GTM-P6J4LNV7) to manage measurement
        tags, including <b>Google Analytics 4</b>. Google may collect anonymous usage data such as
        page views and time spent on the site — without your name, email or any personally
        identifying information. You can opt out with the{" "}
        <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener">
          Google Analytics Opt-out add-on
        </a>
        .
      </p>

      <h2>4. External links</h2>
      <p>
        The site may link to other websites (e.g. GitHub). We are not responsible for their content
        or privacy practices.
      </p>

      <h2>5. Children</h2>
      <p>The game is suitable for all ages and collects no data from children.</p>

      <p>
        <em>Cập nhật lần cuối / Last updated: 05/12/2026</em>
      </p>
      <p>
        <Link href="/">← Quay lại game / Back to game</Link>
      </p>
    </main>
  );
}
