// Çiçek ve stil listeleri. Türkçe etiket kullanıcıya gösterilir,
// İngilizce karşılığı fal.ai prompt'una girer.
//
// color: çiçeğin gerçek rengi. Etiket bu renkte yazılıyor, böylece
// kullanıcı listeye bakarken buketin paletini de görüyor.
//
// Tonlar AÇIK zemine göre koyulaştırıldı. Beyaz ve krem çiçekler
// (papatya, gardenya, beyaz gül...) gerçek renklerinde yazılsa beyaz
// sayfada görünmez olurdu; onlar için o çiçeğin gölgesini veren
// nötr griler kullanıldı.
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
  { label: "Gül", en: "red roses", color: "#c62231", group: "Klasikler", meaning: "Tutkulu aşkın klasiği" },
  { label: "Beyaz gül", en: "white roses", color: "#7d8794", group: "Klasikler", meaning: "Saf ve masum sevgi" },
  { label: "Pembe gül", en: "pink roses", color: "#d4548c", group: "Klasikler", meaning: "Zarafet ve minnettarlık" },
  { label: "Lale", en: "tulips", color: "#d1502c", group: "Klasikler", meaning: "Kusursuz aşkın simgesi" },
  { label: "Papatya", en: "daisies", color: "#8a8272", group: "Klasikler", meaning: "Sadelik ve neşe" },
  { label: "Karanfil", en: "carnations", color: "#c8385f", group: "Klasikler", meaning: "Kalıcı sevgi" },
  { label: "Zambak", en: "lilies", color: "#96814f", group: "Klasikler", meaning: "Asalet ve saflık" },

  // --- Romantikler ---
  { label: "Şakayık", en: "peonies", color: "#d55584", group: "Romantikler", meaning: "Mutlu bir birliktelik" },
  { label: "Ortanca", en: "hydrangeas", color: "#3d78bd", group: "Romantikler", meaning: "İçten ve derin duygular" },
  { label: "Düğün çiçeği", en: "ranunculus", color: "#d24671", group: "Romantikler", meaning: "Göz alıcı bir cazibe" },
  { label: "Manolya", en: "magnolias", color: "#b57286", group: "Romantikler", meaning: "Onur ve soyluluk" },
  { label: "Kamelya", en: "camellias", color: "#c4356d", group: "Romantikler", meaning: "Derin, sessiz tutku" },
  { label: "Leylak", en: "lilacs", color: "#7d57b8", group: "Romantikler", meaning: "İlk aşkın hatırası" },
  { label: "Dahlia", en: "dahlias", color: "#c02f76", group: "Romantikler", meaning: "Zarafet ve incelik" },
  { label: "Şebboy", en: "stock flowers", color: "#9455b8", group: "Romantikler", meaning: "Kalıcı güzellik" },

  // --- Canlı renkler ---
  { label: "Ayçiçeği", en: "sunflowers", color: "#b8790a", group: "Canlı renkler", meaning: "Sadakat ve hayranlık" },
  { label: "Gerbera", en: "gerbera daisies", color: "#d2542a", group: "Canlı renkler", meaning: "Neşe ve enerji" },
  { label: "Nergis", en: "daffodils", color: "#b0840a", group: "Canlı renkler", meaning: "Yeni başlangıçlar" },
  { label: "Frezya", en: "freesias", color: "#a4801f", group: "Canlı renkler", meaning: "Güven ve masumiyet" },
  { label: "Kadife çiçeği", en: "marigolds", color: "#bd6a0c", group: "Canlı renkler", meaning: "Sıcaklık ve yaşam" },
  { label: "Glayöl", en: "gladiolus", color: "#c93f52", group: "Canlı renkler", meaning: "Güç ve karakter" },
  { label: "Krizantem", en: "chrysanthemums", color: "#b06a22", group: "Canlı renkler", meaning: "Uzun ömür ve dostluk" },
  { label: "Begonvil", en: "bougainvillea", color: "#c22d76", group: "Canlı renkler", meaning: "Akdeniz tutkusu" },
  { label: "Alstromerya", en: "alstroemeria", color: "#cc5470", group: "Canlı renkler", meaning: "Dostluk ve bağlılık" },

  // --- Zarif ve nadir ---
  { label: "Orkide", en: "orchids", color: "#8f37c9", group: "Zarif ve nadir", meaning: "Nadir ve kusursuz güzellik" },
  { label: "Lavanta", en: "lavender", color: "#6b4fc4", group: "Zarif ve nadir", meaning: "Huzur ve sakinlik" },
  { label: "Sümbül", en: "hyacinths", color: "#4260c9", group: "Zarif ve nadir", meaning: "Baharın müjdecisi" },
  { label: "Menekşe", en: "violets", color: "#6335b8", group: "Zarif ve nadir", meaning: "Sadakat ve tevazu" },
  { label: "Süsen", en: "irises", color: "#4046bd", group: "Zarif ve nadir", meaning: "Bilgelik ve umut" },
  { label: "Anemon", en: "anemones", color: "#7c4ac4", group: "Zarif ve nadir", meaning: "Beklenti ve umut" },
  { label: "Lisianthus", en: "lisianthus", color: "#8360bd", group: "Zarif ve nadir", meaning: "Minnettarlık ve uyum" },
  { label: "Gardenya", en: "gardenias", color: "#7f8a80", group: "Zarif ve nadir", meaning: "Gizli, söylenmemiş sevgi" },
  { label: "Yasemin", en: "jasmine", color: "#8a8470", group: "Zarif ve nadir", meaning: "Tatlı bir bağlılık" },

  // --- Yeşillik ve dolgu ---
  { label: "Okaliptüs", en: "eucalyptus branches", color: "#4f7d65", group: "Yeşillik ve dolgu", meaning: "Ferahlık veren yeşillik" },
  { label: "Cipso", en: "baby's breath", color: "#828b93", group: "Yeşillik ve dolgu", meaning: "Saf ve sonsuz sevgi" },
  { label: "Kartopu", en: "viburnum snowball flowers", color: "#6d8a66", group: "Yeşillik ve dolgu", meaning: "Yeni bir umut" },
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
