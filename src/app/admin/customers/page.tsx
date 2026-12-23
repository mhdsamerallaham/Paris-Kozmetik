import { requireAdmin } from "@/lib/admin-auth";
import { createClient } from "@/utils/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { admin } = await requireAdmin();
  const { q } = await searchParams;
  const supabase = await createClient();

  const { data } = await supabase
    .from("customers")
    .select(
      "id, full_name, phone, city, address, created_at, orders(id, total_try, status)"
    )
    .order("created_at", { ascending: false })
    .limit(200);

  const query = (q ?? "").trim().toLowerCase();
  const customers = (data ?? []).filter((c) => {
    if (!query) return true;
    return (
      c.full_name.toLowerCase().includes(query) ||
      c.phone.toLowerCase().includes(query) ||
      (c.city ?? "").toLowerCase().includes(query)
    );
  });

  return (
    <AdminShell adminEmail={admin.email}>
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h1 className="text-xl font-semibold sm:text-2xl">
            العملاء ({customers.length})
          </h1>
          <form method="get" className="flex w-full gap-2 sm:w-auto">
            <input
              type="search"
              name="q"
              defaultValue={q ?? ""}
              placeholder="ابحث بالاسم، الهاتف أو المدينة..."
              className="w-full flex-1 rounded-lg border border-[#E5DDD2] bg-white px-3 py-2.5 text-sm sm:w-64 sm:py-2 sm:text-xs"
            />
            <button
              type="submit"
              className="shrink-0 rounded-lg bg-[#1A1A1A] px-4 py-2 text-xs font-semibold text-white"
            >
              بحث
            </button>
          </form>
        </div>

        {/* Mobile Cards View */}
        <div className="space-y-2.5 md:hidden">
          {customers.length === 0 ? (
            <div className="rounded-xl border border-[#E5DDD2] bg-white p-8 text-center text-xs text-[#847B72]">
              لا يوجد عملاء مسجلون حتى الآن.
            </div>
          ) : (
            customers.map((c) => {
              const orders = Array.isArray(c.orders) ? c.orders : [];
              const totalSpent = orders
                .filter((o) => o.status !== "cancelled")
                .reduce((sum, o) => sum + Number(o.total_try), 0);
              return (
                <div
                  key={c.id}
                  className="rounded-xl border border-[#E5DDD2] bg-white p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#1A1A1A]">
                        {c.full_name}
                      </p>
                      <p dir="ltr" className="mt-0.5 text-start text-xs text-[#5C544D]">
                        {c.phone}
                      </p>
                    </div>
                    <div className="text-end">
                      <p dir="ltr" className="text-sm font-bold text-[#1A1A1A]">
                        {totalSpent.toLocaleString("tr-TR")} TL
                      </p>
                      <p className="text-[11px] text-[#847B72]">
                        {orders.length} طلبات
                      </p>
                    </div>
                  </div>
                  {(c.city || c.address) && (
                    <p className="mt-2 border-t border-[#E5DDD2]/60 pt-2 text-xs text-[#5C544D]">
                      {c.city} {c.address ? `— ${c.address}` : ""}
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto rounded-xl border border-[#E5DDD2] bg-white md:block">
          <table className="w-full text-start text-xs">
            <thead>
              <tr className="border-b border-[#E5DDD2] bg-[#FAF6F0] text-[#5C544D]">
                <th className="p-3 text-start">الاسم الكامل</th>
                <th className="p-3 text-start">رقم الهاتف</th>
                <th className="p-3 text-start">المدينة / العنوان</th>
                <th className="p-3 text-center">عدد الطلبات</th>
                <th className="p-3 text-end">إجمالي المشتريات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5DDD2]/70">
              {customers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-[#847B72]">
                    لا يوجد عملاء مسجلون حتى الآن.
                  </td>
                </tr>
              ) : (
                customers.map((c) => {
                  const orders = Array.isArray(c.orders) ? c.orders : [];
                  const totalSpent = orders
                    .filter((o) => o.status !== "cancelled")
                    .reduce((sum, o) => sum + Number(o.total_try), 0);

                  return (
                    <tr key={c.id}>
                      <td className="p-3 font-semibold">{c.full_name}</td>
                      <td dir="ltr" className="p-3 text-start">
                        {c.phone}
                      </td>
                      <td className="p-3 text-[#5C544D]">
                        {c.city} {c.address ? `— ${c.address}` : ""}
                      </td>
                      <td dir="ltr" className="p-3 text-center font-semibold">
                        {orders.length}
                      </td>
                      <td dir="ltr" className="p-3 text-end font-semibold">
                        {totalSpent.toLocaleString("tr-TR")} TL
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
