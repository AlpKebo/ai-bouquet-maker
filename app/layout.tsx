import type { Metadata } from "next";
import { Cormorant_Garamond, Geist, Geist_Mono } from "next/font/google";
import FloralBackdrop from "@/components/floral-backdrop";
import "./globals.css";

// latin-ext olmadan ş/ğ/ı gibi harfler yedek fonta düşüyor.
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "latin-ext"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "latin-ext"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
});

// Ana sayfanın önizlemesi ürünü anlatıyor. Paylaşılan sürpriz sayfası
// (/b/[shareId]) bu başlığı kendi metadata'sıyla eziyor; oradaki metin
// bilerek buketten hiç bahsetmiyor.
const TITLE = "Bouquet Maker — Sevgiline özel buket";
const DESCRIPTION =
  "Sevgiline dakikalar içinde ona özel bir buket hazırla. Adını, tarihinizi ve notunu yaz, çıkan linki gönder.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
    locale: "tr_TR",
  },
  twitter: {
    card: "summary",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="tr"
      className={`${geistSans.variable} ${geistMono.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <FloralBackdrop />
        {children}
      </body>
    </html>
  );
}
