"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingCart,
  Users,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";

export function AdminShell({
  adminEmail,
  children,
}: {
  adminEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  const navItems = [
    { href: "/admin", label: "الملخص", icon: LayoutDashboard, exact: true },
    { href: "/admin/products", label: "المنتجات", icon: Package },
    { href: "/admin/categories", label: "الأقسام", icon: FolderTree },
    { href: "/admin/orders", label: "الطلبات", icon: ShoppingCart },
    { href: "/admin/customers", label: "العملاء", icon: Users },
  ];

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <div dir="rtl" className="flex min-h-screen overflow-x-hidden bg-[#F6F2EC]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-e border-[#E5DDD2] bg-white lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-[#E5DDD2] px-5">
          <Image
            src="/images/brand/logo.webp"
            alt="باريس كوزمتيك"
            width={126}
            height={28}
            className="h-6 w-auto object-contain"
          />
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#1A1A1A] text-white"
                    : "text-[#5C544D] hover:bg-[#F3ECE2] hover:text-[#1A1A1A]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0 stroke-[1.7]" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-[#E5DDD2] p-3">
          <Link
            href="/ar"
            target="_blank"
            className="flex items-center gap-2.5 rounded-lg px-3.5 py-2 text-xs font-medium text-[#5C544D] hover:bg-[#F3ECE2]"
          >
            <ExternalLink className="h-4 w-4" />
            <span>عرض المتجر</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-lg px-3.5 py-2 text-xs font-medium text-red-700 hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" />
            <span>تسجيل الخروج</span>
          </button>
          <p dir="ltr" className="truncate px-3.5 pt-1 text-end text-[10px] text-[#847B72]">
            {adminEmail}
          </p>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Header */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E5DDD2] bg-white px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg hover:bg-[#F3ECE2]"
            aria-label="القائمة"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="text-xs font-semibold">لوحة إدارة باريس كوزمتيك</span>
          <Link
            href="/ar"
            target="_blank"
            className="rounded-full border border-[#E5DDD2] px-2.5 py-1 text-[11px] font-medium"
          >
            المتجر
          </Link>
        </header>

        <main className="mx-auto w-full max-w-[1280px] flex-1 p-3.5 pb-24 sm:p-6 sm:pb-24 lg:p-8 lg:pb-8">
          {children}
        </main>

        {/* Mobile Bottom Navigation Bar */}
        <nav
          aria-label="تنقل لوحة الإدارة"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E5DDD2] bg-white/95 backdrop-blur-md lg:hidden"
        >
          <div className="grid grid-cols-5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[10.5px] font-semibold transition-colors ${
                    active ? "text-[#1A1A1A]" : "text-[#847B72]"
                  }`}
                >
                  <span
                    className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
                      active ? "bg-[#1A1A1A] text-white" : ""
                    }`}
                  >
                    <Icon className="h-4 w-4 stroke-[1.8]" />
                  </span>
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed inset-y-0 start-0 z-10 flex h-dvh w-72 flex-col bg-white p-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5DDD2] pb-3">
              <Image
                src="/images/brand/logo.webp"
                alt="باريس كوزمتيك"
                width={120}
                height={26}
                className="h-6 w-auto"
              />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#F3ECE2]"
                aria-label="إغلاق"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="mt-4 flex-1 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium ${
                      active ? "bg-[#1A1A1A] text-white" : "text-[#5C544D]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium text-red-700 hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" />
              <span>تسجيل الخروج</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
