-- Vocab Shooter — bảng hồ sơ + lịch sử chơi (Supabase Auth + Postgres).
-- CHẠY 1 LẦN trong Supabase Dashboard → SQL Editor, với role postgres
-- (mặc định của SQL Editor). Không cần service_role key trong app:
-- app chỉ dùng anon key, mọi quyền đều qua RLS dưới đây.

-- 1) Hồ sơ người chơi: 1 hàng / user, tạo tự động khi đăng ký (trigger cuối file).
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);

-- 2) Lịch sử từng ván game.
create table if not exists public.game_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  score int not null default 0,
  level int not null default 1,
  wpm int not null default 0,
  accuracy int not null default 0,
  correct_count int not null default 0,
  missed_count int not null default 0,
  max_combo int not null default 0,
  words_correct jsonb not null default '[]'::jsonb,
  words_missed jsonb not null default '[]'::jsonb,
  played_at timestamptz not null default now()
);
create index if not exists game_sessions_user_played_idx
  on public.game_sessions (user_id, played_at desc);

-- 3) Row Level Security: mỗi user chỉ được chạm vào hàng của chính mình.
alter table public.profiles enable row level security;
alter table public.game_sessions enable row level security;

drop policy if exists "profiles: own rows" on public.profiles;
create policy "profiles: own rows" on public.profiles
  for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "game_sessions: own rows" on public.game_sessions;
create policy "game_sessions: own rows" on public.game_sessions
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 4) Tự tạo profile khi có user mới đăng ký (trigger chuẩn của Supabase).
--    Chạy với quyền của postgres trong SQL Editor; hàm có SECURITY DEFINER
--    để insert được vào public.profiles bất chấp RLS.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data ->> 'display_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
