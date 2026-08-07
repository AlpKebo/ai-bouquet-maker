import { fal } from "@fal-ai/client";
import { buildPrompt } from "@/lib/prompt";
import { LIMITS } from "@/lib/constants";
import { supabase } from "@/lib/supabase";
import { checkLimits, createShareId, getClientIp, hashIp } from "@/lib/limits";

fal.config({ credentials: process.env.FAL_KEY });

type GenerateBody = {
  recipientName?: string;
  message?: string;
  specialDate?: string;
  dateLabel?: string;
  description?: string;
  flowers?: string[];
  style?: string;
};

// Buketteki karta yazılacak baş harf. Türkçe'ye özgü harfleri ASCII
// karşılığına indiriyoruz: model "Ş" veya "Ğ"yi çoğu zaman bozuk çiziyor,
// "S" ve "G" ise okunaklı çıkıyor.
const INITIAL_MAP: Record<string, string> = {
  Ç: "C", Ğ: "G", İ: "I", Ö: "O", Ş: "S", Ü: "U",
};

function firstInitial(name: string): string {
  const char = name.trim().charAt(0).toLocaleUpperCase("tr-TR");
  const ascii = INITIAL_MAP[char] ?? char;
  return /^[A-Z]$/.test(ascii) ? ascii : "";
}

function clean(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  // Satır sonlarını tek boşluğa indiriyoruz: hem damgada hem sürpriz
  // sayfasında tek paragraf olarak görünüyor.
  return value.replace(/\s+/g, " ").trim().slice(0, maxLength);
}

export async function POST(request: Request) {
  let body: GenerateBody;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Geçersiz istek." }, { status: 400 });
  }

  const recipientName = clean(body.recipientName, LIMITS.name);
  const message = clean(body.message, LIMITS.message);
  const specialDate = clean(body.specialDate, LIMITS.specialDate);
  const dateLabel = clean(body.dateLabel, LIMITS.dateLabel);
  const description = clean(body.description, LIMITS.description);
  const style = clean(body.style, 40);
  const flowers = Array.isArray(body.flowers)
    ? body.flowers
        .map((f) => clean(f, 40))
        .filter(Boolean)
        .slice(0, LIMITS.flowers)
    : [];

  if (!recipientName) {
    return Response.json(
      { error: "Buketi kime hazırladığını yaz." },
      { status: 400 }
    );
  }
  if (flowers.length === 0) {
    return Response.json({ error: "En az bir çiçek seç." }, { status: 400 });
  }
  if (!style) {
    return Response.json({ error: "Bir stil seç." }, { status: 400 });
  }

  // fal.ai'a istek atmadan ÖNCE limitleri kontrol ediyoruz; aksi hâlde
  // reddedilen istek de bakiyeden düşerdi.
  const ipHash = hashIp(getClientIp(request));
  const limit = await checkLimits(ipHash);
  if (!limit.ok) {
    return Response.json({ error: limit.error }, { status: limit.status });
  }

  const prompt = buildPrompt({
    description,
    flowers,
    style,
    initial: firstInitial(recipientName),
  });

  let imageUrl: string | undefined;
  try {
    const result = await fal.subscribe("fal-ai/flux-2-pro", {
      input: {
        prompt,
        // square_hd = 1024x1024 = 1 MP. Daha büyük boyut faturayı
        // megapiksel başına katlıyor, bilerek kare kalıyoruz.
        image_size: "square_hd",
        output_format: "jpeg",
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

  const shareId = createShareId();
  const { data, error } = await supabase
    .from("bouquets")
    .insert({
      share_id: shareId,
      recipient: recipientName,
      message: message || null,
      special_date: specialDate || null,
      date_label: dateLabel || null,
      description: description || null,
      flowers,
      style,
      image_url: imageUrl,
      ip_hash: ipHash,
    })
    .select()
    .single();

  if (error) {
    // Görsel üretildi ve parası ödendi; kaydedemesek bile kullanıcıya
    // gösterelim. Paylaşım linki veremiyoruz, indirme yine de çalışır.
    console.error("Supabase hatası:", error);
    return Response.json({
      bouquet: {
        id: crypto.randomUUID(),
        share_id: "",
        recipient: recipientName,
        message: message || null,
        special_date: specialDate || null,
        date_label: dateLabel || null,
        description: description || null,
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
