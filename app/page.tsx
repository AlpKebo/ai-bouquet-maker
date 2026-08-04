"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import {
  FLOWERS,
  GIFT_MESSAGE,
  RECIPIENT_NAME,
  SPECIAL_DATE,
  STYLES,
  type Bouquet,
} from "@/lib/constants";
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

export default function Home() {
  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [flowers, setFlowers] = useState<string[]>([]);
  const [style, setStyle] = useState("");

  const [loading, setLoading] = useState(false);
  const [stampedUrl, setStampedUrl] = useState("");
  const [preparingDownload, setPreparingDownload] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Bouquet | null>(null);
  const [history, setHistory] = useState<Bouquet[]>([]);

  const [petals, setPetals] = useState<Petal[]>([]);
  const nextPetalId = useRef(0);

  useEffect(() => {
    loadHistory();
  }, []);

  async function loadHistory() {
    try {
      const res = await fetch("/api/bouquets");
      const data = await res.json();
      if (res.ok) setHistory(data.bouquets ?? []);
    } catch {
      // Geçmiş yüklenemezse sessiz geç, ana akışı bozmasın.
    }
  }

  // Buket gelir gelmez notu görsele damgalayıp indirilebilir bir blob
  // hazırlıyoruz. Böylece "İndir" gerçek bir <a download> oluyor: tarayıcı
  // script'le tetiklenen indirmeleri engellemiyor ve tıklama anında iniyor.
  useEffect(() => {
    if (!result) {
      setStampedUrl("");
      return;
    }

    let cancelled = false;
    let objectUrl = "";

    setStampedUrl("");
    setPreparingDownload(true);

    (async () => {
      try {
        const res = await fetch(
          `/api/download?url=${encodeURIComponent(result.image_url)}`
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

        stampGiftMessage(ctx, canvas.width, canvas.height, {
          message: GIFT_MESSAGE,
          date: SPECIAL_DATE,
          name: RECIPIENT_NAME,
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
    })();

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
    setFlowers((prev) =>
      prev.includes(label) ? prev.filter((f) => f !== label) : [...prev, label]
    );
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
        body: JSON.stringify({ reason, description, flowers, style }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Bir hata oluştu. Lütfen tekrar dene.");
        return;
      }
      setResult(data.bouquet);
      loadHistory();
    } catch {
      setError("Bir hata oluştu. Lütfen tekrar dene.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div onPointerDown={(e) => spawnPetals(e.clientX, e.clientY)}>
      {/* Arka plan: tarih filigranı ve köşe ışıkları */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 flex items-center justify-center overflow-hidden"
      >
        <span className="date-watermark">{SPECIAL_DATE}</span>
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
            {`${RECIPIENT_NAME}'s Bouquet Maker`}
          </p>
          <h1 className="mt-5 font-[family-name:var(--font-cormorant)] text-6xl font-light tracking-[0.22em] text-[var(--foreground)] sm:text-7xl">
            {RECIPIENT_NAME.toUpperCase()}
          </h1>

          <div className="mx-auto mt-6 flex max-w-xs items-center gap-4">
            <div className="hairline flex-1" />
            <span className="text-[0.6rem] text-[var(--gold)]">◆</span>
            <div className="hairline flex-1" />
          </div>

          <p className="mt-5 font-[family-name:var(--font-cormorant)] text-xl tracking-[0.3em] text-[var(--gold)]">
            {SPECIAL_DATE}
          </p>
          <p className="mt-4 text-sm text-[var(--muted)]">
            {"Manitanın kredi kartını çaldın, istediğin çiçeği tasarla!"}
          </p>
        </header>

        <section className="mt-14 space-y-7">
          <div>
            <label className="block text-sm font-medium" htmlFor="recipient">
              Bu buket kimin için?
            </label>
            <input
              id="recipient"
              value={RECIPIENT_NAME}
              readOnly
              className="field mt-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium" htmlFor="reason">
              {"Alp'e bir not"}
            </label>
            <textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={2}
              placeholder="Kartını geri vermiyorum bu arada."
              className="field mt-2 resize-y"
            />
          </div>

          <div>
            <label className="block text-sm font-medium" htmlFor="description">
              Buketi nasıl hayal ediyorsun?
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="Neşeli, zarif, sıcak tonlarda ve bol yeşillikli."
              className="field mt-2 resize-y"
            />
          </div>

          <div>
            <span className="block text-sm font-medium">
              Çiçekleri seç{" "}
              <span className="font-normal text-[var(--muted)]">
                ({flowers.length} seçili)
              </span>
            </span>
            <div className="mt-3 flex flex-wrap gap-2">
              {FLOWERS.map((flower) => (
                <button
                  key={flower.label}
                  type="button"
                  onClick={() => toggleFlower(flower.label)}
                  data-active={flowers.includes(flower.label)}
                  className="chip"
                >
                  {flower.label}
                </button>
              ))}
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

          <button
            type="button"
            onClick={generate}
            disabled={loading}
            className="btn-primary"
          >
            {loading ? "Hazırlanıyor" : "Buketi Oluştur"}
          </button>

          {error && (
            <p className="rounded-lg border border-[rgba(217,149,157,0.4)] bg-[rgba(217,149,157,0.1)] px-3 py-2 text-sm text-[var(--rose)]">
              {error}
            </p>
          )}
        </section>

        {result && (
          <section className="mt-16">
            <h2 className="font-[family-name:var(--font-cormorant)] text-3xl font-light tracking-[0.14em] text-[var(--gold)]">
              Buketin hazır
            </h2>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={result.image_url}
              alt="Üretilen buket"
              className="mt-5 w-full rounded-xl border border-[var(--gold-faint)]"
            />
            <dl className="mt-5 space-y-1.5 text-sm">
              <div>
                <dt className="inline text-[var(--gold)]">Çiçekler: </dt>
                <dd className="inline text-[var(--muted)]">
                  {result.flowers.join(", ")}
                </dd>
              </div>
              <div>
                <dt className="inline text-[var(--gold)]">Stil: </dt>
                <dd className="inline text-[var(--muted)]">{result.style}</dd>
              </div>
              {result.description && (
                <div>
                  <dt className="inline text-[var(--gold)]">Tarif: </dt>
                  <dd className="inline text-[var(--muted)]">
                    {result.description}
                  </dd>
                </div>
              )}
              {result.reason && (
                <div>
                  <dt className="inline text-[var(--gold)]">
                    {"Alp'e notun: "}
                  </dt>
                  <dd className="inline text-[var(--muted)]">{result.reason}</dd>
                </div>
              )}
            </dl>

            <p className="mt-5 font-[family-name:var(--font-cormorant)] text-lg italic text-[var(--muted)]">
              “{GIFT_MESSAGE}”
              <span className="mt-1 block text-xs not-italic tracking-[0.2em] text-[var(--gold)]">
                indirdiğinde görselin üzerine işlenir
              </span>
            </p>

            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={generate}
                disabled={loading}
                className="btn-ghost flex-1"
              >
                Tekrar oluştur
              </button>
              {stampedUrl ? (
                <a
                  href={stampedUrl}
                  download={`${RECIPIENT_NAME.toLowerCase()}-icin-buket.jpg`}
                  className="btn-ghost flex-1 text-center"
                >
                  İndir
                </a>
              ) : (
                <span className="btn-ghost flex-1 cursor-default text-center opacity-60">
                  {preparingDownload ? "Hazırlanıyor..." : "İndirilemedi"}
                </span>
              )}
            </div>
          </section>
        )}

        {history.length > 0 && (
          <section className="mt-20">
            <h2 className="font-[family-name:var(--font-cormorant)] text-3xl font-light tracking-[0.14em] text-[var(--gold)]">
              Geçmiş buketler
            </h2>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {history.map((bouquet) => (
                <figure key={bouquet.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={bouquet.image_url}
                    alt="Geçmiş buket"
                    className="aspect-square w-full rounded-lg border border-[var(--gold-faint)] object-cover"
                  />
                  <figcaption className="mt-1.5 truncate text-xs text-[var(--muted)]">
                    {bouquet.style} · {bouquet.flowers.join(", ")}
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
            {RECIPIENT_NAME.toUpperCase()} · {SPECIAL_DATE}
          </p>
        </footer>
      </main>
    </div>
  );
}
