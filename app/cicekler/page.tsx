"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  FLOWERS,
  FLOWER_GROUPS,
  LIMITS,
  type Flower,
} from "@/lib/constants";
import { FLOWER_IMAGES } from "@/lib/flower-images";
import { readDraft, writeDraft } from "@/lib/draft";

/** Aramada "sakayik" yazınca "Şakayık" bulunsun. */
function normalize(value: string) {
  const map: Record<string, string> = {
    ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i",
  };
  return value
    .toLocaleLowerCase("tr-TR")
    .replace(/[çğıöşüâî]/g, (ch) => map[ch] ?? ch);
}

export default function FlowerGallery() {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState("");

  // Formdaki mevcut seçim galeriye taşınsın; kullanıcı sıfırdan
  // başlamasın. Sunucu render'ıyla çakışmaması için efekt içinde.
  useEffect(() => {
    function restore() {
      const draft = readDraft();
      if (draft?.flowers?.length) setSelected(draft.flowers);
    }
    restore();
  }, []);

  const matches = useMemo(() => {
    const needle = normalize(query.trim());
    if (!needle) return FLOWERS;
    return FLOWERS.filter(
      (flower) =>
        normalize(flower.label).includes(needle) ||
        normalize(flower.meaning).includes(needle)
    );
  }, [query]);

  const grouped = useMemo(() => {
    return FLOWER_GROUPS.map((group) => ({
      group,
      flowers: matches.filter((flower) => flower.group === group),
    })).filter((section) => section.flowers.length > 0);
  }, [matches]);

  const full = selected.length >= LIMITS.flowers;

  function toggle(label: string) {
    setSelected((prev) => {
      if (prev.includes(label)) return prev.filter((f) => f !== label);
      if (prev.length >= LIMITS.flowers) return prev;
      return [...prev, label];
    });
  }

  function useSelection() {
    // Buket adımına dönüyoruz: kullanıcı zaten çiçek seçmeye gelmişti.
    writeDraft({ flowers: selected, step: "tasarim" });
    router.push("/");
  }

  return (
    <main className="mx-auto max-w-5xl px-5 pb-32 pt-12 sm:pt-16">
      <header className="text-center">
        <p className="text-[0.7rem] uppercase tracking-[0.42em] text-[var(--muted)]">
          Çiçek galerisi
        </p>
        <h1 className="mt-5 font-[family-name:var(--font-cormorant)] text-4xl font-light tracking-[0.16em] text-[var(--foreground)] sm:text-5xl">
          NE GÖNDERSEN?
        </h1>

        <div className="mx-auto mt-6 flex max-w-xs items-center gap-4">
          <div className="hairline flex-1" />
          <span className="text-[0.6rem] text-[var(--gold)]">◆</span>
          <div className="hairline flex-1" />
        </div>

        <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-[var(--muted)]">
          {FLOWERS.length} çiçek arasından en fazla {LIMITS.flowers} tanesini
          seç. Her birinin altında ne anlama geldiği yazıyor.
        </p>
      </header>

      <div className="mt-8">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Çiçek ara — gül, huzur, sadakat..."
          className="field"
          aria-label="Çiçek ara"
        />
      </div>

      {grouped.length === 0 ? (
        <p className="mt-16 text-center text-sm text-[var(--muted)]">
          “{query}” için bir şey bulamadım. Başka bir kelime dene.
        </p>
      ) : (
        grouped.map((section) => (
          <section key={section.group} className="mt-12">
            <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-light tracking-[0.14em] text-[var(--rose-deep)]">
              {section.group}
            </h2>
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {section.flowers.map((flower) => (
                <FlowerCard
                  key={flower.label}
                  flower={flower}
                  active={selected.includes(flower.label)}
                  disabled={full && !selected.includes(flower.label)}
                  onToggle={() => toggle(flower.label)}
                />
              ))}
            </div>
          </section>
        ))
      )}

      {/* Seçim çubuğu hep ekranda: kullanıcı listeyi gezerken kaç tane
          seçtiğini ve nasıl geri döneceğini kaybetmesin. */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--gold-faint)] bg-[rgba(251,230,238,0.93)] backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-5 py-4">
          <p className="flex-1 text-sm text-[var(--muted)]">
            <span className="text-[var(--rose-deep)]">{selected.length}</span> /{" "}
            {LIMITS.flowers} seçili
            {selected.length > 0 && (
              <span className="ml-2 hidden truncate sm:inline">
                · {selected.join(", ")}
              </span>
            )}
          </p>

          <Link href="/" className="btn-ghost">
            Vazgeç
          </Link>
          <button
            type="button"
            onClick={useSelection}
            disabled={selected.length === 0}
            className="btn-ghost border-[var(--rose)] text-[var(--rose-deep)] disabled:opacity-40"
          >
            Seçimi kullan →
          </button>
        </div>
      </div>
    </main>
  );
}

function FlowerCard({
  flower,
  active,
  disabled,
  onToggle,
}: {
  flower: Flower;
  active: boolean;
  disabled: boolean;
  onToggle: () => void;
}) {
  const image = FLOWER_IMAGES[flower.label];

  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={disabled}
      data-active={active}
      aria-pressed={active}
      className="flower-card"
    >
      <span className="flower-card-frame">
        {image ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={image}
            alt={flower.label}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="grid h-full w-full place-items-center text-2xl">
            🌸
          </span>
        )}
        {active && <span className="flower-card-check">✓</span>}
      </span>

      <span
        className={`mt-2.5 block text-sm font-medium ${
          flower.rainbow ? "chip-rainbow" : ""
        }`}
        style={flower.rainbow ? undefined : { color: flower.color }}
      >
        {flower.label}
      </span>
      <span className="mt-0.5 block text-xs leading-snug text-[var(--muted)]">
        {flower.meaning}
      </span>
    </button>
  );
}
