"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createClient();
      const { data, error: signInError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (signInError || !data.user) {
        setError("البريد الإلكتروني أو كلمة المرور غير صحيحة.");
        return;
      }

      const { data: adminRow } = await supabase
        .from("admins")
        .select("user_id")
        .eq("user_id", data.user.id)
        .maybeSingle();

      if (!adminRow) {
        await supabase.auth.signOut();
        setError("هذا الحساب لا يملك صلاحية الدخول إلى لوحة الإدارة.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError("حدث خطأ أثناء تسجيل الدخول. يرجى المحاولة مرة أخرى.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div dir="rtl" className="flex min-h-screen items-center justify-center bg-[#FAF6F0] px-4">
      <div className="w-full max-w-md rounded-2xl border border-[#E5DDD2] bg-white p-8 shadow-sm">
        <div className="flex justify-center">
          <Image
            src="/images/brand/logo.webp"
            alt="باريس كوزمتيك"
            width={160}
            height={36}
            className="h-8 w-auto"
          />
        </div>

        <h1 className="mt-6 text-center text-xl font-semibold text-[#1A1A1A]">
          تسجيل الدخول إلى لوحة الإدارة
        </h1>
        <p className="mt-1 text-center text-xs text-[#5C544D]">
          إدارة منتجات وطلبات متجر باريس كوزمتيك
        </p>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="email"
              className="mb-1 block text-xs font-medium text-[#1A1A1A]"
            >
              البريد الإلكتروني
            </label>
            <input
              id="email"
              type="email"
              required
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full rounded-lg border border-[#E5DDD2] bg-[#FAF6F0]/60 px-3.5 py-2.5 text-sm focus:border-[#1A1A1A] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1 block text-xs font-medium text-[#1A1A1A]"
            >
              كلمة المرور
            </label>
            <input
              id="password"
              type="password"
              required
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-[#E5DDD2] bg-[#FAF6F0]/60 px-3.5 py-2.5 text-sm focus:border-[#1A1A1A] focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#1A1A1A] py-3 text-xs font-semibold text-white transition-colors hover:bg-[#332E2A] disabled:opacity-50"
          >
            {loading ? "جاري تسجيل الدخول..." : "تسجيل الدخول"}
          </button>
        </form>
      </div>
    </div>
  );
}
