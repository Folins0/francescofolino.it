import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Font nel progetto e non da next/font/google: il build non dipende da Google Fonts.
const playfair = localFont({
  src: [
    { path: "./fonts/playfair-display-latin.woff2", weight: "500 700", style: "normal" },
    { path: "./fonts/playfair-display-latin-italic.woff2", weight: "500 700", style: "italic" },
  ],
  variable: "--font-display",
  adjustFontFallback: "Times New Roman",
});

const poppins = localFont({
  src: [
    { path: "./fonts/poppins-latin-300.woff2", weight: "300", style: "normal" },
    { path: "./fonts/poppins-latin-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/poppins-latin-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/poppins-latin-600.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-body",
});

const DESCRIZIONE =
  "Nail art e cura delle unghie. Prenota un appuntamento: ti risponderemo su WhatsApp.";

export const metadata: Metadata = {
  metadataBase: new URL("https://shoganails.ch"),
  title: "Shoganails",
  description: DESCRIZIONE,
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Shoganails",
  },
  openGraph: {
    title: "Shoganails",
    description: DESCRIZIONE,
    url: "https://shoganails.ch",
    siteName: "Shoganails",
    locale: "it_IT",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Shoganails — nail art fatto a mano",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Shoganails",
    description: DESCRIZIONE,
    images: ["/og-image.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#f97148",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="it" className={`${playfair.variable} ${poppins.variable}`}>
      <body className="font-body text-stone-800 antialiased">{children}</body>
    </html>
  );
}
