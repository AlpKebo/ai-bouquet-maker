import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import type { Bouquet } from "@/lib/constants";
import Reveal from "./reveal";

// Sürprizin bozulmaması için WhatsApp/iMessage önizlemesi buketten,
// isimden ve tarihten hiç bahsetmiyor. Sayfanın kendisi de tıklanana
// kadar içeriği göstermiyor.
const SHARE_TITLE = "En değerlime";
const SHARE_DESCRIPTION = "Sana küçük bir şey hazırladım. Aç bakalım.";

export const metadata: Metadata = {
  title: SHARE_TITLE,
  description: SHARE_DESCRIPTION,
  robots: { index: false, follow: false },
  openGraph: {
    title: SHARE_TITLE,
    description: SHARE_DESCRIPTION,
    type: "website",
    locale: "tr_TR",
  },
  twitter: {
    card: "summary",
    title: SHARE_TITLE,
    description: SHARE_DESCRIPTION,
  },
};

async function getBouquet(shareId: string): Promise<Bouquet | null> {
  const { data, error } = await supabase
    .from("bouquets")
    .select("*")
    .eq("share_id", shareId)
    .maybeSingle();

  if (error) {
    console.error("Supabase hatası:", error);
    return null;
  }
  return data;
}

export default async function SharedBouquetPage({
  params,
}: PageProps<"/b/[shareId]">) {
  const { shareId } = await params;
  const bouquet = await getBouquet(shareId);

  if (!bouquet) notFound();

  return <Reveal bouquet={bouquet} />;
}
