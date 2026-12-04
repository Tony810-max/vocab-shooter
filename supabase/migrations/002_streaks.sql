-- Vocab Shooter — chuỗi ngày chơi liên tục (streak), CHỈ cho user đã đăng nhập.
-- CHẠY 1 LẦN trong Supabase Dashboard → SQL Editor (sau 001_auth_progress.sql).
-- App cập nhật bảng này trong POST /api/progress mỗi khi user chơi xong 1 ván
-- (xem lib/streak.ts: "hôm nay" tính theo giờ Việt Nam Asia/Bangkok).
-- Nếu chưa chạy migration này, streak chỉ đơn giản là không hiện (API bắt lỗi
-- và bỏ qua) — game và tiến trình vẫn lưu bình thường.

create table if not exists public.user_streaks (
  user_id uuid primary key references auth.users (id) on delete cascade,
  current_streak int not null default 0,
  longest_streak int not null default 0,
  -- Ngày chơi gần nhất, YYYY-MM-DD theo giờ Việt Nam (app tự tính).
  last_played_date date,
  updated_at timestamptz not null default now()
);

-- Mỗi user chỉ được chạm vào hàng streak của chính mình.
alter table public.user_streaks enable row level security;

drop policy if exists "user_streaks: own rows" on public.user_streaks;
create policy "user_streaks: own rows" on public.user_streaks
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
