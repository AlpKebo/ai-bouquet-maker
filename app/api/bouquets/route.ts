import { supabase } from "@/lib/supabase";

// Anonim ilham galerisi.
//
// Site artık tek kişilik değil: her satırda başka birinin sevgilisinin adı,
// özel tarihi ve ona yazdığı not var. Bu yüzden select açıkça sadece üç
// kolonu istiyor — "*" kullanmak kişisel bilgileri dışarı sızdırırdı.
export async function GET() {
  const { data, error } = await supabase
    .from("bouquets")
    .select("image_url, flowers, style")
    .order("created_at", { ascending: false })
    .limit(24);

  if (error) {
    console.error("Supabase hatası:", error);
    return Response.json({ error: "Galeri alınamadı." }, { status: 500 });
  }

  return Response.json({ bouquets: data });
}
