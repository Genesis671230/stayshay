import type { LeadRecord } from "./store";
import { esc, notify } from "./telegram";
import { SITE } from "./seo";

const KIND: Record<string, string> = { inquiry: "Viewing request", tenant: "Find-me-a-room request", owner: "Owner wants to list", roommate: "Roommate profile", chat: "Shay chat lead", family: "FAMILY home request (apartment)", campaign: "🏆 CHALLENGE application (AED 500–5,000)", alert: "🔥 Deal-alert signup", reservation: "🗝️ Reservation started", buyer: "🏢 BUYER lead (own a studio)", sale: "🏠 SALE inquiry (forward to agent, commission)", ride: "🚗 RIDE / CAR booking (confirm a driver now)", service: "🧹 SERVICE order (care, cleaning, movers: confirm who goes + price)", supplier: "🚘 NEW CAR, DRIVER OR CARE LISTING (approve it in Admin → Cars, drivers & care)", job: "🧑‍💼 JOB application (careers)" };

/** Instant Telegram alert for every new lead, with one-tap WhatsApp back to them. Never muted. */
export function leadAlert(l: LeadRecord) {
  const d = l.data as Record<string, unknown>;
  const details = Object.entries(d)
    .map(([k, v]): [string, unknown] => [k, Array.isArray(v) && v.every((x) => typeof x === "string") ? v.join(", ") : v])
    .filter(([k, v]) => !["name", "phone", "website"].includes(k) && (typeof v === "string" || typeof v === "number" || typeof v === "boolean") && v !== "" && v !== false)
    .slice(0, 11)
    .map(([k, v]) => `${esc(k)}: ${esc(String(v).slice(0, 160))}`);
  const digits = l.phone.replace(/\D/g, "");
  notify(
    [`<b>${KIND[l.kind] ?? "New lead"}</b>${l.src ? ` · from ${esc(l.src)}` : ""}${l.refCode ? ` · via referral ${esc(l.refCode)}` : ""}`, `${esc(l.name)} · ${esc(l.phone || l.email || "")}`, ...(l.ad ? [`📣 From an ad: ${esc([l.ad.campaign || "no-name", l.ad.term].filter(Boolean).join(" · "))}`] : []), ...details].join("\n"),
    {
      urgent: true,
      buttons: [[...(digits.length >= 9 ? [{ text: "WhatsApp them", url: `https://wa.me/${digits}` }] : []), { text: "Open admin", url: `${SITE}/admin` }]],
    },
  );
}
