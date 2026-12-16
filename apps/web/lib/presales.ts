import { randomUUID } from "node:crypto";
import { readJson, refCodeFromRequest, srcFromRequest, updateJson } from "./store";
import { esc, notify } from "./telegram";
import { SITE } from "./seo";
import { getCheckoutSession, stripeCall, stripeEnabled, type CheckoutSession } from "./stripe";
import { PRESALE_PACKAGES, presaleSummary, type PresalePackageId } from "./presale-packages";

/**
 * Move-in presales: someone pays for a done-for-you search before a place exists for them.
 * Flow: the /move-in form asks the qualifying questions (situation, what they need, what they already tried,
 * what worries them), then they pick a package and pay by card, or ask for free options (a "lead").
 *   lead (no payment) | pending_payment → paid → matched → moved_in, or refunded / cancelled.
 * Paid is only ever set from Stripe (webhook or the return page). Stored in presales.json in the data dir.
 */
export type PresaleStatus = "lead" | "pending_payment" | "paid" | "matched" | "moved_in" | "refunded" | "cancelled";

export interface Presale {
  id: string;
  packageId: PresalePackageId | "free";
  status: PresaleStatus;
  name: string;
  phone: string;
  email: string | null;
  /** Segmentation answers. */
  situation: string;
  need: string;
  area: string;
  budget: number | null;
  moveIn: string;
  tried: string[];
  worry: string;
  note: string;
  priceAed: number;
  checkoutId?: string | null;
  checkoutUrl?: string | null;
  paidAt?: string | null;
  paidAed?: number | null;
  adminNote?: string;
  page: string;
  src: string | null;
  refCode: string | null;
  userId: string | null;
  createdAt: string;
  updatedAt: string;
}

const FILE = "presales.json";
export const readPresales = () => readJson<Presale[]>(FILE, []);

export type PresaleInput = Pick<Presale, "packageId" | "name" | "phone" | "email" | "situation" | "need" | "area" | "budget" | "moveIn" | "tried" | "worry" | "note" | "page" | "userId">;

const summary = (p: Presale) => presaleSummary(p);

export async function createPresale(i: PresaleInput): Promise<Presale> {
  const now = new Date().toISOString();
  const [src, refCode] = await Promise.all([srcFromRequest().catch(() => null), refCodeFromRequest().catch(() => null)]);
  const pkg = i.packageId === "free" ? null : PRESALE_PACKAGES.find((p) => p.id === i.packageId) ?? null;
  const p: Presale = {
    ...i,
    id: `M${randomUUID().replace(/-/g, "").slice(0, 7).toUpperCase()}`,
    status: pkg ? "pending_payment" : "lead",
    priceAed: pkg?.priceAed ?? 0,
    src,
    refCode,
    createdAt: now,
    updatedAt: now,
  };
  await updateJson<Presale[]>(FILE, [], (all) => [p, ...all].slice(0, 20000));
  const digits = p.phone.replace(/\D/g, "");
  notify(
    [
      `${pkg ? "🧾" : "📝"} <b>MOVE-IN ${pkg ? `PRESALE · ${esc(pkg.name)} AED ${pkg.priceAed}` : "LEAD (free options)"}</b> · ${p.id}${p.src ? ` · from ${esc(p.src)}` : ""}`,
      `${esc(p.name)} · +${esc(digits)}${p.email ? ` · ${esc(p.email)}` : ""}`,
      esc(summary(p)),
      `Now: ${esc(p.situation)} · Tried: ${esc(p.tried.join(", ") || "nothing yet")} · Worry: ${esc(p.worry || "-")}`,
      p.note ? `Note: ${esc(p.note)}` : "",
      pkg ? "Card checkout opened. You'll get 💰 when it's paid." : "Send 3 options on WhatsApp today, then offer Move-in Match.",
    ].filter(Boolean).join("\n"),
    { urgent: true, buttons: [[...(digits.length >= 9 ? [{ text: "WhatsApp them", url: `https://wa.me/${digits}` }] : []), { text: "Open presales", url: `${SITE}/admin/presales` }]] },
  );
  void import("./events").then((ev) => ev.appendEvent({ t: Date.now(), ev: "lead", slot: "presale", label: pkg ? `presale · ${pkg.id}` : "presale · free", page: p.page || "/move-in" })).catch(() => {});
  return p;
}

export async function updatePresale(id: string, patch: Partial<Pick<Presale, "status" | "adminNote" | "checkoutId" | "checkoutUrl">>) {
  let found: Presale | undefined;
  await updateJson<Presale[]>(FILE, [], (all) => all.map((p) => (p.id === id ? (found = { ...p, ...patch, updatedAt: new Date().toISOString() }) : p)));
  return found;
}

/** Stripe Checkout for the package price (good for 23 hours). */
export async function createPresaleCheckout(id: string, origin = SITE): Promise<Presale> {
  if (!stripeEnabled()) throw new Error("stripe_off");
  const p = (await readPresales()).find((x) => x.id === id);
  if (!p) throw new Error("not_found");
  const pkg = PRESALE_PACKAGES.find((x) => x.id === p.packageId);
  if (!pkg) throw new Error("no_package");
  const s = await stripeCall<CheckoutSession>("POST", "checkout/sessions", {
    mode: "payment",
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "aed",
          unit_amount: pkg.priceAed * 100,
          product_data: { name: `Stayshay · ${pkg.name}`, description: `${summary(p) || "Move-in search"} · ref ${p.id}. ${pkg.guarantee}`.slice(0, 500) },
        },
      },
    ],
    ...(p.email ? { customer_email: p.email } : {}),
    client_reference_id: p.id,
    metadata: { product: "stayshay_presale", presaleId: p.id, packageId: pkg.id },
    payment_intent_data: { statement_descriptor_suffix: "STAYSHAY", description: `Stayshay ${pkg.name} ${p.id}`, metadata: { presaleId: p.id, packageId: pkg.id } },
    allow_promotion_codes: true,
    success_url: `${origin}/move-in/paid?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/move-in?pay=cancelled&ref=${p.id}#start`,
    expires_at: Math.floor(Date.now() / 1000) + 23 * 3600,
  });
  return (await updatePresale(id, { checkoutId: s.id, checkoutUrl: s.url }))!;
}

/** Marks the presale paid from a Stripe session (webhook or return page). Idempotent. */
export async function confirmPresalePaid(s: CheckoutSession): Promise<Presale | null> {
  if (s.payment_status !== "paid" || s.metadata?.product !== "stayshay_presale") return null;
  const id = s.metadata.presaleId;
  let changed: Presale | null = null;
  let found: Presale | null = null;
  await updateJson<Presale[]>(FILE, [], (all) =>
    all.map((p) => {
      if (p.id !== id) return p;
      found = p;
      if (p.paidAt) return p;
      changed = { ...p, status: "paid", paidAt: new Date().toISOString(), paidAed: Math.round((s.amount_total ?? 0) / 100), checkoutId: s.id, updatedAt: new Date().toISOString() };
      return changed;
    }),
  );
  if (changed) {
    const p = changed as Presale;
    const pkg = PRESALE_PACKAGES.find((x) => x.id === p.packageId);
    notify([`💰 <b>PAID presale · AED ${p.paidAed}</b> · ${esc(pkg?.name ?? p.packageId)} · ${p.id}`, `${esc(p.name)} · +${esc(p.phone)}`, esc(summary(p)), `Promise: ${esc(pkg?.promise ?? "")}. WhatsApp them within the hour.`].join("\n"), {
      urgent: true,
      buttons: [[{ text: "WhatsApp customer", url: `https://wa.me/${p.phone.replace(/\D/g, "")}` }, { text: "Open presales", url: `${SITE}/admin/presales` }]],
    });
  }
  return changed ?? found;
}

export async function confirmPresaleFromSessionId(sessionId: string) {
  if (!/^cs_[A-Za-z0-9_]+$/.test(sessionId)) return null;
  return confirmPresalePaid(await getCheckoutSession(sessionId));
}

export { PRESALE_PACKAGES, presaleSummary };
