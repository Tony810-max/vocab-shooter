import Link from "next/link";
import Faq from "@/components/Faq";
import GameShell from "@/components/GameShell";
import { pageMetadata } from "@/lib/seo";
import { LEVELS, LEVEL_META, TOPIC_LABELS, VOCAB, getWordsByLevel, wordSlug } from "@/lib/vocab";

export const metadata = pageMetadata({
  // Tiêu đề trang chủ = tiêu đề mặc định ở layout (Next.js không ghép thêm
  // hậu tố template khi tiêu đề bằng đúng default) — giữ 2 chỗ này giống
  // nhau khi đổi tiêu đề.
  title: "Vocab Shooter — Game Học Từ Vựng Tiếng Anh Miễn Phí",
  description: `Chơi trò chơi bắn cá để học ${VOCAB.length} từ vựng tiếng Anh A1–B2: nhìn từ, gõ đúng, bắn cá! Miễn phí, chơi ngay trên trình duyệt, có bàn phím ảo cho điện thoại.`,
  keywords: [
    "vocab shooter",
    "game học từ vựng",
    "game từ vựng tiếng anh",
    "trò chơi học từ vựng",
    "game gõ từ tiếng anh",
    "từ vựng tiếng anh A1 B2",
    "typing game tiếng anh",
    "học tiếng anh qua game",
    "học từ vựng qua game",
    "game toeic từ vựng",
  ],
  canonical: "/",
});

const FAQ = [
  {
    q: "Vocab Shooter là game gì?",
    a: `Vocab Shooter (Xạ thủ bắn từ vựng) là game gõ phím luyện từ vựng tiếng Anh: cá bơi qua màn hình mang theo từ tiếng Anh, bạn gõ đúng từ để bắn hạ cá. Game có ${VOCAB.length} từ vựng trình độ A1–B2, chơi miễn phí ngay trên trình duyệt.`,
  },
  {
    q: "Chơi Vocab Shooter như thế nào?",
    a: "Chọn trình độ (A1/A2/B1/B2) và chủ đề rồi bấm Bắt đầu chơi. Gõ chữ cái đầu tiên của một từ để nhắm bắn con cá đó, gõ tiếp các chữ còn lại để bắt cá. Gõ sai không mất tim, nhưng cá thoát khỏi màn hình sẽ mất 1 tim (bắt đầu với 5 tim). Bắt đủ 8 cá để lên level.",
  },
  {
    q: "Game có bao nhiêu từ vựng?",
    a: `Game có ${VOCAB.length} từ vựng tiếng Anh kèm nghĩa tiếng Việt và câu ví dụ — 120 từ gốc A1–B2 (30 từ mỗi trình độ) cộng hơn 1.300 từ TOEIC thường gặp, thuộc 3 chủ đề Đời sống, Công việc & Học tập, Du lịch.`,
  },
  {
    q: "Chơi trên điện thoại được không?",
    a: "Được. Chạm vào game để mở bàn phím ảo, từ đang nhắm hiển thị to ở phía dưới màn hình để bạn dễ theo dõi.",
  },
  {
    q: "Điểm cao nhất có được lưu lại không?",
    a: "Có. Điểm cao nhất (best score) được lưu trên chính trình duyệt của bạn (localStorage). Nếu đăng nhập, kết quả mỗi ván còn được lưu vào tài khoản và xem lại ở trang Hồ sơ.",
  },
  {
    q: "Game có miễn phí không?",
    a: "Có, Vocab Shooter hoàn toàn miễn phí. Trang có hiển thị quảng cáo Google AdSense xung quanh khu vực game để duy trì hoạt động.",
  },
];

export default function HomePage() {
  return (
    <>
      <GameShell />

      <section className="seo-section" aria-label="Giới thiệu game">
        <h2>Cách chơi / How to play</h2>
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
            Gõ xong cả từ: cá bị bắt, <b>+10 điểm × combo</b> (combo tối đa x5).
          </li>
          <li>
            Gõ sai không mất tim, chỉ rung cá và tính vào độ chính xác. Cá thoát khỏi màn hình:{" "}
            <b>mất 1 ❤️</b> (bắt đầu với 5 tim), combo reset. Hết tim là hết game.
          </li>
          <li>
            Bắt đủ <b>8 cá</b> lên 1 level: cá bơi nhanh hơn, từ dài hơn.
          </li>
        </ol>
        <p className="en">
          Fish swim by carrying English words. Type the word to shoot the fish! Typos don&apos;t
          cost a heart, but a fish that escapes costs 1 heart. Catch 8 fish to level up.
        </p>
        <p>
          Phím tắt: <b>Esc</b> tạm dừng / chơi tiếp • <b>Enter</b> bắt đầu / chơi lại. Chữ <b>P</b>{" "}
          và <b>M</b> trong từ vẫn gõ bình thường (không còn pause/mute oan). Trên điện thoại: chạm
          vào game để mở bàn phím ảo. Nút <b>Toàn màn hình</b> giúp chơi tập trung (quảng cáo sẽ ẩn
          khi toàn màn hình), nút <b>Phóng to</b> mở rộng khung game.
        </p>
        <p>
          Xem hướng dẫn đầy đủ tại trang <Link href="/cach-choi">Cách chơi</Link>.
        </p>
      </section>

      <section className="seo-section" aria-label="Tính năng">
        <h2>Vì sao nên chơi Vocab Shooter?</h2>
        <ul>
          <li>
            <b>{VOCAB.length} từ vựng A1–B2</b> kèm nghĩa tiếng Việt, phiên âm và câu ví dụ — học từ
            trong ngữ cảnh, không học vẹt.
          </li>
          <li>
            <b>Luyện gõ phím 10 ngón</b> qua vòng lặp nhìn từ → gõ → bắn cá, kèm đo WPM và độ chính
            xác.
          </li>
          <li>
            <b>Combo x5, lên level, kỷ lục cá nhân</b> — càng chơi càng gây nghiện, càng nhớ từ lâu.
          </li>
          <li>
            <b>Từ đúng và từ bị thoát đều được liệt kê cuối game</b> kèm nghĩa để ôn lại ngay — sai
            đâu học đó.
          </li>
          <li>
            <b>Chơi mọi nơi:</b> máy tính và điện thoại, không cần cài đặt. Đăng nhập để lưu tiến
            trình, chơi khách vẫn lưu điểm trên trình duyệt.
          </li>
        </ul>
      </section>

      <section className="seo-section" aria-label="Từ vựng theo trình độ">
        <h2>Từ vựng theo trình độ</h2>
        <div className="level-cards">
          {LEVELS.map((level) => {
            const words = getWordsByLevel(level);
            return (
              <Link key={level} className="level-card" href={`/tu-vung/${level.toLowerCase()}`}>
                <strong>{LEVEL_META[level].label}</strong>
                <span>
                  {words.length} từ — {LEVEL_META[level].desc}
                </span>
              </Link>
            );
          })}
        </div>
        <p>
          Xem toàn bộ {VOCAB.length} từ tại <Link href="/tu-vung">danh sách từ vựng</Link>. Mỗi từ
          có trang riêng với nghĩa, ví dụ và nút &ldquo;Chơi từ này trong game&rdquo; — ví dụ:{" "}
          <Link href={`/tu-vung/b1/${wordSlug("register")}`}>register</Link>,{" "}
          <Link href={`/tu-vung/b1/${wordSlug("inclusion")}`}>inclusion</Link>,{" "}
          <Link href={`/tu-vung/b2/${wordSlug("red herring")}`}>red herring</Link>.
        </p>
        <p>
          Chủ đề: {Object.values(TOPIC_LABELS).join(" • ")} — chọn chủ đề khi bắt đầu game để chỉ
          luyện từ thuộc chủ đề đó.
        </p>
      </section>

      <Faq items={FAQ} />
    </>
  );
}
