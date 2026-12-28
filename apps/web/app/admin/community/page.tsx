import type { Metadata } from "next";
import { AdminLogin } from "@/components/admin";
import { AdminCommunity } from "@/components/admin-community";
import { adminAllowed } from "@/lib/admin-guard";
import { readBoard } from "@/lib/board";
import { readPasses, readPosts } from "@/lib/community";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin · Community", robots: { index: false, follow: false } };

export default async function Page() {
  if (!(await adminAllowed())) return <AdminLogin />;
  const [posts, passes, board] = await Promise.all([readPosts(), readPasses(), readBoard()]);
  return (
    <AdminCommunity
      posts={[
        ...board.map((p) => ({ id: p.id, area: p.areaSlug, kind: p.status === "pending" ? "renters' board, waiting for you" : "renters' board", name: p.name, text: p.text, createdAt: p.createdAt, hidden: p.status !== "live" })),
        ...posts.map(({ userId: _u, ...p }) => p),
      ].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 300)}
      passes={passes.map((p) => ({ id: p.id, name: p.name, email: p.email, area: p.area, status: p.status, amountAed: p.amountAed, periodEnd: p.periodEnd, createdAt: p.createdAt }))}
    />
  );
}
