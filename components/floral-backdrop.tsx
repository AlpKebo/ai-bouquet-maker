// Sayfanın kenar boşluklarına serpiştirilen ince çizgi çiçekler.
//
// Hepsi yalnızca xl (1280px) ve üstünde görünüyor: içerik sütunu en fazla
// 1024px, dolayısıyla çizimlerin yazıya değmeyeceği boşluk ancak o
// genişlikten sonra oluşuyor. Dar ekranda hiç basılmıyorlar.
//
// Fixed duruyorlar; sayfayla kaymayıp kenarda sabit bir çerçeve gibi
// kalıyorlar. Opaklık düşük tutuldu, arka planda kalsınlar diye.

const STROKE = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.3,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

/** Yapraklı ince bir dal. */
function Sprig({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <g {...STROKE}>
        <path d="M50 98C50 74 50 50 56 22" />
        <path d="M50 84C38 81 31 70 35 60c11 2 17 14 15 24Z" />
        <path d="M51 70c11-2 19-12 16-22-11 2-18 12-16 22Z" />
        <path d="M52 56C41 53 34 43 38 33c11 2 17 13 14 23Z" />
        <path d="M55 42c11-2 18-12 15-22-11 2-17 12-15 22Z" />
        <circle cx="57" cy="17" r="3" />
      </g>
    </svg>
  );
}

/** Sarmal taçlı bir gül. */
function Rose({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <g {...STROKE}>
        <path d="M50 44c-5 0-8-3-8-7s4-7 9-7c7 0 12 5 12 12s-6 13-14 13c-10 0-17-8-17-18s9-19 20-19c13 0 23 10 23 23" />
        <path d="M50 98V56" />
        <path d="M50 74C39 74 31 66 31 56c11 0 19 8 19 18Z" />
        <path d="M50 66c10 0 18-7 18-16-10 0-18 7-18 16Z" />
      </g>
    </svg>
  );
}

/** Lavanta başağı. */
function Lavender({ className }: { className?: string }) {
  const buds = Array.from({ length: 9 }, (_, i) => {
    const y = 16 + i * 6.5;
    const dx = i % 2 === 0 ? -6 : 6;
    return <ellipse key={i} cx={50 + dx} cy={y} rx="4.4" ry="3" />;
  });

  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <g {...STROKE}>
        <path d="M50 98V20" />
        {buds}
        <ellipse cx="50" cy="11" rx="4" ry="3" />
      </g>
    </svg>
  );
}

/** Kurdeleyle bağlanmış küçük bir buket. */
function Bouquet({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <g {...STROKE}>
        {/* saplar */}
        <path d="M50 96V62" />
        <path d="M50 70C42 62 36 50 36 38" />
        <path d="M50 70c8-8 14-20 14-32" />
        {/* çiçek başları */}
        <circle cx="36" cy="33" r="7" />
        <path d="M36 33c0-3 2-5 5-5" />
        <circle cx="64" cy="33" r="7" />
        <path d="M64 33c0-3 2-5 5-5" />
        <circle cx="50" cy="24" r="8.5" />
        <path d="M50 24c0-4 3-7 7-7" />
        {/* yapraklar */}
        <path d="M50 60C41 60 34 53 34 44c10 0 16 7 16 16Z" />
        <path d="M50 56c9 0 16-7 16-15-9 0-16 7-16 15Z" />
        {/* kurdele */}
        <path d="M42 66h16" />
        <path d="M50 66c-4-4-9-5-11-2s2 6 6 5 5-3 5-3Zm0 0c4-4 9-5 11-2s-2 6-6 5-5-3-5-3Z" />
      </g>
    </svg>
  );
}

export default function FloralBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 hidden select-none overflow-hidden xl:block"
    >
      {/* Konumlar en dar kırılıma (1280px) göre ayarlandı: orada en geniş
          içerik sütunu 1024px, yani kenarda 148px boşluk kalıyor. Hiçbir
          çizim o sınırı geçmiyor, daha geniş ekranda aralık büyüyor. */}
      <Sprig className="absolute left-[1.5%] top-[9%] w-20 -rotate-12 text-[var(--rose)] opacity-25" />
      <Bouquet className="absolute bottom-[9%] left-[2%] w-24 rotate-6 text-[var(--rose)] opacity-[0.22]" />
      <Lavender className="absolute left-[3%] top-[46%] w-12 -rotate-6 text-[var(--gold)] opacity-30" />

      <Rose className="absolute right-[2%] top-[13%] w-24 rotate-12 text-[var(--rose)] opacity-[0.22]" />
      <Sprig className="absolute right-[1.5%] top-[54%] w-16 rotate-[160deg] text-[var(--gold)] opacity-[0.28]" />
      <Bouquet className="absolute bottom-[10%] right-[2.5%] w-20 -rotate-6 text-[var(--rose)] opacity-25" />
    </div>
  );
}
