import type { Metadata } from "next";
import Link from "next/link";
import { AdminLogin } from "@/components/admin";
import { adminAllowed } from "@/lib/admin-guard";
import { readEvents, tapReport } from "@/lib/events";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin · Click map", robots: { index: false, follow: false } };

const NAME: Record<string, string> = {
  hero: "Hero (headline, search, background)",
  hero_ai_search: "Hero · Ask Shay AI panel",
  hero_paths: "Hero · Homes / Rides / Care / Patricia bar",
  three_ways: "Home · Rent / Ride / Care bento",
  listing_life: "Listing · Commute & care block",
};

/** Ten-by-ten grid of where inside a section people tap; darker means more taps. */
function Heat({ grid }: { grid: number[] }) {
  const max = Math.max(1, ...grid);
  return (
    <div className="grid aspect-[16/7] w-full grid-cols-10 overflow-hidden rounded-lg ring-1 ring-border">
      {grid.map((n, i) => (
        <div key={i} title={`${n} taps`} style={{ background: n ? `rgb(31 122 87 / ${0.12 + (0.88 * n) / max})` : "rgb(0 0 0 / 0.025)" }} />
      ))}
    </div>
  );
}

export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string; days?: string }> }) {
  if (!(await adminAllowed())) return <AdminLogin />;
  const sp = await searchParams;
  const days = Math.min(90, Math.max(1, Number(sp.days) || 7));
  const page = sp.page ?? "/";
  const all = await readEvents(days);
  const r = tapReport(all, page === "*" ? undefined : page);
  const pages = tapReport(all).pages;
  const q = (o: Record<string, string | number>) => `/admin/clicks?${new URLSearchParams({ page, days: String(days), ...Object.fromEntries(Object.entries(o).map(([k, v]) => [k, String(v)])) })}`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[22px] font-bold">Click map</h1>
        <p className="mt-1 text-[13.5px] text-muted-foreground">Every tap on the public site, by section and element. Taps on things that are not links count too: that is where people expect something to happen.</p>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-[13px]">
        {[1, 7, 30].map((d) => (
          <Link key={d} href={q({ days: d })} className={`rounded-full px-3 py-1 font-semibold ring-1 ring-border ${d === days ? "bg-foreground text-background" : ""}`}>
            {d === 1 ? "Today" : `${d} days`}
          </Link>
        ))}
        <span className="mx-2 text-muted-foreground">Page:</span>
        {[["/", "Homepage"], ["*", "All pages"], ...pages.filter(([p]) => p !== "/").slice(0, 8).map(([p]) => [p, p])].map(([p, l]) => (
          <Link key={p} href={q({ page: p })} className={`max-w-[220px] truncate rounded-full px-3 py-1 ring-1 ring-border ${p === page ? "bg-foreground text-background" : ""}`}>
            {l}
          </Link>
        ))}
      </div>
      <p className="text-[14px]">
        <b className="tabular-nums">{r.total.toLocaleString("en-US")}</b> taps
      </p>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {r.sections.slice(0, 12).map((s) => (
          <div key={s.section} className="rounded-xl border bg-card p-4">
            <div className="flex items-baseline justify-between gap-3">
              <p className="truncate text-[14px] font-bold">{NAME[s.section] ?? s.section.replace(/_/g, " ")}</p>
              <p className="shrink-0 text-[12.5px] tabular-nums text-muted-foreground">
                {s.taps} taps · {s.people} people
              </p>
            </div>
            <div className="mt-3">
              <Heat grid={s.grid} />
            </div>
            <ul className="mt-3 space-y-1 text-[12.5px]">
              {r.elements
                .filter((e) => e.section === s.section)
                .slice(0, 5)
                .map((e) => (
                  <li key={e.label} className="flex justify-between gap-3">
                    <span className="truncate text-muted-foreground">{e.label}</span>
                    <span className="shrink-0 font-semibold tabular-nums">{e.taps}</span>
                  </li>
                ))}
            </ul>
          </div>
        ))}
        {!r.sections.length && <p className="text-[14px] text-muted-foreground">No taps yet for this page and range. They start arriving as soon as the new tracker is live.</p>}
      </div>

      <div className="overflow-hidden rounded-xl border bg-card">
        <p className="px-5 pt-4 text-[14px] font-bold">Most tapped elements</p>
        <table className="mt-3 w-full text-[13px]">
          <thead className="bg-muted/50 text-left text-[11.5px] uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-5 py-2">Section</th>
              <th className="px-3 py-2">Element</th>
              <th className="px-3 py-2 text-right">Taps</th>
              <th className="px-5 py-2 text-right">People</th>
            </tr>
          </thead>
          <tbody>
            {r.elements.slice(0, 80).map((e) => (
              <tr key={`${e.section}|${e.label}`} className="border-t">
                <td className="px-5 py-2 font-medium">{NAME[e.section] ?? e.section.replace(/_/g, " ")}</td>
                <td className="max-w-[420px] truncate px-3 py-2 text-muted-foreground">{e.label}</td>
                <td className="px-3 py-2 text-right font-semibold tabular-nums">{e.taps}</td>
                <td className="px-5 py-2 text-right tabular-nums">{e.people}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
