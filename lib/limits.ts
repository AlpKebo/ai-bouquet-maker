import { createHash, randomBytes } from "node:crypto";
import { supabase } from "./supabase";

// Her üretim fal.ai bakiyesinden düşüyor. Bu yüzden iki ayrı fren var:
//
//  1) IP başına günlük limit — tek kişinin bakiyeyi tüketmesini engeller.
//  2) Toplam üretim tavanı — sitenin beklenenden çok yayılması hâlinde
//     bakiyenin tamamen bitmesini engeller.
//
// İkisi de env ile ayarlanabilir; kod değiştirmeden gevşetilip sıkılabilir.

const DAILY_LIMIT_PER_IP = readInt(process.env.DAILY_LIMIT_PER_IP, 15);
const MAX_TOTAL_BOUQUETS = readInt(process.env.MAX_TOTAL_BOUQUETS, 450);

function readInt(value: string | undefined, fallback: number) {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

/** Vercel'de gerçek istemci IP'si proxy başlıklarından geliyor. */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

/**
 * Ham IP'yi saklamıyoruz; sayım için tuzlanmış hash yetiyor.
 * Tuz sabit olmadığında limit her deploy'da sıfırlanır, o yüzden
 * RATE_LIMIT_SALT'ı env'e koymak önemli.
 */
export function hashIp(ip: string): string {
  const salt = process.env.RATE_LIMIT_SALT ?? "ai-bouquet-maker";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

/** Linkte görünen, tahmin edilemez kısa kimlik. */
export function createShareId(): string {
  return randomBytes(9).toString("base64url");
}

type LimitResult = { ok: true } | { ok: false; status: number; error: string };

export async function checkLimits(ipHash: string): Promise<LimitResult> {
  // Toplam tavan
  const { count: total, error: totalError } = await supabase
    .from("bouquets")
    .select("id", { count: "exact", head: true });

  if (totalError) {
    console.error("Toplam sayım hatası:", totalError);
    // Sayamıyorsak üretime izin vermek bakiyeyi riske atar; kapatıyoruz.
    return {
      ok: false,
      status: 503,
      error: "Şu an buket hazırlayamıyoruz. Biraz sonra tekrar dene.",
    };
  }

  if ((total ?? 0) >= MAX_TOTAL_BOUQUETS) {
    return {
      ok: false,
      status: 503,
      error:
        "Bugünlük kontenjan doldu, çok fazla buket hazırlandı. Yarın tekrar uğra.",
    };
  }

  // IP başına günlük limit
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count: recent, error: recentError } = await supabase
    .from("bouquets")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", since);

  if (recentError) {
    console.error("Günlük sayım hatası:", recentError);
    return {
      ok: false,
      status: 503,
      error: "Şu an buket hazırlayamıyoruz. Biraz sonra tekrar dene.",
    };
  }

  if ((recent ?? 0) >= DAILY_LIMIT_PER_IP) {
    return {
      ok: false,
      status: 429,
      error: `Günde en fazla ${DAILY_LIMIT_PER_IP} buket hazırlayabilirsin. Yarın tekrar dene.`,
    };
  }

  return { ok: true };
}
