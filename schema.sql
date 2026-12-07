-- =========================================================
-- BANGKIT — skema database Supabase
-- Jalankan sekali di: Supabase Dashboard > SQL Editor > New query > Run
-- =========================================================

-- 1) Catatan harian: ibadah, olahraga, skripsi, mood, jurnal
create table if not exists public.daily_logs (
  user_id          uuid not null references auth.users(id) on delete cascade,
  log_date         date not null,
  subuh            boolean not null default false,
  zuhur            boolean not null default false,
  asar             boolean not null default false,
  magrib           boolean not null default false,
  isya             boolean not null default false,
  quran            boolean not null default false,
  quran_halaman    int     not null default 0,
  olahraga         boolean not null default false,
  latihan          jsonb   not null default '{}'::jsonb,
  skripsi_jam      numeric not null default 0,
  skripsi_catatan  text,
  mood             int,
  syukur           text,
  pelajaran        text,
  perasaan         text,
  besok            text,
  updated_at       timestamptz not null default now(),
  primary key (user_id, log_date)
);

-- 2) Transaksi keuangan: masuk, keluar, tabung (investasi)
create table if not exists public.transactions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  tgl         date not null default current_date,
  tipe        text not null check (tipe in ('masuk','keluar','tabung')),
  kategori    text not null,
  jumlah      numeric not null check (jumlah > 0),
  catatan     text,
  created_at  timestamptz not null default now()
);
create index if not exists transactions_user_tgl on public.transactions (user_id, tgl);

-- 3) Target hidup
create table if not exists public.goals (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  judul       text not null,
  kategori    text not null default 'Umum',
  tenggat     date,
  status      text not null default 'Belum' check (status in ('Belum','Berjalan','Selesai')),
  catatan     text,
  created_at  timestamptz not null default now()
);

-- 4) Pengaturan pribadi (anggaran, target dana darurat, dll.)
create table if not exists public.settings (
  user_id     uuid primary key references auth.users(id) on delete cascade,
  data        jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);

-- ===== Keamanan: setiap orang hanya bisa melihat datanya sendiri =====
alter table public.daily_logs   enable row level security;
alter table public.transactions enable row level security;
alter table public.goals        enable row level security;
alter table public.settings     enable row level security;

drop policy if exists "own daily_logs"   on public.daily_logs;
drop policy if exists "own transactions" on public.transactions;
drop policy if exists "own goals"        on public.goals;
drop policy if exists "own settings"     on public.settings;

create policy "own daily_logs"   on public.daily_logs   for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own transactions" on public.transactions for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own goals"        on public.goals        for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own settings"     on public.settings     for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
