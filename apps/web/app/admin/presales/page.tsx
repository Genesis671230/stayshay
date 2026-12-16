import type { Metadata } from "next";
import { AdminLogin } from "@/components/admin";
import { adminAllowed } from "@/lib/admin-guard";
import { readPresales, presaleSummary, PRESALE_PACKAGES } from "@/lib/presales";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin · Move-in presales", robots: { index: false, follow: false, nocache: true } };

const tone: Record<string, string> = { paid: "bg-[#dff6ea] text-brand", pending_payment: "bg-[#fff4e5] text-[#a15c00]", lead: "bg-surface text-ink-2" };

/** Move-in presales and free-option leads from /move-in, newest first, with the qualifying answers. */
export default async function Page() {
  if (!(await adminAllowed())) return <AdminLogin />;
  const all = await readPresales();
  const paid = all.filter((p) => p.paidAt);
  const cash = paid.reduce((s, p) => s + (p.paidAed ?? 0), 0);
  return (
    <main className="mx-auto max-w-[1180px] px-4 py-8">
      <h1 className="text-[26px] font-bold">Move-in presales</h1>
      <p className="mt-1 text-[14px] text-muted">
        {all.length} requests · {paid.length} paid · AED {cash.toLocaleString("en-US")} collected · {all.filter((p) => p.status === "pending_payment").length} started checkout but didn&apos;t pay (follow up on WhatsApp)
      </p>
      <div className="mt-5 space-y-3">
        {all.map((p) => {
          const pkg = PRESALE_PACKAGES.find((x) => x.id === p.packageId);
          const digits = p.phone.replace(/\D/g, "");
          return (
            <div key={p.id} className="rounded-[16px] border border-line bg-white p-4 text-[14px]">
              <div className="flex flex-wrap items-center gap-2">
                <b>{p.id}</b>
                <span className={`rounded-full px-2.5 py-0.5 text-[12px] font-bold ${tone[p.status] ?? "bg-surface"}`}>{p.status.replace("_", " ")}</span>
                <span className="font-semibold">{pkg ? `${pkg.name} · AED ${pkg.priceAed}` : "Free options"}</span>
                <span className="text-muted">{new Date(p.createdAt).toLocaleString("en-GB", { timeZone: "Asia/Dubai" })}</span>
                {p.src && <span className="text-muted">from {p.src}</span>}
              </div>
              <p className="mt-1.5">
                <b>{p.name}</b> · +{digits}
                {p.email ? ` · ${p.email}` : ""} · <a className="text-brand underline" href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
              </p>
              <p className="mt-1 text-ink-2">{presaleSummary(p)}</p>
              <p className="mt-1 text-muted">Now: {p.situation || "-"} · Tried: {p.tried.join(", ") || "-"} · Worry: {p.worry || "-"}{p.note ? ` · Note: ${p.note}` : ""}</p>
            </div>
          );
        })}
        {!all.length && <p className="text-muted">No requests yet. Share stayshay.com/move-in.</p>}
      </div>
    </main>
  );
}
