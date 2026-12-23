import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic, Montserrat } from "next/font/google";
import "../globals.css";

const ibmArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-arabic",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "باريس كوزمتيك — لوحة الإدارة",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${ibmArabic.variable} ${montserrat.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#F6F2EC] text-[#1A1A1A] antialiased"
      >
        {children}
      </body>
    </html>
  );
}
