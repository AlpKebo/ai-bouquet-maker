"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import {
  DATE_LABELS,
  FLOWERS,
  LIMITS,
  STYLES,
  type Bouquet,
  type GalleryBouquet,
} from "@/lib/constants";
import { readDraft, writeDraft } from "@/lib/draft";
import { stampGiftMessage } from "@/lib/stamp";

const PETAL_CHARS = ["🌸", "🌷", "🌹", "🌺", "💐", "🌼"];
const PETALS_PER_CLICK = 5;
const PETAL_LIFETIME_MS = 1500;

type Petal = {
  id: number;
  x: number;
  y: number;
  char: string;
  drift: string;
  spin: string;
  size: number;
};

// Form iki adıma bölündü: önce kime/ne yazdığı, sonra buketin tasarımı.
// Tek uzun formda kullanıcı en önemli alanları geçiştiriyordu.
type Step = "kime" | "tasarim";

/** "2024-03-12" -> "12.03.2024". Boşsa boş döner. */
function formatDate(iso: string) {
  if (!iso) return "";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("tr-TR");
}

function slugify(value: string) {
  const map: Record<string, string> = {
    ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u",
  };
  return (
    value
      .toLowerCase()
      .replace(/[çğıöşü]/g, (ch) => map[ch] ?? ch)
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "sevgilim"
  );
}

export default function Home() {
  const [step, setStep] = useState<Step>("kime");

  const [recipientName, setRecipientName] = useState("");
  const [message, setMessage] = useState("");
  const [dateValue, setDateValue] = useState("");
  const [dateLabel, setDateLabel] = useState<string>(DATE_LABELS[0]);
  const [description, setDescription] = useState("");
  const [flowers, setFlowers] = useState<string[]>([]);
  const [style, setStyle] = useState("");

  const [loading, setLoading] = useState(false);
  const [stampedUrl, setStampedUrl] = useState("");
  const [preparingDownload, setPreparingDownload] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Bouquet | null>(null);
  const [copied, setCopied] = useState(false);
  const [gallery, setGallery] = useState<GalleryBouquet[]>([]);

  // Sunucuda window yok; ilk render'da boş kalıyor. Paylaşım kutusu ancak
  // buket üretildikten sonra göründüğü için bu boşluk hiç ekrana düşmüyor.
  const [origin] = useState(() =>
    typeof window === "undefined" ? "" : window.location.origin
  );

  const [petals, setPetals] = useState<Petal[]>([]);
  const nextPetalId = useRef(0);
  const resultRef = useRef<HTMLElement | null>(null);

  const specialDate = formatDate(dateValue);
  const shareUrl =
    result?.share_id && origin ? `${origin}/b/${result.share_id}` : "";

  useEffect(() => {
    loadGallery();
  }, []);

  // Çiçek galerisinden dönen kullanıcının formu boş karşılamasın.
  // Taslak sunucuda okunamayacağı için efekt içinde yüklüyoruz;
  // ilk render sunucudakiyle birebir aynı kalıyor.
  useEffect(() => {
    function restoreDraft() {
      const draft = readDraft();
      if (!draft) return;
      if (draft.recipientName) setRecipientName(draft.recipientName);
      if (draft.message) setMessage(draft.message);
      if (draft.dateValue) setDateValue(draft.dateValue);
      if (draft.dateLabel) setDateLabel(draft.dateLabel);
      if (draft.description) setDescription(draft.description);
      if (draft.flowers?.length) setFlowers(draft.flowers);
      if (draft.style) setStyle(draft.style);
      if (draft.step) setStep(draft.step);
    }
    restoreDraft();
  }, []);

  // Galeriye geçmeden hemen önce formun tamamını saklıyoruz. Sürekli
  // kaydetmek yerine sadece burada: sayfadan çıkılan tek yer burası.
  function saveDraftBeforeGallery() {
    writeDraft({
      step,
      recipientName,
      message,
      dateValue,
      dateLabel,
      description,
      flowers,
      style,
    });
  }

  async function loadGallery() {
    try {
      const res = await fetch("/api/bouquets");
      const data = await res.json();
      if (res.ok) setGallery(data.bouquets ?? []);
    } catch {
      // Galeri yüklenemezse sessiz geç, ana akışı bozmasın.
    }
  }

  // Buket hazır olunca sonuca kaydır.
  useEffect(() => {
    if (!result) return;
    resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [result]);

  // Buket gelir gelmez notu görsele damgalayıp indirilebilir bir blob
  // hazırlıyoruz. Böylece "İndir" gerçek bir <a download> oluyor: tarayıcı
  // script'le tetiklenen indirmeleri engellemiyor ve tıklama anında iniyor.
  useEffect(() => {
    if (!result) return;

    let cancelled = false;
    let objectUrl = "";

    async function prepareDownload(bouquet: Bouquet) {
      setStampedUrl("");
      setPreparingDownload(true);
      try {
        const res = await fetch(
          `/api/download?url=${encodeURIComponent(bouquet.image_url)}`
        );
        if (!res.ok) throw new Error("Görsel alınamadı.");

        const bitmap = await createImageBitmap(await res.blob());
        const canvas = document.createElement("canvas");
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;

        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas oluşturulamadı.");

        ctx.drawImage(bitmap, 0, 0);
        bitmap.close();

        // Font yüklenmeden yazarsak yedek fonta düşer.
        await document.fonts.ready;
        const serif = getComputedStyle(document.documentElement)
          .getPropertyValue("--font-cormorant")
          .trim();

        const metaLine = [bouquet.recipient?.toUpperCase(), bouquet.special_date]
          .filter(Boolean)
          .join("  ·  ");

        stampGiftMessage(ctx, canvas.width, canvas.height, {
          message: bouquet.message ?? "",
          metaLine,
          serif: serif || undefined,
        });

        const stamped = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, "image/jpeg", 0.95)
        );
        if (!stamped) throw new Error("Görsel hazırlanamadı.");
        if (cancelled) return;

        objectUrl = URL.createObjectURL(stamped);
        setStampedUrl(objectUrl);
      } catch {
        if (!cancelled) setStampedUrl("");
      } finally {
        if (!cancelled) setPreparingDownload(false);
      }
    }

    prepareDownload(result);

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [result]);

  // Sayfada herhangi bir yere basınca oradan çiçekler uçuşsun.
  const spawnPetals = useCallback((x: number, y: number) => {
    const created: Petal[] = Array.from({ length: PETALS_PER_CLICK }, () => ({
      id: nextPetalId.current++,
      x,
      y,
      char: PETAL_CHARS[Math.floor(Math.random() * PETAL_CHARS.length)],
      drift: `${(Math.random() - 0.5) * 170}px`,
      spin: `${(Math.random() - 0.5) * 240}deg`,
      size: 18 + Math.random() * 22,
    }));

    setPetals((prev) => [...prev, ...created]);

    const ids = new Set(created.map((petal) => petal.id));
    setTimeout(
      () => setPetals((prev) => prev.filter((petal) => !ids.has(petal.id))),
      PETAL_LIFETIME_MS
    );
  }, []);

  function toggleFlower(label: string) {
    setFlowers((prev) => {
      if (prev.includes(label)) return prev.filter((f) => f !== label);
      if (prev.length >= LIMITS.flowers) return prev;
      return [...prev, label];
    });
  }

  function goToDesign() {
    if (!recipientName.trim()) {
      setError("Sevgilinin adını yaz.");
      return;
    }
    setError("");
    setStep("tasarim");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goBack() {
    setError("");
    setStep("kime");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function copyLink() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Link kopyalanamadı, elle seçip kopyalayabilirsin.");
    }
  }

  async function generate() {
    if (flowers.length === 0) {
      setError("En az bir çiçek seç.");
      return;
    }
    if (!style) {
      setError("Bir stil seç.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientName,
          message,
          specialDate,
          dateLabel: specialDate ? dateLabel : "",
          description,
          flowers,
          style,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Bir hata oluştu. Lütfen tekrar dene.");
        return;
      }
      setResult(data.bouquet);
      loadGallery();
    } catch {
      setError("Bir hata oluştu. Lütfen tekrar dene.");
    } finally {
      setLoading(false);
    }
  }

  const displayName = recipientName.trim() || "SEVGİLİNE";

  return (
    <div onPointerDown={(e) => spawnPetals(e.clientX, e.clientY)}>
      {/* Arka plan: tarih filigranı */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 flex items-center justify-center overflow-hidden"
      >
        <span className="date-watermark">{specialDate || "💐"}</span>
      </div>

      {/* Tıklayınca çıkan çiçekler */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      >
        {petals.map((petal) => (
          <span
            key={petal.id}
            className="petal"
            style={
              {
                left: petal.x,
                top: petal.y,
                fontSize: petal.size,
                "--drift": petal.drift,
                "--spin": petal.spin,
              } as CSSProperties
            }
          >
            {petal.char}
          </span>
        ))}
      </div>

      <main className="mx-auto max-w-3xl px-5 py-12 sm:py-20">
        <header className="text-center">
          <p className="text-[0.7rem] uppercase tracking-[0.42em] text-[var(--muted)]">
            Bouquet Maker
          </p>
          <h1 className="mt-5 font-[family-name:var(--font-cormorant)] text-5xl font-light tracking-[0.18em] text-[var(--foreground)] sm:text-7xl">
            {displayName.toUpperCase()}
          </h1>

          <div className="mx-auto mt-6 flex max-w-xs items-center gap-4">
            <div className="hairline flex-1" />
            <span className="text-[0.6rem] text-[var(--gold)]">◆</span>
            <div className="hairline flex-1" />
          </div>

          {specialDate && (
            <p className="mt-5 font-[family-name:var(--font-cormorant)] text-xl tracking-[0.3em] text-[var(--gold)]">
              {specialDate}
            </p>
          )}
        </header>

        {!result && (
          <>
            {/* Adım göstergesi */}
            <div className="mt-10 flex items-center justify-center gap-3">
              <span className="step-dot" data-active={step === "kime"}>
                1
              </span>
              <span className="h-px w-10 bg-[var(--gold-dim)]" />
              <span className="step-dot" data-active={step === "tasarim"}>
                2
              </span>
            </div>

            {step === "kime" ? (
              <section key="kime" className="step-panel mt-10 space-y-7">
                <p className="text-center text-sm leading-relaxed text-[var(--muted)]">
                  Önce kime hazırladığını ve ona ne yazacağını söyle.
                </p>

                <div>
                  <label className="block text-sm font-medium" htmlFor="recipient">
                    Sevgilinin adı
                  </label>
                  <input
                    id="recipient"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    maxLength={LIMITS.name}
                    placeholder="Elif"
                    autoFocus
                    className="field mt-2"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium" htmlFor="date">
                    Özel tarihiniz{" "}
                    <span className="font-normal text-[var(--muted)]">
                      (isteğe bağlı)
                    </span>
                  </label>
                  <input
                    id="date"
                    type="date"
                    value={dateValue}
                    onChange={(e) => setDateValue(e.target.value)}
                    className="field mt-2"
                  />
                  {dateValue && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {DATE_LABELS.map((option) => (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setDateLabel(option)}
                          data-active={dateLabel === option}
                          className="chip"
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium" htmlFor="message">
                    Çiçeğe yazılacak not{" "}
                    <span className="font-normal text-[var(--muted)]">
                      ({message.length}/{LIMITS.message})
                    </span>
                  </label>
                  <textarea
                    id="message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    maxLength={LIMITS.message}
                    rows={3}
                    placeholder="Seninle geçen her gün bir öncekinden güzel. İyi ki varsın."
                    className="field mt-2 resize-y"
                  />
                  <p className="mt-1.5 text-xs text-[var(--muted)]">
                    Hem sürpriz sayfasında hem de indirdiğin görselin üzerinde
                    görünür.
                  </p>
                </div>

                <button type="button" onClick={goToDesign} className="btn-primary">
                  Devam et
                </button>

                {/* Hangi çiçeği göndereceğine karar veremeyenler için:
                    formu bırakmadan galeriye gidip seçip dönebiliyor. */}
                <Link
                  href="/cicekler"
                  onClick={saveDraftBeforeGallery}
                  className="gallery-cta"
                >
                  <span className="text-xl">💐</span>
                  <span className="flex-1">
                    <span className="block text-sm font-medium text-[var(--gold)]">
                      Çiçek galerisini keşfet
                    </span>
                    <span className="mt-0.5 block text-xs text-[var(--muted)]">
                      {FLOWERS.length} çeşidi anlamlarıyla gör, karar vermek
                      kolaylaşsın
                    </span>
                  </span>
                  <span className="text-[var(--gold)]">→</span>
                </Link>

                {error && (
                  <p className="rounded-lg border border-[rgba(217,149,157,0.4)] bg-[rgba(217,149,157,0.1)] px-3 py-2 text-sm text-[var(--rose)]">
                    {error}
                  </p>
                )}
              </section>
            ) : (
              <section key="tasarim" className="step-panel mt-10 space-y-7">
                <p className="text-center text-sm leading-relaxed text-[var(--muted)]">
                  Şimdi buketin nasıl görüneceğine karar ver.
                </p>

                <div>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm font-medium">
                      Çiçekleri seç{" "}
                      <span className="font-normal text-[var(--muted)]">
                        ({flowers.length}/{LIMITS.flowers} seçili)
                      </span>
                    </span>
                    <Link
                      href="/cicekler"
                      onClick={saveDraftBeforeGallery}
                      className="shrink-0 text-xs text-[var(--gold)] underline-offset-4 hover:underline"
                    >
                      Galeride gör →
                    </Link>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {FLOWERS.map((flower) => {
                      const active = flowers.includes(flower.label);
                      return (
                        <button
                          key={flower.label}
                          type="button"
                          onClick={() => toggleFlower(flower.label)}
                          data-active={active}
                          disabled={!active && flowers.length >= LIMITS.flowers}
                          className="chip disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          {/* Etiket çiçeğin gerçek renginde: gül kırmızı,
                              ayçiçeği sarı, lavanta mor... */}
                          <span
                            className={flower.rainbow ? "chip-rainbow" : undefined}
                            style={
                              flower.rainbow
                                ? undefined
                                : { color: flower.color, opacity: active ? 1 : 0.85 }
                            }
                          >
                            {flower.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-sm font-medium">Stil seç</span>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {STYLES.map((option) => (
                      <button
                        key={option.label}
                        type="button"
                        onClick={() => setStyle(option.label)}
                        data-active={style === option.label}
                        className="chip"
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    className="block text-sm font-medium"
                    htmlFor="description"
                  >
                    Buketi nasıl hayal ediyorsun?{" "}
                    <span className="font-normal text-[var(--muted)]">
                      (isteğe bağlı)
                    </span>
                  </label>
                  <textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    maxLength={LIMITS.description}
                    rows={2}
                    placeholder="Neşeli, zarif, sıcak tonlarda ve bol yeşillikli."
                    className="field mt-2 resize-y"
                  />
                </div>

                <button
                  type="button"
                  onClick={generate}
                  disabled={loading}
                  className="btn-primary"
                >
                  {loading ? "Buketin hazırlanıyor" : "Buketi Oluştur"}
                </button>

                {loading && (
                  <p className="text-center text-sm text-[var(--muted)]">
                    Çiçekler diziliyor, birkaç saniye sürebilir...
                  </p>
                )}

                {error && (
                  <p className="rounded-lg border border-[rgba(217,149,157,0.4)] bg-[rgba(217,149,157,0.1)] px-3 py-2 text-sm text-[var(--rose)]">
                    {error}
                  </p>
                )}

                <button
                  type="button"
                  onClick={goBack}
                  disabled={loading}
                  className="w-full text-sm text-[var(--muted)] underline-offset-4 transition-colors hover:text-[var(--gold)] hover:underline disabled:opacity-50"
                >
                  ← Geri dön
                </button>
              </section>
            )}
          </>
        )}

        {result && (
          <section ref={resultRef} className="mt-12 scroll-mt-8">
            <h2 className="font-[family-name:var(--font-cormorant)] text-3xl font-light tracking-[0.14em] text-[var(--gold)]">
              Buket hazır
            </h2>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={result.image_url}
              alt="Üretilen buket"
              className="mt-5 w-full rounded-xl border border-[var(--gold-faint)]"
            />

            {result.message && (
              <p className="mt-6 font-[family-name:var(--font-cormorant)] text-lg italic leading-relaxed text-[var(--foreground)]">
                “{result.message}”
              </p>
            )}

            {shareUrl ? (
              <div className="mt-7 rounded-xl border border-[var(--gold-dim)] bg-[var(--surface)] p-5">
                <p className="text-sm font-medium text-[var(--gold)]">
                  Sürpriz linki hazır
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">
                  Bu linki {result.recipient}&apos;e gönder. Açtığında adını,
                  buketi ve notunu görecek. Link önizlemesi sürprizi bozmuyor.
                </p>

                <p className="mt-4 truncate rounded-lg border border-[var(--gold-faint)] bg-[rgba(0,0,0,0.25)] px-3 py-2.5 font-[family-name:var(--font-geist-mono)] text-xs text-[var(--foreground)]">
                  {shareUrl}
                </p>

                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={copyLink}
                    className="btn-ghost flex-1"
                  >
                    {copied ? "Kopyalandı ✓" : "Linki kopyala"}
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(
                      `Sana küçük bir sürprizim var 💌 ${shareUrl}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ghost flex-1 text-center"
                  >
                    WhatsApp&apos;tan gönder
                  </a>
                </div>
              </div>
            ) : (
              <p className="mt-7 rounded-lg border border-[rgba(217,149,157,0.4)] bg-[rgba(217,149,157,0.1)] px-3 py-2 text-sm text-[var(--rose)]">
                Buket üretildi ama kaydedilemediği için paylaşım linki
                oluşturulamadı. Görseli indirip kendin gönderebilirsin.
              </p>
            )}

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={generate}
                disabled={loading}
                className="btn-ghost flex-1"
              >
                {loading ? "Hazırlanıyor..." : "Yeniden oluştur"}
              </button>
              {stampedUrl ? (
                <a
                  href={stampedUrl}
                  download={`${slugify(result.recipient ?? "")}-icin-buket.jpg`}
                  className="btn-ghost flex-1 text-center"
                >
                  Görseli indir
                </a>
              ) : (
                <span className="btn-ghost flex-1 cursor-default text-center opacity-60">
                  {preparingDownload ? "Hazırlanıyor..." : "İndirilemedi"}
                </span>
              )}
            </div>

            {error && (
              <p className="mt-4 rounded-lg border border-[rgba(217,149,157,0.4)] bg-[rgba(217,149,157,0.1)] px-3 py-2 text-sm text-[var(--rose)]">
                {error}
              </p>
            )}
          </section>
        )}

        {gallery.length > 0 && (
          <section className="mt-20">
            <h2 className="font-[family-name:var(--font-cormorant)] text-3xl font-light tracking-[0.14em] text-[var(--gold)]">
              İlham galerisi
            </h2>
            <p className="mt-1.5 text-sm text-[var(--muted)]">
              Başkalarının hazırladığı buketler. İsimler ve notlar gizli.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {gallery.map((bouquet, i) => (
                <figure key={`${bouquet.image_url}-${i}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={bouquet.image_url}
                    alt="Buket"
                    loading="lazy"
                    className="aspect-square w-full rounded-lg border border-[var(--gold-faint)] object-cover"
                  />
                  <figcaption className="mt-1.5 truncate text-xs text-[var(--muted)]">
                    {[bouquet.style, bouquet.flowers.join(", ")]
                      .filter(Boolean)
                      .join(" · ")}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        <footer className="mt-20 text-center">
          <div className="mx-auto flex max-w-xs items-center gap-4">
            <div className="hairline flex-1" />
            <span className="text-[0.6rem] text-[var(--gold)]">◆</span>
            <div className="hairline flex-1" />
          </div>
          <p className="mt-5 font-[family-name:var(--font-cormorant)] text-sm tracking-[0.3em] text-[var(--muted)]">
            BOUQUET MAKER
          </p>
        </footer>
      </main>
    </div>
  );
}
