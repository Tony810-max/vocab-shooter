// Đọc tiến trình chơi của một user từ bảng game_sessions.
// Dùng chung cho API route GET /api/progress và trang /ho-so.
// Mọi truy vấn đều chạy với quyền của chính user đó (RLS chỉ cho xem
// hàng của mình) nên hàm này không bao giờ thấy dữ liệu của người khác.
import type { SupabaseClient } from "@supabase/supabase-js";
import { bangkokDate, type StreakInfo } from "./streak";

export interface GameSessionRow {
  id: string;
  score: number;
  level: number;
  wpm: number;
  accuracy: number;
  correct_count: number;
  missed_count: number;
  max_combo: number;
  played_at: string;
}

export interface ProgressSummary {
  bestScore: number;
  totalGames: number;
  totalCorrect: number;
  bestWpm: number;
  recent: GameSessionRow[];
  /** null khi chưa chạy migration 002 hoặc user chưa có chuỗi nào. */
  streak: StreakInfo | null;
}

/** Đọc chuỗi ngày chơi của user (null khi chưa có bảng/hàng — không throw). */
export async function getStreak(
  supabase: SupabaseClient,
  userId: string,
): Promise<StreakInfo | null> {
  const { data, error } = await supabase
    .from("user_streaks")
    .select("current_streak, longest_streak, last_played_date")
    .eq("user_id", userId)
    .maybeSingle();
  if (error || !data) return null;
  const last = (data.last_played_date as string | null) ?? null;
  return {
    current: data.current_streak ?? 0,
    longest: data.longest_streak ?? 0,
    lastPlayedDate: last,
    playedToday: last === bangkokDate(),
  };
}

export async function getProgressSummary(
  supabase: SupabaseClient,
  userId: string,
): Promise<ProgressSummary> {
  const empty: ProgressSummary = {
    bestScore: 0,
    totalGames: 0,
    totalCorrect: 0,
    bestWpm: 0,
    recent: [],
    streak: null,
  };

  // Tổng hợp: lấy tối đa 1000 ván gần nhất để tính (đủ cho game cá nhân).
  const {
    data: all,
    count,
    error,
  } = await supabase
    .from("game_sessions")
    .select("score, wpm, correct_count", { count: "exact" })
    .eq("user_id", userId)
    .order("played_at", { ascending: false })
    .limit(1000);
  if (error) return empty;

  const rows = all ?? [];
  const summary: ProgressSummary = {
    bestScore: rows.reduce((m, r) => Math.max(m, r.score ?? 0), 0),
    totalGames: count ?? rows.length,
    totalCorrect: rows.reduce((s, r) => s + (r.correct_count ?? 0), 0),
    bestWpm: rows.reduce((m, r) => Math.max(m, r.wpm ?? 0), 0),
    recent: [],
    streak: null,
  };

  // 20 ván gần nhất (đủ cột để hiển thị bảng).
  const { data: recent, error: recentError } = await supabase
    .from("game_sessions")
    .select("id, score, level, wpm, accuracy, correct_count, missed_count, max_combo, played_at")
    .eq("user_id", userId)
    .order("played_at", { ascending: false })
    .limit(20);
  if (!recentError && recent) summary.recent = recent as GameSessionRow[];

  summary.streak = await getStreak(supabase, userId);

  return summary;
}
