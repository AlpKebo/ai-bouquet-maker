import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;

// Tabloya sadece sunucu tarafı (API route'ları ve sürpriz sayfası) dokunuyor,
// tarayıcı Supabase'e hiç gitmiyor. Bu yüzden service role anahtarı burada
// güvenle kullanılabiliyor ve RLS'i açık bırakmamızı sağlıyor.
//
// Anahtar yoksa anon anahtara düşüyoruz: RLS kapalıysa bu da çalışır, ama
// RLS'i açtıysan service role şart — aksi hâlde tüm sorgular boş döner.
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const anonKey = process.env.SUPABASE_ANON_KEY;
const key = serviceKey || anonKey;

if (!url || !key) {
  throw new Error(
    "SUPABASE_URL ve SUPABASE_SERVICE_ROLE_KEY (ya da SUPABASE_ANON_KEY) tanımlı değil. .env.local dosyasını kontrol et."
  );
}

if (!serviceKey) {
  console.warn(
    "SUPABASE_SERVICE_ROLE_KEY yok, anon anahtar kullanılıyor. bouquets tablosunda RLS açıksa sorgular boş dönecek."
  );
}

export const supabase = createClient(url, key, {
  auth: { persistSession: false },
});
