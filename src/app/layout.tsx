import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { ServiceWorker } from "@/components/ServiceWorker";
import type { Lang } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "ChahnShop — Import Chine → Mauritanie",
  description: "Import et sourcing de produits depuis la Chine vers la Mauritanie. Commandez en ligne, payez par Bankily, Masrvi ou Sedad.",
  manifest: "/manifest.json",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "ChahnShop" },
};

export const viewport: Viewport = {
  themeColor: "#0369a1",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang: Lang = ((await cookies()).get("lang")?.value as Lang) ?? "fr";
  const dir = lang === "ar" ? "rtl" : "ltr";

  return (
    <html lang={lang} dir={dir}>
      <body className="min-h-screen flex flex-col">
        <Header lang={lang} />
        <main className="flex-1">{children}</main>
        <Footer lang={lang} />
        <WhatsAppFloat lang={lang} />
        <ServiceWorker />
      </body>
    </html>
  );
}
