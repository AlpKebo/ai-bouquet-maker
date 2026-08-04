import { FLOWERS, STYLES } from "./constants";

export type BouquetInput = {
  /** Alp'e bırakılan kişisel not. Kaydediliyor ama prompt'a girmiyor. */
  reason: string;
  description: string;
  flowers: string[];
  style: string;
};

// Türkçe etiketi İngilizce karşılığına çevirir, bulamazsa etiketi olduğu gibi bırakır.
function toEnglish(label: string, list: readonly { label: string; en: string }[]) {
  return list.find((item) => item.label === label)?.en ?? label.toLowerCase();
}

// Kullanıcının ham girdisi doğrudan modele gitmez.
// Burada yapılandırılmış, İngilizce bir üretim prompt'una dönüştürülür.
export function buildPrompt(input: BouquetInput): string {
  const flowers = input.flowers.map((f) => toEnglish(f, FLOWERS));
  const style = toEnglish(input.style, STYLES);

  const parts = [
    "Create a beautiful romantic flower bouquet as a gift for a beloved girlfriend.",
  ];

  if (flowers.length > 0) {
    const list =
      flowers.length === 1
        ? flowers[0]
        : `${flowers.slice(0, -1).join(", ")} and ${flowers[flowers.length - 1]}`;
    parts.push(`Include ${list}.`);
  }

  if (input.description.trim()) {
    parts.push(`Desired look: ${input.description.trim()}.`);
  }

  // input.reason bilerek atlanıyor: o Alp'e yazılan bir not, buketin tarifi
  // değil. Prompt'a koyarsak görseli alakasız şekilde etkiler.

  parts.push(`Style: ${style}.`);
  parts.push(
    "Professionally arranged floral composition, soft natural lighting, clean neutral background, highly detailed, photorealistic, high quality."
  );

  return parts.join(" ");
}
