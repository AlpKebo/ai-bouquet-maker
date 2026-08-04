import { supabase } from "@/lib/supabase";

export async function GET() {
  const { data, error } = await supabase
    .from("bouquets")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(24);

  if (error) {
    console.error("Supabase hatası:", error);
    return Response.json(
      { error: "Geçmiş buketler alınamadı." },
      { status: 500 }
    );
  }

  return Response.json({ bouquets: data });
}
