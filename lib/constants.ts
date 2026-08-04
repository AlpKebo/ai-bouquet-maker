// Çiçek ve stil listeleri. Türkçe etiket kullanıcıya gösterilir,
// İngilizce karşılığı fal.ai prompt'una girer.

// Buketin kime hazırlandığı ve sayfaya işlenen tarih.
export const RECIPIENT_NAME = "Eda";
export const SPECIAL_DATE = "01.01.2025";

// İndirilen görsele damgalanan not. Seçilen çiçekten bağımsız, hep aynı.
export const GIFT_MESSAGE = "Seni çok seven manitandan sana ufak bir hediye";

export const FLOWERS = [
  { label: "Gül", en: "roses" },
  { label: "Lale", en: "tulips" },
  { label: "Papatya", en: "daisies" },
  { label: "Ayçiçeği", en: "sunflowers" },
  { label: "Lavanta", en: "lavender" },
  { label: "Zambak", en: "lilies" },
  { label: "Orkide", en: "orchids" },
  { label: "Şakayık", en: "peonies" },
  { label: "Karanfil", en: "carnations" },
  { label: "Sümbül", en: "hyacinths" },
  { label: "Nergis", en: "daffodils" },
  { label: "Menekşe", en: "violets" },
  { label: "Gardenya", en: "gardenias" },
  { label: "Yasemin", en: "jasmine" },
  { label: "Beyaz gül", en: "white roses" },
  { label: "Kır çiçekleri", en: "wildflowers" },
] as const;

export const STYLES = [
  { label: "Zarif", en: "elegant" },
  { label: "Renkli", en: "colorful and vibrant" },
  { label: "Minimal", en: "minimal" },
  { label: "Romantik", en: "romantic" },
  { label: "Doğal", en: "natural and rustic" },
  { label: "Lüks", en: "luxurious" },
  { label: "Vintage", en: "vintage" },
] as const;

export type Bouquet = {
  id: string;
  recipient: string;
  reason: string | null;
  description: string | null;
  flowers: string[];
  style: string | null;
  image_url: string;
  created_at: string;
};
