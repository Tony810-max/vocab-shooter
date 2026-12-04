// Chuỗi ngày chơi liên tục (streak) — CHỈ tính cho người đã đăng nhập.
// Một ngày được tính khi user chơi xong ít nhất 1 ván (POST /api/progress).
// "Hôm nay" tính theo giờ Việt Nam (Asia/Bangkok), vì người chơi ở VN:
// dùng UTC thì chuỗi có thể đứt/giữ sai vào lúc nửa đêm.

export interface StreakInfo {
  current: number;
  longest: number;
  lastPlayedDate: string | null; // YYYY-MM-DD (giờ VN)
  playedToday: boolean;
}

/** Ngày YYYY-MM-DD theo giờ VN, lệch offsetDays ngày so với hôm nay. */
export function bangkokDate(offsetDays = 0): string {
  const d = new Date(Date.now() + offsetDays * 86400000);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

/**
 * Tính chuỗi mới từ chuỗi cũ + ngày chơi hôm nay (giờ VN).
 * - Chưa có chuỗi: bắt đầu 1.
 * - Đã chơi hôm nay rồi: giữ nguyên.
 * - Chơi hôm qua: +1 (chuỗi dài nhất cập nhật theo).
 * - Lâu hơn: đứt chuỗi, bắt đầu lại từ 1.
 */
export function nextStreak(
  prev: { current_streak: number; longest_streak: number; last_played_date: string | null } | null,
  today: string,
  yesterday: string,
): { current: number; longest: number } {
  if (!prev || !prev.last_played_date) return { current: 1, longest: 1 };
  if (prev.last_played_date === today) {
    return { current: prev.current_streak, longest: prev.longest_streak };
  }
  if (prev.last_played_date === yesterday) {
    const current = prev.current_streak + 1;
    return { current, longest: Math.max(prev.longest_streak, current) };
  }
  return { current: 1, longest: Math.max(prev.longest_streak, 1) };
}
