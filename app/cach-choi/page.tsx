import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  // Không ghi tên brand ở đây: template ở layout tự thêm
  // " | Vocab Shooter — Xạ thủ bắn từ vựng" (trước đây bị lặp tên 2 lần).
  title: "Cách chơi game học từ vựng",
  description:
    "Hướng dẫn chơi Vocab Shooter: chọn trình độ và chủ đề, gõ từ tiếng Anh để bắn cá, combo x5, lên level mỗi 8 cá. Phím tắt Esc tạm dừng/tiếp tục, Enter bắt đầu. Chơi được trên điện thoại.",
  keywords: ["cách chơi vocab shooter", "hướng dẫn chơi game từ vựng", "game gõ phím"],
  canonical: "/cach-choi",
});

export default function HowToPlayPage() {
  return (
    <>
      <div className="page-head">
        <h1>Cách chơi Vocab Shooter</h1>
        <p>Hướng dẫn chi tiết bằng tiếng Việt và tiếng Anh.</p>
      </div>

      <section className="seo-section">
        <h2>Luật chơi (tiếng Việt)</h2>
        <ol>
          <li>
            Chọn <b>trình độ</b> (A1 / A2 / B1 / B2) và <b>chủ đề</b> (Đời sống / Công việc &amp;
            Học tập / Du lịch), bấm <b>Bắt đầu chơi</b>.
          </li>
          <li>
            Cá bơi từ phải sang trái, mỗi con mang một từ tiếng Anh. Nghĩa tiếng Việt hiện phía trên
            con cá đang nhắm.
          </li>
          <li>
            Gõ chữ cái đầu tiên của một từ để nhắm bắn con cá đó (con gần mép trái nhất được ưu
            tiên). Gõ tiếp các chữ còn lại — chữ đúng chuyển màu xanh lá, đạn bong bóng bay ra từ
            bạch tuộc.
          </li>
          <li>
            Gõ xong cả từ: cá bị bắt, <b>+10 điểm × combo</b> (combo tối đa x5). Bắt liên tiếp không
            để cá thoát sẽ tăng combo.
          </li>
          <li>
            Gõ sai không mất tim, chỉ rung cá và tính vào độ chính xác. Cá thoát khỏi màn hình:{" "}
            <b>mất 1 ❤️</b> (bắt đầu với 5 tim), combo reset. Hết tim là hết game.
          </li>
          <li>
            Bắt đủ <b>8 cá</b> lên 1 level: cá bơi nhanh hơn, từ dài hơn.
          </li>
          <li>
            Màn hình kết thúc hiển thị điểm, WPM, độ chính xác, kỷ lục và hai danh sách:{" "}
            <b>từ đã bắt đúng</b> và <b>từ bị bỏ lỡ</b> — mỗi từ kèm nghĩa tiếng Việt, bấm vào để
            xem trang từ chi tiết.
          </li>
        </ol>

        <h2>Phím tắt</h2>
        <ul>
          <li>
            <b>Esc</b> — tạm dừng / chơi tiếp
          </li>
          <li>
            <b>P</b> — chơi tiếp (chỉ khi đang tạm dừng)
          </li>
          <li>
            <b>M</b> — bật / tắt tiếng (chỉ khi không chơi)
          </li>
          <li>
            <b>Enter</b> — bắt đầu / chơi lại
          </li>
        </ul>
        <p>
          Lưu ý: chữ <b>P</b> và <b>M</b> cũng là chữ cái trong nhiều từ (apple, happy, moon...),
          nên lúc đang chơi thì gõ P/M là gõ chữ, không tạm dừng hay tắt tiếng nữa.
        </p>

        <h2>Trên điện thoại</h2>
        <p>
          Chạm vào game để mở bàn phím ảo. Từ đang nhắm hiển thị to ở phía dưới màn hình. Nút{" "}
          <b>Toàn màn hình</b> giúp chơi tập trung (quảng cáo xung quanh sẽ ẩn khi toàn màn hình),
          nút <b>Phóng to</b> mở rộng khung game.
        </p>

        <h2>How to play (English)</h2>
        <ol className="en">
          <li>Pick a level (A1/A2/B1/B2) and a topic, then press Start.</li>
          <li>Fish swim from right to left, each carrying an English word.</li>
          <li>
            Type the first letter of a word to target that fish (the leftmost fish wins), then type
            the rest — correct letters turn green and bubble bullets fly from the octopus.
          </li>
          <li>Finish a word to catch the fish: +10 points × combo (max x5).</li>
          <li>
            Typos don&apos;t cost a heart, but a fish that escapes costs 1 heart (you start with 5).
            Catch 8 fish to level up — fish get faster and words get longer.
          </li>
          <li>
            Game over shows your score, WPM, accuracy, best score and the escaped words to review.
          </li>
        </ol>

        <p>
          <Link href="/">▶ Chơi ngay</Link> • <Link href="/tu-vung">Xem toàn bộ từ vựng A1–B2</Link>
        </p>
      </section>
    </>
  );
}
