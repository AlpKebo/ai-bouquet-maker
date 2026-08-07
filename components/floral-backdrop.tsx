import { BACKDROP_IMAGES } from "@/lib/backdrop-images";

// Arka plandaki çiçek görselleri.
//
// Görseller beyaz zeminli üretildi ve sayfada mix-blend-mode: multiply
// ile basılıyor: beyaz pikseller pembeyi hiç değiştirmiyor, dolayısıyla
// kare bir fotoğraf değil, zeminin üstüne serpilmiş çiçekler gibi
// duruyorlar. Kenarları da radyal maskeyle eritiliyor.
//
// Hepsi kenarlara ve köşelere yerleşiyor, bir kısmı ekranın dışına
// taşıyor. Yan taraftakiler dar ekranda gizleniyor çünkü orada içerik
// tam genişlikte; köşedekiler her boyutta görünür ama telefonda daha
// soluk (opaklık .bloom içinde kırılıma bağlı).

type Bloom = {
  key: string;
  /** Konum, boyut ve açı. */
  className: string;
};

const BLOOMS: Bloom[] = [
  { key: "roses", className: "-left-12 -top-10 w-40 -rotate-12 sm:w-56 xl:w-72" },
  { key: "sprig", className: "-right-12 -top-8 w-36 rotate-12 sm:w-48 xl:w-64" },

  // Yanlar: dar ekranda içerik tam genişlikte olduğu için gizli.
  { key: "petals", className: "hidden -left-8 top-[40%] w-36 sm:block xl:w-48" },
  { key: "tulips", className: "hidden -right-8 top-[44%] w-36 -rotate-6 sm:block xl:w-52" },

  { key: "bouquet", className: "-left-10 -bottom-10 w-40 rotate-6 sm:w-56 xl:w-72" },
  { key: "peonies", className: "-right-12 -bottom-8 w-36 -rotate-12 sm:w-48 xl:w-64" },
];

export default function FloralBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 select-none overflow-hidden"
    >
      {BLOOMS.map((bloom) => {
        const src = BACKDROP_IMAGES[bloom.key];
        if (!src) return null;
        return (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            key={bloom.key}
            src={src}
            alt=""
            className={`bloom ${bloom.className}`}
          />
        );
      })}
    </div>
  );
}
