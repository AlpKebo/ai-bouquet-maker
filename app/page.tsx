"use client";

import { useEffect, useState } from "react";
import { FLOWERS, STYLES, type Bouquet } from "@/lib/constants";

export default function Home() {
  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [flowers, setFlowers] = useState<string[]>([]);
  const [style, setStyle] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Bouquet | null>(null);
  const [history, setHistory] = useState<Bouquet[]>([]);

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

  const chipClass = (active: boolean) =>
    `rounded-full border px-3 py-1.5 text-sm transition ${
      active
        ? "border-rose-400 bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-200"
        : "border-neutral-300 hover:border-neutral-400 dark:border-neutral-700"
    }`;

  return (
    <main className="mx-auto max-w-3xl px-5 py-10 sm:py-16">
      <header className="text-center">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          AI Bouquet Maker
        </h1>
        <p className="mt-2 text-sm text-neutral-500 sm:text-base">
          Annene özel bir buket tasarla.
        </p>
      </header>

      <section className="mt-10 space-y-6">
        <div>
          <label className="block text-sm font-medium" htmlFor="recipient">
            Bu buketi kimin için hazırlıyorsun?
          </label>
          <input
            id="recipient"
            value="Annem"
            readOnly
            className="mt-2 w-full rounded-lg border border-neutral-300 bg-neutral-100 px-3 py-2 text-neutral-500 dark:border-neutral-700 dark:bg-neutral-900"
          />
        </div>

        <div>
          <label className="block text-sm font-medium" htmlFor="reason">
            Neden gönderiyorsun?
          </label>
          <textarea
            id="reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={2}
            placeholder="Bana her zaman destek olduğu için."
            className="mt-2 w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 outline-none focus:border-rose-400 dark:border-neutral-700"
          />
        </div>

        <div>
          <label className="block text-sm font-medium" htmlFor="description">
            Onu nasıl tarif edersin?
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            placeholder="Neşeli, zarif, sıcak ve sakin biri."
            className="mt-2 w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 outline-none focus:border-rose-400 dark:border-neutral-700"
          />
        </div>

        <div>
          <span className="block text-sm font-medium">
            Çiçekleri seç{" "}
            <span className="font-normal text-neutral-500">
              ({flowers.length} seçili)
            </span>
          </span>
          <div className="mt-2 flex flex-wrap gap-2">
            {FLOWERS.map((flower) => (
              <button
                key={flower.label}
                type="button"
                onClick={() => toggleFlower(flower.label)}
                className={chipClass(flowers.includes(flower.label))}
              >
                {flower.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="block text-sm font-medium">Stil seç</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {STYLES.map((option) => (
              <button
                key={option.label}
                type="button"
                onClick={() => setStyle(option.label)}
                className={chipClass(style === option.label)}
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
          className="w-full rounded-lg bg-rose-600 px-4 py-3 font-medium text-white transition hover:bg-rose-700 disabled:opacity-60"
        >
          {loading ? "Buket hazırlanıyor..." : "Generate Bouquet"}
        </button>

        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-200">
            {error}
          </p>
        )}
      </section>

      {result && (
        <section className="mt-12">
          <h2 className="text-xl font-semibold">Buketin hazır</h2>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={result.image_url}
            alt="Üretilen buket"
            className="mt-4 w-full rounded-xl border border-neutral-200 dark:border-neutral-800"
          />
          <dl className="mt-4 space-y-1 text-sm">
            <div>
              <dt className="inline font-medium">Çiçekler: </dt>
              <dd className="inline text-neutral-600 dark:text-neutral-400">
                {result.flowers.join(", ")}
              </dd>
            </div>
            <div>
              <dt className="inline font-medium">Stil: </dt>
              <dd className="inline text-neutral-600 dark:text-neutral-400">
                {result.style}
              </dd>
            </div>
            {result.description && (
              <div>
                <dt className="inline font-medium">Annen: </dt>
                <dd className="inline text-neutral-600 dark:text-neutral-400">
                  {result.description}
                </dd>
              </div>
            )}
            {result.reason && (
              <div>
                <dt className="inline font-medium">Neden: </dt>
                <dd className="inline text-neutral-600 dark:text-neutral-400">
                  {result.reason}
                </dd>
              </div>
            )}
          </dl>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={generate}
              disabled={loading}
              className="flex-1 rounded-lg border border-neutral-300 px-4 py-2.5 font-medium transition hover:border-neutral-400 disabled:opacity-60 dark:border-neutral-700"
            >
              Tekrar oluştur
            </button>
            <a
              href={`/api/download?url=${encodeURIComponent(result.image_url)}`}
              className="flex-1 rounded-lg bg-neutral-900 px-4 py-2.5 text-center font-medium text-white transition hover:bg-neutral-700 dark:bg-neutral-100 dark:text-neutral-900"
            >
              İndir
            </a>
          </div>
        </section>
      )}

      {history.length > 0 && (
        <section className="mt-16">
          <h2 className="text-xl font-semibold">Geçmiş buketler</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {history.map((bouquet) => (
              <figure key={bouquet.id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={bouquet.image_url}
                  alt="Geçmiş buket"
                  className="aspect-square w-full rounded-lg border border-neutral-200 object-cover dark:border-neutral-800"
                />
                <figcaption className="mt-1 truncate text-xs text-neutral-500">
                  {bouquet.style} · {bouquet.flowers.join(", ")}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
