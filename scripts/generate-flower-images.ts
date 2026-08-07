// Çiçek galerisi için her çiçek türünden bir vesikalık görsel üretir ve
// sonucu lib/flower-images.ts dosyasına yazar.
//
// Bunu SADECE listeye yeni çiçek eklendiğinde çalıştır:
//
//   node scripts/generate-flower-images.ts
//
// Neden ayrı bir script: galeri görselleri her ziyarette üretilseydi
// fal.ai bakiyesi dakikalar içinde biterdi. Bir kere üretip URL'leri
// repoya gömüyoruz, sonrasında galeri bedava.
//
// Neden schnell: bunlar 512x512 küçük kareler, hediyenin kendisi değil.
// Tanesi $0.003 — tüm liste ~$0.11. Asıl buket flux-2-pro ile üretiliyor.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { fal } from "@fal-ai/client";
import { FLOWERS } from "../lib/constants.ts";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const outputPath = join(root, "lib", "flower-images.ts");

// .env.local'i elle okuyoruz; script Next dışında çalışıyor.
function loadFalKey(): string {
  const envPath = join(root, ".env.local");
  if (!existsSync(envPath)) throw new Error(".env.local bulunamadı.");
  for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const match = /^FAL_KEY\s*=\s*(.+)$/.exec(line.trim());
    if (match) return match[1].trim();
  }
  throw new Error(".env.local içinde FAL_KEY yok.");
}

/** Zaten üretilmiş görselleri koruyoruz: aynı çiçek iki kez ödenmesin. */
function loadExisting(): Record<string, string> {
  if (!existsSync(outputPath)) return {};
  const source = readFileSync(outputPath, "utf8");
  const existing: Record<string, string> = {};
  const entry = /"([^"]+)":\s*"([^"]+)"/g;
  let match: RegExpExecArray | null;
  while ((match = entry.exec(source)) !== null) {
    existing[match[1]] = match[2];
  }
  return existing;
}

function buildPrompt(en: string): string {
  return [
    `A small cluster of fresh ${en}, arranged as a tight posy.`,
    "Close-up botanical studio photograph, centered composition, filling the frame.",
    "Clean soft neutral background, even diffused lighting, no hands, no vase, no text.",
    "True-to-life colors, sharp petal texture, photorealistic, high quality.",
  ].join(" ");
}

async function main() {
  fal.config({ credentials: loadFalKey() });

  const images = loadExisting();
  const missing = FLOWERS.filter((flower) => !images[flower.label]);

  if (missing.length === 0) {
    console.log("Tüm çiçeklerin görseli zaten var, üretim yapılmadı.");
    return;
  }

  const cost = (missing.length * 0.003).toFixed(3);
  console.log(`${missing.length} çiçek üretilecek (~$${cost}).`);

  for (const flower of missing) {
    try {
      const result = await fal.subscribe("fal-ai/flux/schnell", {
        input: {
          prompt: buildPrompt(flower.en),
          image_size: "square",
          num_images: 1,
        },
      });
      const url = result.data?.images?.[0]?.url;
      if (!url) throw new Error("Model görsel döndürmedi.");

      images[flower.label] = url;
      console.log(`  ✓ ${flower.label}`);
    } catch (error) {
      console.error(`  ✗ ${flower.label}:`, error);
    }
  }

  const entries = FLOWERS.filter((flower) => images[flower.label])
    .map((flower) => `  ${JSON.stringify(flower.label)}: ${JSON.stringify(images[flower.label])},`)
    .join("\n");

  const file = `// OTOMATİK ÜRETİLDİ — elle düzenleme.
// Yeniden üretmek için: node scripts/generate-flower-images.ts
//
// Çiçek galerisindeki vesikalık görsellerin adresleri. Listeye yeni çiçek
// eklendiğinde script sadece eksikleri üretir, mevcutlara dokunmaz.

export const FLOWER_IMAGES: Record<string, string> = {
${entries}
};
`;

  writeFileSync(outputPath, file, "utf8");
  console.log(`\nlib/flower-images.ts yazıldı (${Object.keys(images).length} çiçek).`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
