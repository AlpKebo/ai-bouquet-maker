// Çiçek ve stil listeleri. Türkçe etiket kullanıcıya gösterilir,
// İngilizce karşılığı fal.ai prompt'una girer.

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

// Tarihin ne anlama geldiğini kullanıcı seçer; sürpriz sayfasında ve
// damgada bu etiketle birlikte görünür.
export const DATE_LABELS = [
  "Tanıştığımız gün",
  "Yıl dönümümüz",
  "Doğum günü",
  "Sevgililer günü",
  "İlk buluşmamız",
  "Özel günümüz",
] as const;

// Kullanıcı girdisi sınırları. Hem formda hem sunucuda uygulanıyor:
// formdaki sadece kolaylık, gerçek doğrulama API tarafında.
export const LIMITS = {
  name: 40,
  message: 280,
  description: 200,
  dateLabel: 40,
  specialDate: 24,
  flowers: 6,
} as const;

export type Bouquet = {
  id: string;
  share_id: string;
  sender_name: string | null;
  recipient: string | null;
  message: string | null;
  special_date: string | null;
  date_label: string | null;
  description: string | null;
  flowers: string[];
  style: string | null;
  image_url: string;
  created_at: string;
};

// Galeride gösterilen hâli: isim, mesaj ve tarih bilerek yok.
export type GalleryBouquet = {
  image_url: string;
  flowers: string[];
  style: string | null;
};
