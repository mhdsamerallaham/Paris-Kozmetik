import Link from "next/link";
import "./globals.css";

export default function RootNotFound() {
  return (
    <html lang="tr" dir="ltr">
      <body className="flex min-h-screen flex-col items-center justify-center bg-[#FAF6F0] px-4 text-center text-[#1A1A1A] antialiased">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#4D0A23]">
          404
        </p>
        <h1 className="mt-3 text-3xl font-semibold">
          Sayfa Bulunamadı / الصفحة غير موجودة
        </h1>
        <p className="mt-3 max-w-md text-sm text-[#5C544D]">
          Aradığınız sayfa bulunamadı. Ana sayfaya dönerek alışverişe devam
          edebilirsiniz.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="rounded-md bg-[#1A1A1A] px-6 py-3 text-xs font-semibold text-white"
          >
            Ana Sayfa (TR)
          </Link>
          <Link
            href="/ar"
            className="rounded-md border border-[#E5DDD2] bg-white px-6 py-3 text-xs font-semibold text-[#1A1A1A]"
          >
            الرئيسية (AR)
          </Link>
        </div>
      </body>
    </html>
  );
}
