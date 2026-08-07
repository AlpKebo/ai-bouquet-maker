import { FLOWERS, STYLES } from "./constants";

export type BouquetInput = {
  description: string;
  flowers: string[];
  style: string;
  /** Sevgilinin adının baş harfi; buketteki karta yazdırılıyor. Boş olabilir. */
  initial: string;
};

// Türkçe etiketi İngilizce karşılığına çevirir, bulamazsa etiketi olduğu gibi bırakır.
function toEnglish(label: string, list: readonly { label: string; en: string }[]) {
  return list.find((item) => item.label === label)?.en ?? label.toLowerCase();
}

function joinEnglish(items: string[]) {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

// Kullanıcının ham girdisi doğrudan modele gitmez; burada yapılandırılmış,
// İngilizce bir üretim prompt'una dönüştürülür.
//
// Kişisel bilgiler (isim, tarih, mesaj) prompt'a BİLEREK girmiyor:
// modelin görsele okunaksız yazı basmasına yol açıyor ve buketin
// kompozisyonunu bozuyor. O bilgiler görsele sonradan canvas ile işleniyor.
export function buildPrompt(input: BouquetInput): string {
  const flowers = input.flowers.map((f) => toEnglish(f, FLOWERS));
  const style = toEnglish(input.style, STYLES);

  const parts = [
    "A professionally arranged fresh flower bouquet, presented as a romantic gift.",
  ];

  if (flowers.length > 0) {
    parts.push(
      `The bouquet is composed of ${joinEnglish(flowers)}, arranged so each type of bloom is clearly distinguishable.`
    );
  }

  if (input.description.trim()) {
    parts.push(`Desired look: ${input.description.trim()}.`);
  }

  parts.push(`Overall style: ${style}.`);

  // Çiçekçilerin buketlere iliştirdiği küçük not kartı. Üzerinde sadece
  // sevgilinin baş harfi var: tek harf, modelin okunaklı basabildiği
  // nadir yazı türlerinden biri. Uzun metin isteseydik karalamaya dönerdi.
  if (input.initial) {
    parts.push(
      `A small cream-colored paper gift tag hangs from the ribbon at the front of the bouquet.`,
      `The tag shows one single elegant handwritten capital letter "${input.initial}" and nothing else — the letter is centered, correctly formed and clearly legible.`
    );
  }

  // flux-2 pro detay ve ışık tarifine iyi yanıt veriyor; buket gibi
  // yoğun dokulu bir öznede asıl farkı bu satırlar yaratıyor.
  parts.push(
    "Wrapped in soft matte paper with a satin ribbon, held upright against a clean neutral studio backdrop.",
    "Soft diffused window light from the side, gentle shadows, shallow depth of field.",
    "Crisp petal texture, natural botanical detail, true-to-life colors, no wilting.",
    "Editorial florist photography, shot on a 85mm lens, high resolution, photorealistic."
  );

  return parts.join(" ");
}
