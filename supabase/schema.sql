-- ai-bouquet-maker — Supabase şeması
--
-- Bu dosyayı Supabase panelinde SQL Editor'e yapıştırıp çalıştır.
-- Tekrar tekrar çalıştırılabilir: var olan kolonlara dokunmaz.
--
-- Konsept değişikliği notu: tablo başta tek bir kişi ("Eda") için
-- yazılmıştı. Artık her kullanıcı kendi buketini kendi bilgileriyle
-- ürettiği için isim/tarih/mesaj alanları satır başına saklanıyor.

create table if not exists public.bouquets (
  id uuid primary key default gen_random_uuid(),
  recipient text,
  reason text,
  description text,
  flowers text[] not null default '{}',
  style text,
  image_url text not null,
  created_at timestamptz not null default now()
);

-- Kişiselleştirme alanları
alter table public.bouquets
  add column if not exists sender_name text,     -- buketi hazırlayan
  add column if not exists message text,         -- kız arkadaşına yazılan not
  add column if not exists special_date text,    -- "12.03.2024" gibi, serbest metin
  add column if not exists date_label text;      -- "Tanışma tarihimiz" gibi

-- Paylaşım ve kötüye kullanım kontrolü
alter table public.bouquets
  add column if not exists share_id text,        -- /b/<share_id> linkindeki tahmin edilemez kimlik
  add column if not exists ip_hash text;         -- ham IP değil, tuzlanmış hash

create unique index if not exists bouquets_share_id_key
  on public.bouquets (share_id);

-- Günlük limit sorgusu bu indeksi kullanıyor.
create index if not exists bouquets_ip_hash_created_at_idx
  on public.bouquets (ip_hash, created_at desc);

-- Galeri sorgusu (en yeni 24 kayıt) için.
create index if not exists bouquets_created_at_idx
  on public.bouquets (created_at desc);

-- --------------------------------------------------------------------
-- RLS — SADECE service role anahtarını ayarladıktan SONRA çalıştır.
--
-- Tüm okuma/yazma sunucu tarafındaki API route'larından yapılıyor,
-- tarayıcı Supabase'e hiç doğrudan gitmiyor. Aşağıdaki satır tabloyu
-- dışarıdan tamamen kapatır; service role anahtarı RLS'i baypas ettiği
-- için uygulama çalışmaya devam eder.
--
-- ÖNCE: Supabase > Project Settings > API > service_role anahtarını kopyala,
--       .env.local ve Vercel'e SUPABASE_SERVICE_ROLE_KEY olarak ekle.
-- SONRA: bu satırın başındaki yorumu kaldırıp çalıştır.
--
-- Anahtarı eklemeden bunu çalıştırırsan tüm sorgular boş döner ve site durur.
--
-- alter table public.bouquets enable row level security;
