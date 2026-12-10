import { NextResponse } from "next/server";
import { AREA_BY_SLUG, normalizePhone } from "@stayshay/core";
import { addLead } from "@/lib/store";
import { currentUser } from "@/lib/auth";
import { PROPERTIES, SERVICES, type Property, type Service } from "@/lib/landlord";

/** Owner proposal request from /landlords. Lands in the admin inbox as an owner lead (with a Telegram alert). */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  if (b.website) return NextResponse.json({ ok: true }); // honeypot
  const errors: Record<string, string> = {};
  const property = String(b.property ?? "") as Property;
  const service = String(b.service ?? "") as Service;
  const rent = Number(b.rent);
  const units = Math.floor(Number(b.units ?? 1));
  const name = String(b.name ?? "").trim().slice(0, 80);
  const phone = normalizePhone(String(b.phone ?? ""));
  if (!(property in PROPERTIES)) errors.property = "Pick what you own";
  if (!(service in SERVICES)) errors.service = "Pick what you need";
  if (!AREA_BY_SLUG.has(String(b.areaSlug ?? ""))) errors.areaSlug = "Pick the area";
  if (!Number.isFinite(rent) || rent < 300 || rent > 500000) errors.rent = "Monthly rent you're asking";
  if (!Number.isFinite(units) || units < 1 || units > 500) errors.units = "How many units?";
  if (name.length < 2) errors.name = "Your name";
  if (!phone) errors.phone = "Enter a valid WhatsApp number";
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 422 });

  const u = await currentUser();
  await addLead(
    "owner",
    {
      name,
      phone: phone!,
      type: property === "rooms" ? "room" : "studio",
      property: PROPERTIES[property],
      service: SERVICES[service],
      areaSlug: String(b.areaSlug),
      rent,
      spaces: units,
      household: "any",
      furnished: !!b.furnished,
      vacantFrom: String(b.vacantFrom ?? "").slice(0, 10),
      note: String(b.note ?? "").trim().slice(0, 400),
      via: "landlords",
    },
    { source: "web", ...(u ? { userId: u.id, email: u.email } : {}) },
  );
  return NextResponse.json({ ok: true });
}
