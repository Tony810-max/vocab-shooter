// API lưu + đọc tiến trình chơi.
// POST /api/progress — lưu một ván game của user đang đăng nhập.
// GET  /api/progress — tổng hợp + 20 ván gần nhất của user đang đăng nhập.
// Cả hai đều yêu cầu đăng nhập (401 khi khách). Không dùng service_role:
// hàng được ghi với user_id = user đang đăng nhập và RLS chỉ cho phép
// mỗi người chạm vào hàng của mình.
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getProgressSummary } from "@/lib/progress";
import { bangkokDate, nextStreak } from "@/lib/streak";

interface ProgressWord {
  word: string;
  meaning: string;
}

function isNumber(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v);
}

function isWordList(v: unknown): v is ProgressWord[] {
  return (
    Array.isArray(v) &&
    v.length <= 200 &&
    v.every(
      (w) =>
        typeof w === "object" &&
        w !== null &&
        typeof (w as { word?: unknown }).word === "string" &&
        (w as { word: string }).word.length > 0 &&
        (w as { word: string }).word.length <= 60 &&
        typeof (w as { meaning?: unknown }).meaning === "string" &&
        (w as { meaning: string }).meaning.length <= 200,
    )
  );
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const b = body as Record<string, unknown>;
  if (
    !isNumber(b.score) ||
    !isNumber(b.level) ||
    !isNumber(b.wpm) ||
    !isNumber(b.accuracy) ||
    !isNumber(b.maxCombo) ||
    !isWordList(b.correct) ||
    !isWordList(b.missed)
  ) {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  const { error } = await supabase.from("game_sessions").insert({
    user_id: user.id,
    score: Math.round(b.score),
    level: Math.round(b.level),
    wpm: Math.round(b.wpm),
    accuracy: Math.round(b.accuracy),
    max_combo: Math.round(b.maxCombo),
    correct_count: b.correct.length,
    missed_count: b.missed.length,
    words_correct: b.correct,
    words_missed: b.missed,
  });
  if (error) {
    return NextResponse.json({ error: "db_error" }, { status: 500 });
  }

  // Cập nhật chuỗi ngày chơi (best-effort: nếu chưa chạy migration 002 thì
  // bảng chưa có — bỏ qua, ván game vẫn được tính là đã lưu).
  let streak: { current: number; longest: number } | null = null;
  try {
    const today = bangkokDate();
    const yesterday = bangkokDate(-1);
    const { data: prev } = await supabase
      .from("user_streaks")
      .select("current_streak, longest_streak, last_played_date")
      .eq("user_id", user.id)
      .maybeSingle();
    streak = nextStreak(
      prev as {
        current_streak: number;
        longest_streak: number;
        last_played_date: string | null;
      } | null,
      today,
      yesterday,
    );
    await supabase.from("user_streaks").upsert({
      user_id: user.id,
      current_streak: streak.current,
      longest_streak: streak.longest,
      last_played_date: today,
      updated_at: new Date().toISOString(),
    });
  } catch {
    streak = null;
  }
  return NextResponse.json({ ok: true, streak }, { status: 201 });
}

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const summary = await getProgressSummary(supabase, user.id);
  return NextResponse.json(summary);
}
