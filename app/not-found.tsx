import Link from "next/link";

// Sürpriz linkleri elle yazılamayacak kadar rastgele; buraya düşen kullanıcı
// büyük ihtimalle linki eksik kopyalamıştır. Ton bozulmasın diye Next'in
// varsayılan 404'ü yerine sayfanın kendi temasında bir sayfa gösteriyoruz.
export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 text-center">
      <p className="text-[0.7rem] uppercase tracking-[0.42em] text-[var(--muted)]">
        Bulunamadı
      </p>
      <h1 className="mt-6 font-[family-name:var(--font-cormorant)] text-4xl font-light tracking-[0.14em] text-[var(--foreground)]">
        Bu buket burada değil
      </h1>

      <div className="mx-auto mt-7 flex w-full max-w-[14rem] items-center gap-4">
        <div className="hairline flex-1" />
        <span className="text-[0.6rem] text-[var(--gold)]">◆</span>
        <div className="hairline flex-1" />
      </div>

      <p className="mt-7 text-sm leading-relaxed text-[var(--muted)]">
        Link eksik kopyalanmış olabilir. Sana gönderilen adresin tamamını
        kullanmayı dene.
      </p>

      <Link href="/" className="btn-ghost mt-8">
        Kendi buketini hazırla
      </Link>
    </main>
  );
}
