// Formdaki taslağı tarayıcıda saklıyoruz.
//
// Buna ihtiyaç var çünkü kullanıcı çiçek galerisine gidip geri dönüyor;
// saklamasak sevgilisinin adını ve yazdığı notu her seferinde kaybederdi.

const KEY = "bouquet-draft";

export type Draft = {
  step: "kime" | "tasarim";
  recipientName: string;
  message: string;
  dateValue: string;
  dateLabel: string;
  description: string;
  flowers: string[];
  style: string;
};

export function readDraft(): Partial<Draft> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;

    // Gelen veri eski bir sürümden kalmış olabilir; her alanı tek tek
    // doğruluyoruz ki bozuk bir kayıt formu çökertmesin.
    const draft = parsed as Record<string, unknown>;
    const text = (value: unknown) => (typeof value === "string" ? value : undefined);

    return {
      step: draft.step === "tasarim" ? "tasarim" : "kime",
      recipientName: text(draft.recipientName),
      message: text(draft.message),
      dateValue: text(draft.dateValue),
      dateLabel: text(draft.dateLabel),
      description: text(draft.description),
      style: text(draft.style),
      flowers: Array.isArray(draft.flowers)
        ? draft.flowers.filter((f): f is string => typeof f === "string")
        : undefined,
    };
  } catch {
    return null;
  }
}

export function writeDraft(draft: Partial<Draft>) {
  if (typeof window === "undefined") return;
  try {
    const current = readDraft() ?? {};
    window.localStorage.setItem(KEY, JSON.stringify({ ...current, ...draft }));
  } catch {
    // Gizli sekmede localStorage kapalı olabilir; taslak tutulamazsa
    // form yine çalışsın.
  }
}
