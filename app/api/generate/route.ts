import { fal } from "@fal-ai/client";
import { buildPrompt } from "@/lib/prompt";
import { RECIPIENT_NAME } from "@/lib/constants";
import { supabase } from "@/lib/supabase";

fal.config({ credentials: process.env.FAL_KEY });

type GenerateBody = {
  reason?: string;
  description?: string;
  flowers?: string[];
  style?: string;
};

export async function POST(request: Request) {
  let body: GenerateBody;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Geçersiz istek." }, { status: 400 });
  }

  const reason = (body.reason ?? "").trim();
  const description = (body.description ?? "").trim();
  const flowers = Array.isArray(body.flowers) ? body.flowers : [];
  const style = (body.style ?? "").trim();

  if (flowers.length === 0) {
    return Response.json({ error: "En az bir çiçek seç." }, { status: 400 });
  }
  if (!style) {
    return Response.json({ error: "Bir stil seç." }, { status: 400 });
  }

  const prompt = buildPrompt({ reason, description, flowers, style });

  let imageUrl: string;
  try {
    const result = await fal.subscribe("fal-ai/flux/schnell", {
      input: {
        prompt,
        image_size: "square_hd",
        num_images: 1,
      },
    });
    imageUrl = result.data?.images?.[0]?.url;
    if (!imageUrl) throw new Error("Model görsel döndürmedi.");
  } catch (error) {
    console.error("fal.ai hatası:", error);
    return Response.json(
      { error: "Buket üretilemedi. Lütfen tekrar dene." },
      { status: 502 }
    );
  }

  const { data, error } = await supabase
    .from("bouquets")
    .insert({
      recipient: RECIPIENT_NAME,
      reason,
      description,
      flowers,
      style,
      image_url: imageUrl,
    })
    .select()
    .single();

  if (error) {
    // Görsel üretildi; kayıt başarısız olsa bile kullanıcıya gösterelim.
    console.error("Supabase hatası:", error);
    return Response.json({
      bouquet: {
        id: crypto.randomUUID(),
        recipient: RECIPIENT_NAME,
        reason,
        description,
        flowers,
        style,
        image_url: imageUrl,
        created_at: new Date().toISOString(),
      },
      saved: false,
    });
  }

  return Response.json({ bouquet: data, saved: true });
}
