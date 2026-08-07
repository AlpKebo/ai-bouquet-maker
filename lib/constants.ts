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
  /** Galeride adın altında görünen kısa anlam. Seçimi kolaylaştırıyor. */
  meaning: string;
  /** Galeride gruplama başlığı. */
  group: FlowerGroup;
  /** Tek renge sığmayan çiçek; etiketi degrade yazılır. */
  rainbow?: boolean;
};

export const FLOWER_GROUPS = [
  "Klasikler",
  "Romantikler",
  "Canlı renkler",
  "Zarif ve nadir",
  "Yeşillik ve dolgu",
] as const;

export type FlowerGroup = (typeof FLOWER_GROUPS)[number];

export const FLOWERS: readonly Flower[] = [
  // --- Klasikler ---
  { label: "Gül", en: "red roses", color: "#e5484d", group: "Klasikler", meaning: "Tutkulu aşkın klasiği" },
  { label: "Beyaz gül", en: "white roses", color: "#ffffff", group: "Klasikler", meaning: "Saf ve masum sevgi" },
  { label: "Pembe gül", en: "pink roses", color: "#f48fb1", group: "Klasikler", meaning: "Zarafet ve minnettarlık" },
  { label: "Lale", en: "tulips", color: "#ef5da8", group: "Klasikler", meaning: "Kusursuz aşkın simgesi" },
  { label: "Papatya", en: "daisies", color: "#f5f3e7", group: "Klasikler", meaning: "Sadelik ve neşe" },
  { label: "Karanfil", en: "carnations", color: "#ee5f7d", group: "Klasikler", meaning: "Kalıcı sevgi" },
  { label: "Zambak", en: "lilies", color: "#f6ead2", group: "Klasikler", meaning: "Asalet ve saflık" },

  // --- Romantikler ---
  { label: "Şakayık", en: "peonies", color: "#f79ab8", group: "Romantikler", meaning: "Mutlu bir birliktelik" },
  { label: "Ortanca", en: "hydrangeas", color: "#8fb3e8", group: "Romantikler", meaning: "İçten ve derin duygular" },
  { label: "Düğün çiçeği", en: "ranunculus", color: "#f78fa7", group: "Romantikler", meaning: "Göz alıcı bir cazibe" },
  { label: "Manolya", en: "magnolias", color: "#f6dfe4", group: "Romantikler", meaning: "Onur ve soyluluk" },
  { label: "Kamelya", en: "camellias", color: "#f28ba8", group: "Romantikler", meaning: "Derin, sessiz tutku" },
  { label: "Leylak", en: "lilacs", color: "#b39ddb", group: "Romantikler", meaning: "İlk aşkın hatırası" },
  { label: "Dahlia", en: "dahlias", color: "#e8629b", group: "Romantikler", meaning: "Zarafet ve incelik" },
  { label: "Şebboy", en: "stock flowers", color: "#d9a7e8", group: "Romantikler", meaning: "Kalıcı güzellik" },

  // --- Canlı renkler ---
  { label: "Ayçiçeği", en: "sunflowers", color: "#f2b705", group: "Canlı renkler", meaning: "Sadakat ve hayranlık" },
  { label: "Gerbera", en: "gerbera daisies", color: "#fb8b5a", group: "Canlı renkler", meaning: "Neşe ve enerji" },
  { label: "Nergis", en: "daffodils", color: "#fbcd3e", group: "Canlı renkler", meaning: "Yeni başlangıçlar" },
  { label: "Frezya", en: "freesias", color: "#ffd97d", group: "Canlı renkler", meaning: "Güven ve masumiyet" },
  { label: "Kadife çiçeği", en: "marigolds", color: "#f79420", group: "Canlı renkler", meaning: "Sıcaklık ve yaşam" },
  { label: "Glayöl", en: "gladiolus", color: "#f4787f", group: "Canlı renkler", meaning: "Güç ve karakter" },
  { label: "Krizantem", en: "chrysanthemums", color: "#f7b267", group: "Canlı renkler", meaning: "Uzun ömür ve dostluk" },
  { label: "Begonvil", en: "bougainvillea", color: "#e0509b", group: "Canlı renkler", meaning: "Akdeniz tutkusu" },
  { label: "Alstromerya", en: "alstroemeria", color: "#f59aa8", group: "Canlı renkler", meaning: "Dostluk ve bağlılık" },

  // --- Zarif ve nadir ---
  { label: "Orkide", en: "orchids", color: "#c77dff", group: "Zarif ve nadir", meaning: "Nadir ve kusursuz güzellik" },
  { label: "Lavanta", en: "lavender", color: "#a98bf5", group: "Zarif ve nadir", meaning: "Huzur ve sakinlik" },
  { label: "Sümbül", en: "hyacinths", color: "#7f9bf5", group: "Zarif ve nadir", meaning: "Baharın müjdecisi" },
  { label: "Menekşe", en: "violets", color: "#8b5cf6", group: "Zarif ve nadir", meaning: "Sadakat ve tevazu" },
  { label: "Süsen", en: "irises", color: "#7b7ff0", group: "Zarif ve nadir", meaning: "Bilgelik ve umut" },
  { label: "Anemon", en: "anemones", color: "#b892f0", group: "Zarif ve nadir", meaning: "Beklenti ve umut" },
  { label: "Lisianthus", en: "lisianthus", color: "#cbb4f2", group: "Zarif ve nadir", meaning: "Minnettarlık ve uyum" },
  { label: "Gardenya", en: "gardenias", color: "#f2f2ea", group: "Zarif ve nadir", meaning: "Gizli, söylenmemiş sevgi" },
  { label: "Yasemin", en: "jasmine", color: "#f8f4e3", group: "Zarif ve nadir", meaning: "Tatlı bir bağlılık" },

  // --- Yeşillik ve dolgu ---
  { label: "Okaliptüs", en: "eucalyptus branches", color: "#9ab8a5", group: "Yeşillik ve dolgu", meaning: "Ferahlık veren yeşillik" },
  { label: "Cipso", en: "baby's breath", color: "#f0f0ea", group: "Yeşillik ve dolgu", meaning: "Saf ve sonsuz sevgi" },
  { label: "Kartopu", en: "viburnum snowball flowers", color: "#e3ecd9", group: "Yeşillik ve dolgu", meaning: "Yeni bir umut" },
  // Kır çiçeği tek renk değil; etiketi degrade yazılıyor.
  { label: "Kır çiçekleri", en: "wildflowers", color: "", rainbow: true, group: "Yeşillik ve dolgu", meaning: "Özgür ve doğal" },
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
