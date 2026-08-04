import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;
const anonKey = process.env.SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error(
    "SUPABASE_URL veya SUPABASE_ANON_KEY tanımlı değil. .env.local dosyasını kontrol et."
  );
}

// Sadece sunucu tarafında kullanılır (API route'ları).
export const supabase = createClient(url, anonKey);
