// Arka planda kullanılan çiçek görsellerini üretir ve sonucu
// lib/backdrop-images.ts dosyasına yazar.
//
//   node scripts/generate-backdrop-images.ts
//
// Tek seferlik: URL'ler repoya gömülüyor, sayfa her açıldığında yeniden
// üretilmiyor. Galeri görselleri gibi burada da schnell kullanılıyor
// (tanesi $0.003) — bunlar arka planda soluk duran dekoratif görseller,
// hediyenin kendisi değil.
//
// PROMPT'TA BEYAZ ZEMİN ŞART: sayfada mix-blend-mode: multiply ile
// basılıyorlar, yani beyaz pikseller tamamen kayboluyor ve çiçek pembe
// zeminin üstünde yüzüyormuş gibi duruyor. Zemin beyaz değilse görsel
// kare bir leke gibi görünür.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { fal } from "@fal-ai/client";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const outputPath = join(root, "lib", "backdrop-images.ts");

const BACKDROPS = [
  { key: "roses", subject: "a soft cluster of blush pink garden roses with a few green leaves" },
  { key: "peonies", subject: "two full blush peony blooms with leaves" },
  { key: "bouquet", subject: "a small romantic bouquet of pink roses wrapped in soft paper with a ribbon" },
  { key: "petals", subject: "a few scattered pink rose petals" },
  { key: "sprig", subject: "a slender eucalyptus sprig with baby's breath" },
  { key: "tulips", subject: "three soft pink tulips with stems and leaves" },
] as const;

function loadFalKey(): string {
  const envPath = join(root, ".env.local");
  if (!existsSync(envPath)) throw new Error(".env.local bulunamadı.");
  for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const match = /^FAL_KEY\s*=\s*(.+)$/.exec(line.trim());
    if (match) return match[1].trim();
  }
  throw new Error(".env.local içinde FAL_KEY yok.");
}

function loadExisting(): Record<string, string> {
  if (!existsSync(outputPath)) return {};
  const source = readFileSync(outputPath, "utf8");
  const existing: Record<string, string> = {};
  const entry = /"([^"]+)":\s*"([^"]+)"/g;
  let match: RegExpExecArray | null;
  while ((match = entry.exec(source)) !== null) existing[match[1]] = match[2];
  return existing;
}

function buildPrompt(subject: string): string {
  return [
    `${subject}, isolated on a pure solid white background.`,
    "Studio product photograph, soft even lighting, gentle natural shadows kept to a minimum.",
    "The entire background is plain white with nothing else in the frame — no table, no vase, no hands, no text.",
    "Delicate romantic styling, true-to-life colors, sharp petal detail, photorealistic.",
  ].join(" ");
}

async function main() {
  fal.config({ credentials: loadFalKey() });

  const images = loadExisting();
  const missing = BACKDROPS.filter((item) => !images[item.key]);

  if (missing.length === 0) {
    console.log("Tüm arka plan görselleri zaten var.");
    return;
  }

  console.log(`${missing.length} görsel üretilecek (~$${(missing.length * 0.003).toFixed(3)}).`);

  for (const item of missing) {
    try {
      const result = await fal.subscribe("fal-ai/flux/schnell", {
        input: {
          prompt: buildPrompt(item.subject),
          image_size: "square_hd",
          num_images: 1,
        },
      });
      const url = result.data?.images?.[0]?.url;
      if (!url) throw new Error("Model görsel döndürmedi.");
      images[item.key] = url;
      console.log(`  ✓ ${item.key}`);
    } catch (error) {
      console.error(`  ✗ ${item.key}:`, error);
    }
  }

  const entries = BACKDROPS.filter((item) => images[item.key])
    .map((item) => `  ${JSON.stringify(item.key)}: ${JSON.stringify(images[item.key])},`)
    .join("\n");

  writeFileSync(
    outputPath,
    `// OTOMATİK ÜRETİLDİ — elle düzenleme.
// Yeniden üretmek için: node scripts/generate-backdrop-images.ts
//
// Arka plandaki çiçek görselleri. Hepsi beyaz zeminli; sayfada
// mix-blend-mode: multiply ile basıldıkları için beyaz kayboluyor.

export const BACKDROP_IMAGES: Record<string, string> = {
${entries}
};
`,
    "utf8"
  );
  console.log(`\nlib/backdrop-images.ts yazıldı (${Object.keys(images).length} görsel).`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
