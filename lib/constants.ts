// Çiçek ve stil listeleri. Türkçe etiket kullanıcıya gösterilir,
// İngilizce karşılığı fal.ai prompt'una girer.
//
// color: çiçeğin gerçek rengi. Etiket bu renkte yazılıyor, böylece
// kullanıcı listeye bakarken buketin paletini de görüyor. Koyu zemin
// üzerinde okunacak tonlar seçildi.
export type Flower = {
  label: string;
  en: string;
  color: string;
  /** Tek renge sığmayan çiçek; etiketi degrade yazılır. */
  rainbow?: boolean;
};

export const FLOWERS: readonly Flower[] = [
  { label: "Gül", en: "roses", color: "#e5484d" },
  { label: "Lale", en: "tulips", color: "#ef5da8" },
  { label: "Papatya", en: "daisies", color: "#f5f3e7" },
  { label: "Ayçiçeği", en: "sunflowers", color: "#f2b705" },
  { label: "Lavanta", en: "lavender", color: "#a98bf5" },
  { label: "Zambak", en: "lilies", color: "#f6ead2" },
  { label: "Orkide", en: "orchids", color: "#c77dff" },
  { label: "Şakayık", en: "peonies", color: "#f79ab8" },
  { label: "Karanfil", en: "carnations", color: "#ee5f7d" },
  { label: "Sümbül", en: "hyacinths", color: "#7f9bf5" },
  { label: "Nergis", en: "daffodils", color: "#fbcd3e" },
  { label: "Menekşe", en: "violets", color: "#8b5cf6" },
  { label: "Gardenya", en: "gardenias", color: "#f2f2ea" },
  { label: "Yasemin", en: "jasmine", color: "#f8f4e3" },
  { label: "Beyaz gül", en: "white roses", color: "#ffffff" },
  // Kır çiçeği tek renk değil; etiketi degrade yazılıyor.
  { label: "Kır çiçekleri", en: "wildflowers", color: "", rainbow: true },
];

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
