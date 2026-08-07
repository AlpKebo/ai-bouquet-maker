"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Bouquet } from "@/lib/constants";

const PETAL_CHARS = ["🌸", "🌷", "🌹", "🌺", "💐", "🌼"];
const BURST_COUNT = 26;
const PETAL_LIFETIME_MS = 2600;

type Petal = {
  id: number;
  x: number;
  y: number;
  char: string;
  drift: string;
  spin: string;
  size: number;
  delay: string;
};

export default function Reveal({ bouquet }: { bouquet: Bouquet }) {
  const [opened, setOpened] = useState(false);
  const [petals, setPetals] = useState<Petal[]>([]);
  const nextPetalId = useRef(0);

  const name = bouquet.recipient?.trim() || "Sevgilim";
  const dateLine = [bouquet.date_label, bouquet.special_date]
    .filter(Boolean)
    .join(" · ");

  // Zarf açılınca ekranın altından çiçekler yükselsin.
  function burst() {
    setOpened(true);

    const created: Petal[] = Array.from({ length: BURST_COUNT }, () => ({
      id: nextPetalId.current++,
      x: Math.random() * window.innerWidth,
      y: window.innerHeight * (0.75 + Math.random() * 0.25),
      char: PETAL_CHARS[Math.floor(Math.random() * PETAL_CHARS.length)],
      drift: `${(Math.random() - 0.5) * 240}px`,
      spin: `${(Math.random() - 0.5) * 320}deg`,
      size: 20 + Math.random() * 26,
      delay: `${Math.random() * 700}ms`,
    }));

    setPetals(created);
    setTimeout(() => setPetals([]), PETAL_LIFETIME_MS + 800);
  }

  // Açılış sonrası sayfa uzuyor; en başa sabitleyelim.
  useEffect(() => {
    if (opened) window.scrollTo({ top: 0 });
  }, [opened]);

  return (
    <div className="relative">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 flex items-center justify-center overflow-hidden"
      >
        <span className="date-watermark">{bouquet.special_date || "💐"}</span>
      </div>

      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      >
        {petals.map((petal) => (
          <span
            key={petal.id}
            className="petal petal-slow"
            style={
              {
                left: petal.x,
                top: petal.y,
                fontSize: petal.size,
                animationDelay: petal.delay,
                "--drift": petal.drift,
                "--spin": petal.spin,
              } as CSSProperties
            }
          >
            {petal.char}
          </span>
        ))}
      </div>

      {!opened ? (
        <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center px-6 text-center">
          <p className="text-[0.7rem] uppercase tracking-[0.42em] text-[var(--muted)]">
            Sana özel
          </p>
          <h1 className="mt-6 font-[family-name:var(--font-cormorant)] text-4xl font-light tracking-[0.14em] text-[var(--foreground)] sm:text-5xl">
            Merhaba, {name}
          </h1>

          <div className="mx-auto mt-7 flex w-full max-w-[14rem] items-center gap-4">
            <div className="hairline flex-1" />
            <span className="text-[0.6rem] text-[var(--gold)]">◆</span>
            <div className="hairline flex-1" />
          </div>

          <div className="envelope mt-10" aria-hidden>
            💌
          </div>

          <p className="mt-8 text-sm leading-relaxed text-[var(--muted)]">
            Biri sana bir şey bıraktı.
          </p>

          <button
            type="button"
            onClick={burst}
            className="btn-primary mt-7 max-w-xs"
          >
            Zarfı aç
          </button>
        </main>
      ) : (
        <main className="mx-auto max-w-2xl px-6 py-14 sm:py-20">
          <header className="reveal-item text-center" style={{ "--i": 0 } as CSSProperties}>
            <p className="text-[0.7rem] uppercase tracking-[0.42em] text-[var(--muted)]">
              Senin için hazırlandı
            </p>
            <h1 className="mt-5 font-[family-name:var(--font-cormorant)] text-5xl font-light tracking-[0.18em] text-[var(--foreground)] sm:text-6xl">
              {name.toUpperCase()}
            </h1>
            <div className="mx-auto mt-6 flex max-w-xs items-center gap-4">
              <div className="hairline flex-1" />
              <span className="text-[0.6rem] text-[var(--gold)]">◆</span>
              <div className="hairline flex-1" />
            </div>
          </header>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={bouquet.image_url}
            alt={`${name} için hazırlanmış buket`}
            className="reveal-item mt-10 w-full rounded-xl border border-[var(--gold-faint)]"
            style={{ "--i": 1 } as CSSProperties}
          />

          {bouquet.message && (
            <p
              className="reveal-item mt-10 text-center font-[family-name:var(--font-cormorant)] text-2xl font-light italic leading-relaxed text-[var(--foreground)]"
              style={{ "--i": 2 } as CSSProperties}
            >
              “{bouquet.message}”
            </p>
          )}

          <div
            className="reveal-item mt-10 text-center"
            style={{ "--i": 3 } as CSSProperties}
          >
            <div className="mx-auto flex max-w-[12rem] items-center gap-4">
              <div className="hairline flex-1" />
              <span className="text-[0.6rem] text-[var(--gold)]">◆</span>
              <div className="hairline flex-1" />
            </div>

            {dateLine && (
              <p className="mt-6 font-[family-name:var(--font-cormorant)] text-lg tracking-[0.24em] text-[var(--gold)]">
                {dateLine}
              </p>
            )}
            {bouquet.sender_name && (
              <p className="mt-3 text-sm tracking-[0.2em] text-[var(--muted)]">
                {bouquet.sender_name.toUpperCase()}&apos;TEN
              </p>
            )}
          </div>

          <footer
            className="reveal-item mt-20 text-center"
            style={{ "--i": 4 } as CSSProperties}
          >
            <div className="mx-auto flex max-w-xs items-center gap-4">
              <div className="hairline flex-1" />
              <span className="text-[0.6rem] text-[var(--gold)]">◆</span>
              <div className="hairline flex-1" />
            </div>
            <Link
              href="/"
              className="mt-6 inline-block text-sm text-[var(--muted)] underline-offset-4 transition-colors hover:text-[var(--gold)] hover:underline"
            >
              Sen de sevdiğin birine buket hazırla →
            </Link>
          </footer>
        </main>
      )}
    </div>
  );
}
