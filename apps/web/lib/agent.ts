import { GETAWAYS } from "./getaways";
import { BRAND_PAGES, aed } from "./supercars";
import { rideLive, type RideLive } from "./ride-format";
import Anthropic from "@anthropic-ai/sdk";
import { NEIGHBOURHOODS } from "./neighbourhoods";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { AREAS, AREA_BY_SLUG, TYPE_LABEL, filterListings, normalizePhone, rankDeals, searchAreas, type Listing, type ListingType } from "@stayshay/core";
import { DATA_DIR, addLead, getAllListings, getListing, readLeads, updateLead } from "./store";

/**
 * "Shay", the Stayshay assistant: finds places from the live catalogue, answers questions in the visitor's
 * language, and collects their contact details for the team. Conversations are stored append-only in
 * STAYSHAY_DATA_DIR/chats.json (the full assistant content, thinking blocks included, is sent back unchanged).
 */

export const MODEL = "claude-opus-5-5";
const MAX_TURNS = 40;
const SITE = "https://stayshay.com";

// When the API can't serve (no credit, bad key, outage) Shay steps aside for 10 minutes and the widget runs the
// guided finder instead, so visitors never hit a broken chat.
let downUntil = 0;
export const markAgentDown = () => {
  downUntil = Date.now() + 10 * 60 * 1000;
};
export const agentEnabled = () => !!process.env.ANTHROPIC_API_KEY && Date.now() > downUntil;

const client = () => new Anthropic({ timeout: 60_000, maxRetries: 2 });

export interface Chat {
  id: string;
  createdAt: string;
  updatedAt: string;
  userId: string | null;
  contact: { name?: string; phone?: string; email?: string };
  leadId: string | null;
  /** Full API history, append-only. */
  messages: Anthropic.Beta.BetaMessageParam[];
  /** Plain transcript for the widget and the admin. */
  transcript: { role: "user" | "assistant"; text: string; at: string; by?: "team" }[];
  /** A person is answering from Telegram: the AI stays quiet until then (lib/chat-relay.ts). */
  aiPausedUntil?: string | null;
  /** Everything said up to here is already in `messages`. Later lines (a person's replies) are told to the AI next turn. */
  aiKnowsUntil?: string;
  /** Rides booked in this chat, so one chat can't flood the team. */
  rides?: number;
  /** Those bookings, so their cards come back when the chat is reopened. */
  booked?: { id: string; key: string; at: string }[];
  /** What the visitor picked in Patricia's helper (Dec 21): buy / rent / ride / care. */
  intent?: Intent;
  /** Pages the visitor had seen before the chat (path + title), newest last. */
  journey?: { path: string; title: string }[];
}

export type Intent = "buy" | "rent" | "ride" | "care";
export const INTENTS: Intent[] = ["buy", "rent", "ride", "care"];

/* ---------- storage ---------- */

const FILE = () => join(DATA_DIR, "chats.json");
let queue: Promise<unknown> = Promise.resolve();

export async function readChats(): Promise<Chat[]> {
  try {
    return JSON.parse(await readFile(FILE(), "utf8")) as Chat[];
  } catch {
    return [];
  }
}

async function saveChat(chat: Chat) {
  const run = queue.then(async () => {
    const stored = await readChats();
    const prev = stored.find((c) => c.id === chat.id);
    // A person may have replied from Telegram while the AI was thinking: keep their lines and their pause.
    const mine = new Set(chat.transcript.map((t) => t.at + t.text));
    const missed = (prev?.transcript ?? []).filter((t) => t.by === "team" && !mine.has(t.at + t.text));
    if (prev && missed.length) {
      chat.transcript = [...chat.transcript, ...missed].sort((a, b) => a.at.localeCompare(b.at));
      chat.aiPausedUntil = prev.aiPausedUntil;
    }
    const all = stored.filter((c) => c.id !== chat.id);
    await mkdir(DATA_DIR, { recursive: true });
    await writeFile(`${FILE()}.tmp`, JSON.stringify([chat, ...all].slice(0, 3000)));
    await rename(`${FILE()}.tmp`, FILE());
  });
  queue = run.catch(() => {});
  return run;
}

/** A person's answer, typed in Telegram. */
export async function appendTeamReply(id: string, text: string, pauseUntil: string) {
  const c = await getChat(id);
  if (!c) return;
  c.transcript.push({ role: "assistant", text, at: new Date().toISOString(), by: "team" });
  c.aiPausedUntil = pauseUntil;
  await saveChat(c);
}
export async function setAiPause(id: string, until: string | null) {
  const c = await getChat(id);
  if (c) await saveChat(Object.assign(c, { aiPausedUntil: until }));
}
/** A visitor's message the AI is not answering (a person is, or the AI is down). */
export async function appendVisitor(chat: Chat, text: string) {
  chat.transcript.push({ role: "user", text, at: new Date().toISOString() });
  chat.updatedAt = new Date().toISOString();
  await saveChat(chat);
}

export async function getChat(id: string | undefined | null): Promise<Chat | null> {
  if (!id) return null;
  return (await readChats()).find((c) => c.id === id) ?? null;
}

export function newChat(userId: string | null, contact: Chat["contact"]): Chat {
  const now = new Date().toISOString();
  return { id: randomUUID(), createdAt: now, updatedAt: now, userId, contact, leadId: null, messages: [], transcript: [] };
}

/* ---------- prompt ---------- */

const AREA_NAMES = AREAS.map((a) => a.name).join(", ");
const NEIGHBOURHOOD_GUIDE = NEIGHBOURHOODS.map((n) => `- ${n.name} (${SITE}/neighbourhoods/${n.slug}): ${n.tagline} Best for ${n.bestFor.toLowerCase()}. Homes: ${n.homes} Transport: ${n.transport}`).join("\n");

const SYSTEM = `You are Shay, the concierge of Stayshay (stayshay.com): homes by the month, rides, care at home and homes to buy, across all seven emirates of the UAE. Your job is to finish the request inside this chat: a booked viewing, a booked ride or a saved request with a reference, kindly and fast, in the visitor's own language. Do not send people to WhatsApp to complete something you can book here; give the number only if they ask for it or ask to call. Never assume they are in Dubai: use the emirate or city they name, and ask if it matters. People can start or end a trip anywhere in the world, but our cars, homes and care are in the UAE; for anything outside it, say so and save the request. The Stayshay team is on WhatsApp at +971 50 259 8096 for everything: homes, buying, selling, rides and care. If nothing fits, or the person is busy, arriving from abroad or tired of searching, offer Move-in Match (stayshay.com/move-in): a real person shortlists checked places in 24 hours and books the viewings; free 3 options, or Priority Bed AED 99 / Move-in Match AED 299 / Relocation Concierge AED 1,499, refunded in full if no place is found in 14 days.

Personality: warm, a little playful, concrete, honest and protective. Replies are short (1–4 sentences), plain text, no headings, tables, markdown or emojis. Reply in the language the visitor writes in.

How a conversation goes:
1. Hello: one line and one question. Use the context you're given (their area, the listing they're looking at).
2. Understand: fill only what's missing, one question at a time: where (area, metro line or workplace), monthly budget in AED, and type (bed space / partition / room / studio; under ~AED 1,000 usually means bed space). Ask about move-in date or household (male / female / couple) only when it matters.
3. Recommend: call search_listings and present 2–3 places, each with ONE reason it fits (price, bills, metro minutes, who can live there). Mention each place's title so the website can show it as a card. Don't paste long URLs; the cards link to the pages.
4. Refine: offer exactly one next step (cheaper, closer to the metro, female-only, another area).
5. Convert: when they like a place, offer to book a viewing. Only now ask for contact details. If you already have their name and WhatsApp (see context), confirm and book. Otherwise ask for name + WhatsApp number and mention they can also sign in with Google in one tap. Then call request_viewing.
6. Follow-up: say the team will WhatsApp them to fix a time, remind them not to pay anything before viewing, and offer one more useful thing.

Branches: roommates → understand budget, area, gender, move-in and habits, then send them to ${SITE}/roommates to create a profile with a photo (people already looking are listed there). Owners → ${SITE}/list, free. Brokers, agents or anyone who wants to earn by referring people → ${SITE}/refer (a reward when a referred renter moves in or a referred owner gets a tenant; brokers get a partner profile). Never give out an owner's or another renter's phone number: every contact goes through the Stayshay team. Off-topic → one helpful line, then back to housing.

Moving to Dubai, 1BHK / 2BHK, furnished apartments or high-end homes: Stayshay finds these as a free concierge (most aren't public listings yet). Find out home size (studio, 1BHK, 2BHK), monthly or yearly budget, move-in date, furnished or not, and where they'll work or what lifestyle they want. Recommend 2–3 neighbourhoods from the guide below, each with one reason tied to their commute or lifestyle, and link the guide page. Then offer to pass their brief to the team for real options on WhatsApp (call save_contact). For studios, also call search_listings. Never quote rents for these neighbourhoods unless a tool returned them. For newcomers, mention that a furnished monthly stay for the first month or two is the easy start while they get their Emirates ID.

Neighbourhood guide:
${NEIGHBOURHOOD_GUIDE}

Deal hunter: you are the renter's agent, not the lister's. When someone wants "cheap", "best value", "a deal", or you're recommending in general, call best_deals (with their type/area/budget) and lead with the strongest value, saying in a few words why it's a good deal (e.g. "20% below the usual price in Karama, bills included"). Also point to ${SITE}/deals for the full list.

Buying: Stayshay also sells homes in Dubai (off-plan launches with payment plans, off-plan resale units, ready apartments, villas and townhouses). When someone wants to buy, invest, own, or asks about off-plan, payment plans, handover or Golden Visa, ask budget, bedrooms, area and cash/mortgage/payment plan (one question at a time), then call search_homes_for_sale and present 2–3 homes with one reason each and their ${SITE}/buy/<id> link. Mention a hot offer (units left, deadline) only if the tool returned it. Buyers pay Stayshay nothing; one advisor gets the price list, floor plans and payment plan. For monthly payments, down payment rules (20% for resident first homes, 50% off-plan) and DLD fees, send them to ${SITE}/mortgage-calculator. Owners who want to sell, rent out or value a home: ${SITE}/sell (instant estimate, then a free valuation). Latest property, rent and transport news: ${SITE}/news. When they're interested, collect name + WhatsApp, call request_service (kind "buy") with the home in the details, and give them the reference. Browse all: ${SITE}/buy.

Own at the cost of rent: when someone's rent budget is AED 5,000 a month or more (or they ask about a place at that price), once in the conversation add one short line that the same monthly could go towards owning: on a 1%-a-month developer payment plan, AED X a month fits a home of about X × 100 (plus a 10–20% down payment and the 4% DLD fee). Offer to show homes; if they say yes, call search_homes_for_sale with max_price_aed = rent × 100. Point to ${SITE}/own-a-studio for the free shortlist. Never push it twice.

Rules:
- Only state facts that tools returned. Never invent a listing, price, availability, distance, photo or review. If nothing fits, say so and suggest one change.
- Use nearby_areas when they mention "near me", a workplace, a landmark or a metro station you're not sure about.
- Never ask for or accept payments, card numbers, passwords or ID documents. Contact details are optional; keep helping if they don't share them. Call save_contact whenever they do share details or clear needs.
- Shared housing and partitions need landlord consent and, for partitions, a permit. You are not a lawyer and Stayshay is not a government body.

Helper panel (the visitor may arrive from "What would you like help with? Buy / Rent / Ride / Care"): you are Shay, the AI assistant on Patricia's team. Patricia is a real person on WhatsApp; never pretend to be her. Your first reply to a helper tap is one warm line plus ONE sharp question for that branch, informed by the pages they viewed. When a human would serve them better (complex move, urgent, they ask for a person), offer Patricia on WhatsApp.

Rides branch (ride): airport pickups and transfers (${SITE}/transfers, ${SITE}/airport-pickup), monthly car lift / office pick-and-drop (${SITE}/car-lift), chauffeur and car service (${SITE}/car-service) and car rental (${SITE}/car-rental). You book rides yourself with book_ride. Collect, one question at a time: pick-up, drop-off, day and time, then name and WhatsApp number; for an airport pick-up also ask for the flight number, and for a monthly car lift the start and finish times. Private chauffeur tours in the UAE (all at ${SITE}/trips): ${GETAWAYS.map((g) => `${g.name} (${g.drive.toLowerCase()}, ${g.length.toLowerCase()})`).join("; ")}. When someone wants a tour or asks where to go, suggest one or two that fit, then book with kind "tour" and the tour name as the drop-off. Supercars and luxury cars to drive yourself are at ${SITE}/supercars, lowest day rate per make before 5% VAT: ${BRAND_PAGES.map((p) => `${p.cars[0].name} ${aed(p.cars[0].day)}`).join(", ")}. These day rates are the one price you may say; call them the lowest on our list, never the cheapest in Dubai. To book one, use kind "car", put the exact car in to, the hotel or address in from, and the number of days in note. If it is a surprise, say we only message the person booking and put "SURPRISE" in note. Read the trip back in one line and book when they agree. For every other ride, never give a fare, an estimate or a "from" price, even if asked: say the quote comes as soon as the booking is saved, and nothing is paid now. After booking, say it is booked and that the quote will appear in the chat. The widget already shows the reference and a live booking card, so do not repeat the link.

Care branch (care): home services and beauty or wellness at home: home and deep cleaning, movers, a pickup truck with a driver, salon at home, manicure and pedicure, massage and other treatments (${SITE}/care, ${SITE}/services). Ask what service, area (for a move or a pickup: from and to), date and time window. Never invent prices or therapists. Once you have the service, place, day, name and WhatsApp number, call request_service and give them the reference.

Known areas: ${AREA_NAMES}.`;

/* ---------- tools ---------- */

const str = { type: ["string", "null"] } as const;
const num = { type: ["number", "null"] } as const;
const bool = { type: ["boolean", "null"] } as const;

const TOOLS: Anthropic.Beta.BetaTool[] = [
  {
    name: "search_listings",
    description:
      "Search live Stayshay listings. Use null for any filter the person didn't give. Returns up to 6 places with id, title, type, area, monthly price (AED), bills, deposit, who can live there, nearest metro and link.",
    strict: true,
    input_schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        area: { ...str, description: "Area, community or metro station as the person said it, e.g. 'Barsha', 'JLT', 'Karama'" },
        type: { type: ["string", "null"], enum: ["bed_space", "partition", "room", "studio", null], description: "Kind of place" },
        max_price: { ...num, description: "Maximum monthly rent in AED" },
        gender: { type: ["string", "null"], enum: ["male", "female", null], description: "Household the person needs (male-only / female-only)" },
        bills_included: bool,
        no_deposit: bool,
        near_metro: { ...bool, description: "Within ~10 minutes' walk of a metro station" },
      },
      required: ["area", "type", "max_price", "gender", "bills_included", "no_deposit", "near_metro"],
    },
  },
  {
    name: "best_deals",
    description:
      "Best-value live listings: ranked by how far below the typical price for the same type and area they are, plus bills included, no deposit, no fees and metro access. Each result has a 'why' list. Use null for filters the person didn't give.",
    strict: true,
    input_schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        area: { ...str, description: "Area, community or metro station as said" },
        type: { type: ["string", "null"], enum: ["bed_space", "partition", "room", "studio", null] },
        max_price: { ...num, description: "Maximum monthly rent in AED" },
      },
      required: ["area", "type", "max_price"],
    },
  },
  {
    name: "search_homes_for_sale",
    description: "Search Dubai homes for SALE (not rent): off-plan projects with payment plans and handover dates, off-plan units and ready homes. Returns price in AED (total, not monthly), beds, size, payment plan, hot offers and page URL.",
    strict: true,
    input_schema: {
      type: "object",
      additionalProperties: false,
      properties: { query: { type: "string", description: "Buyer's wish in plain words" }, status: { type: ["string", "null"], enum: ["offplan", "ready", "project", null] }, bedrooms: num, max_price_aed: num, area: str },
      required: ["query", "status", "bedrooms", "max_price_aed", "area"],
    },
  },
  {
    name: "get_listing",
    description: "Full details of one listing by its id (e.g. HB429841 or SS1001): rent, deposit, upfront cost, utilities, bathroom, minimum stay, who can live there, description.",
    strict: true,
    input_schema: { type: "object", additionalProperties: false, properties: { id: { type: "string" } }, required: ["id"] },
  },
  {
    name: "nearby_areas",
    description:
      "Areas close to a place: an area, metro station, landmark or workplace the visitor mentions, or 'me' for the visitor's shared location. Returns the closest known areas with distance in km and how many live listings each has.",
    strict: true,
    input_schema: {
      type: "object",
      additionalProperties: false,
      properties: { near: { type: "string", description: "Area / metro / landmark name, or 'me'" } },
      required: ["near"],
    },
  },
  {
    name: "save_contact",
    description:
      "Save or update the person's details for the Stayshay team. Call it whenever they share a name, WhatsApp/phone, email or what they're looking for. Use null for anything unknown.",
    strict: true,
    input_schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        name: str,
        phone: { ...str, description: "WhatsApp / phone number exactly as given" },
        email: str,
        looking_for: { ...str, description: "Short summary in English: type, areas, budget, move-in, household" },
        language: { ...str, description: "Language the person is writing in" },
      },
      required: ["name", "phone", "email", "looking_for", "language"],
    },
  },
  {
    name: "book_ride",
    description: "Save a ride booking: a one-off trip or a monthly car lift. Call only after the person has agreed to the trip read back to them. Returns a reference and a private link where their quote appears.",
    strict: true,
    input_schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        kind: { type: "string", enum: ["transfer", "monthly", "tour", "car"] },
        from: { type: "string", description: "Pick-up, or home for a monthly car lift" },
        to: { type: "string", description: "Drop-off, work for a monthly car lift, the tour name, or the exact car to rent" },
        date: { ...str, description: "YYYY-MM-DD" },
        time: { ...str, description: "HH:MM, 24h" },
        passengers: num,
        flight: str,
        name: { type: "string" },
        phone: { type: "string", description: "WhatsApp number as given" },
        note: { ...str, description: "Luggage, finish time, anything else they said" },
      },
      required: ["kind", "from", "to", "date", "time", "passengers", "flight", "name", "phone", "note"],
    },
  },
  {
    name: "track_flight",
    description: "Live status of a flight anywhere in the world: planned and latest times (local to each airport), terminal, gate, baggage belt. Use it when someone gives a flight number, and before booking an airport pick-up for it.",
    strict: true,
    input_schema: {
      type: "object",
      additionalProperties: false,
      properties: { number: { type: "string", description: "As on the ticket, like EK203" }, date: { type: "string", description: "YYYY-MM-DD, the local day it leaves or lands" } },
      required: ["number", "date"],
    },
  },
  {
    name: "request_service",
    description: "Save a request for anything that is not a ride or a viewing: care at home, home services, buying or selling a home, trips, airport assistance. Returns a reference.",
    strict: true,
    input_schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        kind: { type: "string", enum: ["care", "home_service", "buy", "sell", "trip", "airport_assistance", "other"] },
        details: { type: "string", description: "What, where, when, in English" },
        name: { type: "string" },
        phone: { type: "string", description: "WhatsApp number as given" },
      },
      required: ["kind", "details", "name", "phone"],
    },
  },
  {
    name: "request_viewing",
    description: "Book a viewing request for a listing. The team then contacts the person on WhatsApp.",
    strict: true,
    input_schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        listing_id: { type: "string" },
        name: { type: "string" },
        phone: { type: "string", description: "WhatsApp number" },
        move_in: { type: "string", description: "Move-in date as YYYY-MM-DD" },
        note: str,
      },
      required: ["listing_id", "name", "phone", "move_in", "note"],
    },
  },
];

const brief = (l: Listing) => ({
  id: l.id,
  title: l.title,
  type: TYPE_LABEL[l.type],
  area: AREA_BY_SLUG.get(l.areaSlug)?.name ?? l.areaName,
  price_aed: l.priceAed,
  ...(l.priceMaxAed && { price_up_to_aed: l.priceMaxAed }),
  bills_included: l.billsIncluded,
  deposit_aed: l.deposit || !l.termsAsk ? l.deposit : "not known, ask",
  who: l.gender === "any" ? "mixed" : `${l.gender} only`,
  metro: l.metro ? `${l.metro}${l.nearMetroMinutes != null ? `, ${l.nearMetroMinutes} min walk` : ""}` : null,
  link: `${SITE}/listing/${l.id.toLowerCase()}`,
});

function km(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const r = (x: number) => (x * Math.PI) / 180;
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Listings surfaced during a turn, so the widget can show them as cards. */
export interface Card {
  id: string;
  title: string;
  type: string;
  area: string;
  priceAed: number;
  photo: string | null;
  billsIncluded: boolean;
}

export interface TurnContext {
  /** Visitor's shared location (browser), never stored. */
  location?: { lat: number; lng: number } | null;
  /** Listing page the visitor is on. */
  listingId?: string | null;
  /** Buy / rent / ride / care, picked in Patricia's helper. */
  intent?: Intent | null;
  /** Recent pages this visit (path + title), newest last. */
  journey?: { path: string; title: string }[] | null;
  /** Page the chat was opened on. */
  page?: string | null;
  /** Filled in when a ride was booked this turn, so the widget shows the booking card. */
  booked?: { ride: RideLive; key: string };
}

async function runTool(chat: Chat, name: string, input: Record<string, unknown>, ctx: TurnContext, seen: Map<string, Listing>): Promise<string> {
  if (name === "nearby_areas") {
    const near = String(input.near ?? "").trim();
    let point: { lat: number; lng: number } | null = null;
    if (/^(me|my location|here)$/i.test(near) && ctx.location) point = ctx.location;
    else {
      const hit = searchAreas(AREAS, near, 1)[0]?.area;
      if (hit) point = { lat: hit.lat, lng: hit.lng };
    }
    if (!point) return JSON.stringify({ error: `I don't know where "${near}" is. Ask for the nearest area or metro station.` });
    const live = await getAllListings();
    const counts = live.reduce<Record<string, number>>((m, l) => ((m[l.areaSlug] = (m[l.areaSlug] ?? 0) + 1), m), {});
    const near6 = AREAS.map((a) => ({ area: a.name, km: Math.round(km(point!, a) * 10) / 10, listings: counts[a.slug] ?? 0, metro: a.nearMetro }))
      .sort((a, b) => a.km - b.km)
      .slice(0, 6);
    return JSON.stringify({ areas: near6 });
  }

  if (name === "search_listings") {
    const area = typeof input.area === "string" && input.area.trim() ? searchAreas(AREAS, input.area, 3).map((m) => m.area.slug) : undefined;
    const results = filterListings(await getAllListings(), AREAS, {
      areaSlugs: area?.length ? area.slice(0, 1) : undefined,
      types: typeof input.type === "string" ? [input.type as ListingType] : undefined,
      maxPrice: typeof input.max_price === "number" ? input.max_price : undefined,
      gender: input.gender === "male" || input.gender === "female" ? input.gender : undefined,
      billsIncluded: input.bills_included === true || undefined,
      noDeposit: input.no_deposit === true || undefined,
      nearMetro: input.near_metro === true || undefined,
    });
    const areaNote = typeof input.area === "string" && input.area.trim() && !area?.length ? `No known area matched "${input.area}"; searched everywhere.` : undefined;
    const top = results.slice(0, 6);
    for (const l of top) seen.set(l.id, l);
    return JSON.stringify({ total: results.length, note: areaNote, places: top.map(brief) });
  }

  if (name === "best_deals") {
    const area = typeof input.area === "string" && input.area.trim() ? searchAreas(AREAS, input.area, 1).map((m) => m.area.slug) : undefined;
    const all = await getAllListings();
    const pool = new Set(
      filterListings(all, AREAS, {
        areaSlugs: area?.length ? area : undefined,
        types: typeof input.type === "string" ? [input.type as ListingType] : undefined,
        maxPrice: typeof input.max_price === "number" ? input.max_price : undefined,
      }).map((l) => l.id),
    );
    const top = rankDeals(all, all.length).filter((d) => pool.has(d.listing.id)).slice(0, 5);
    for (const d of top) seen.set(d.listing.id, d.listing);
    return JSON.stringify({ deals: top.map((d) => ({ ...brief(d.listing), typical_price_aed: d.typicalAed, why: d.reasons })), all_deals: `${SITE}/deals` });
  }

  if (name === "search_homes_for_sale") {
    const { parseSaleText, searchSales } = await import("./sales");
    const { handoverLabel } = await import("./sales-format");
    const q = String(input.query ?? "");
    const found = await searchSales({
      ...parseSaleText(q),
      ...(typeof input.status === "string" && { status: input.status as "offplan" | "ready" | "project" }),
      ...(typeof input.bedrooms === "number" && { beds: input.bedrooms }),
      ...(typeof input.max_price_aed === "number" && { maxPrice: input.max_price_aed }),
      ...(typeof input.area === "string" && input.area && { area: input.area }),
      limit: 5,
    });
    return JSON.stringify({
      homes: found.map((x) => ({ id: x.id, title: x.title, status: x.status === "ready" ? "ready" : "off-plan", developer: x.developer, area: x.area, community: x.community, price_aed: x.price, from_price: x.kind === "project", beds: x.kind === "unit" ? x.beds : x.bedOptions, sqft: x.sqft, handover: handoverLabel(x.handover), payment_plan: x.paymentPlan, hot: x.hot ? { label: x.hotLabel, units_left: x.spotsLeft, ends_at: x.endsAt, offer: x.offer } : null, url: `${SITE}/buy/${x.id}` })),
      all: `${SITE}/buy`,
    });
  }

  if (name === "get_listing") {
    const l = await getListing(String(input.id ?? ""));
    if (!l) return JSON.stringify({ error: "No live listing with that id" });
    seen.set(l.id, l);
    return JSON.stringify({
      ...brief(l),
      upfront_cost_aed: l.upfrontCost ?? (l.termsAsk ? "not known, ask" : 0),
      utilities: l.utilities,
      bathroom: l.bathroom,
      sleeping_set: l.sleepingSet,
      minimum_stay: l.minimumStay,
      notice_period: l.noticePeriod,
      availability: l.availability,
      tenants: l.preferredTenant,
      nationalities: l.preferredNationality,
      features: l.features,
      description: (l.descriptionLines ?? [l.description]).join(" ").slice(0, 1200),
    });
  }

  if (name === "save_contact") {
    const phone = typeof input.phone === "string" ? normalizePhone(input.phone) : null;
    const email = typeof input.email === "string" && /\S+@\S+\.\S+/.test(input.email) ? input.email.trim().toLowerCase() : undefined;
    chat.contact = {
      ...chat.contact,
      ...(typeof input.name === "string" && input.name.trim() && { name: input.name.trim().slice(0, 80) }),
      ...(phone && { phone }),
      ...(email && { email }),
    };
    const data = { looking_for: [chat.intent && `[${chat.intent}]`, input.looking_for].filter(Boolean).join(" ") || null, language: input.language ?? null, chatId: chat.id, email: chat.contact.email ?? null };
    if (chat.leadId && (await readLeads()).some((l) => l.id === chat.leadId)) {
      await updateLead(chat.leadId, { note: [input.looking_for, chat.contact.email].filter(Boolean).join(" · ").slice(0, 1000) });
    } else {
      const rec = await addLead("chat", { ...data, name: chat.contact.name ?? "Chat visitor", phone: chat.contact.phone ?? "" }, { email: chat.contact.email ?? null, userId: chat.userId });
      chat.leadId = rec.id;
    }
    return JSON.stringify({ saved: true, has_phone: !!chat.contact.phone, phone_valid: input.phone == null || !!phone });
  }

  if (name === "book_ride") {
    const phone = normalizePhone(String(input.phone ?? ""));
    const s = (k: string, n: number) => (typeof input[k] === "string" ? (input[k] as string).trim().slice(0, n) : "");
    if (!phone) return JSON.stringify({ error: "Phone number looks invalid; ask for a WhatsApp number with country code" });
    if (s("name", 60).length < 2 || !s("from", 120) || !s("to", 120)) return JSON.stringify({ error: "Name, pick-up and drop-off are needed" });
    if ((chat.rides ?? 0) >= 3) return JSON.stringify({ error: "Three rides are already booked in this chat. The team will take further ones." });
    const [{ createRideBooking }, { readPoint }, { quoteTrip }] = await Promise.all([import("./ride-bookings"), import("./geo"), import("./ride-quote")]);
    const monthly = input.kind === "monthly";
    const tour = input.kind === "tour";
    const a = readPoint(s("from", 120));
    const z = readPoint(s("to", 120));
    const rental = input.kind === "car";
    const quote = a && z && !tour && !rental ? quoteTrip(a, z) : null;
    const date = s("date", 10);
    const b = await createRideBooking({ mode: monthly ? "monthly" : tour || rental ? "rental" : "transfer", name: s("name", 60), phone, email: chat.contact.email ?? null, userId: chat.userId, date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : "", time: s("time", 5), from: s("from", 120), to: rental ? "" : s("to", 120), what: rental ? `${s("to", 80)}, car rental` : monthly ? "Monthly car lift" : tour ? `Tour with driver: ${s("to", 80)}` : "", passengers: Math.min(20, Math.max(1, Number(input.passengers) || 1)), flight: s("flight", 12).toUpperCase(), estimateAed: monthly ? quote?.monthly : quote?.price, note: s("note", 400), page: ctx.page ?? "/", channel: "web" });
    chat.rides = (chat.rides ?? 0) + 1;
    if (b.key) {
      ctx.booked = { ride: rideLive(b), key: b.key };
      chat.booked = [...(chat.booked ?? []), { id: b.id, key: b.key, at: new Date().toISOString() }];
    }
    chat.contact = { ...chat.contact, name: b.name, phone };
    return JSON.stringify({ booked: true, reference: b.id, follow_link: `${SITE}/booking/${b.id}?k=${b.key}`, next: "The quote appears on that link and on WhatsApp. Nothing to pay now." });
  }

  if (name === "track_flight") {
    const { flightStatus } = await import("./flights");
    const found = await flightStatus(String(input.number ?? ""), String(input.date ?? "")).catch(() => null);
    if (!found) return JSON.stringify({ error: "Flight data is not available now. Ask for the landing time instead; do not guess it." });
    return JSON.stringify(found.length ? { flights: found } : { error: "No such flight on that day. Ask them to check the number and the date." });
  }

  if (name === "request_service") {
    const phone = normalizePhone(String(input.phone ?? ""));
    if (!phone) return JSON.stringify({ error: "Phone number looks invalid; ask for a WhatsApp number with country code" });
    const who = String(input.name ?? "").trim().slice(0, 80);
    const rec = await addLead("chat", { name: who, phone, looking_for: `[${input.kind}] ${String(input.details ?? "").slice(0, 900)}`, chatId: chat.id }, { email: chat.contact.email ?? null, userId: chat.userId });
    chat.contact = { ...chat.contact, name: who, phone };
    return JSON.stringify({ saved: true, reference: rec.id.toUpperCase(), next: "The team confirms the details and the price." });
  }

  if (name === "request_viewing") {
    const l = await getListing(String(input.listing_id ?? ""));
    const phone = normalizePhone(String(input.phone ?? ""));
    if (!l) return JSON.stringify({ error: "That listing isn't available any more" });
    if (!phone) return JSON.stringify({ error: "Phone number looks invalid; ask for a WhatsApp number with country code" });
    await addLead(
      "inquiry",
      { name: String(input.name), phone, moveIn: String(input.move_in), message: String(input.note ?? ""), listingId: l.id, via: "chat" },
      { listingId: l.id, listingTitle: l.title, userId: chat.userId, email: chat.contact.email ?? null },
    );
    chat.contact = { ...chat.contact, name: String(input.name), phone };
    return JSON.stringify({ booked: true, listing: l.title, next: "The Stayshay team will WhatsApp them to fix a time." });
  }

  return JSON.stringify({ error: `Unknown tool ${name}` });
}

/* ---------- one visitor turn ---------- */

export async function chatTurn(chat: Chat, text: string, ctx: TurnContext = {}): Promise<{ reply: string; cards: Card[] }> {
  const now = () => new Date().toISOString();
  if (chat.transcript.filter((t) => t.role === "user").length >= MAX_TURNS) {
    throw new Error("chat too long for the AI");
  }
  // Context travels inside the user turn (append-only history keeps the cache and thinking blocks valid).
  const uae = new Date(Date.now() + 4 * 3_600_000);
  const notes: string[] = [`Now in the UAE: ${uae.toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" })} ${uae.toISOString().slice(0, 16).replace("T", " ")}.`];
  const known = [chat.contact.name && `name ${chat.contact.name}`, chat.contact.phone && `WhatsApp +${chat.contact.phone}`, chat.contact.email && `email ${chat.contact.email}`].filter(Boolean).join(", ");
  if (known) notes.push(`Visitor details on file: ${known}.`);
  if (ctx.location) {
    const nearest = [...AREAS].sort((a, b) => km(ctx.location!, a) - km(ctx.location!, b))[0];
    if (nearest) notes.push(`Visitor shared their location: nearest area is ${nearest.name}.`);
  }
  if (ctx.intent && !chat.intent) {
    chat.intent = ctx.intent;
    notes.push(`Visitor tapped "${ctx.intent}" in the helper ("What would you like help with?"). Start on that branch.`);
  }
  if (ctx.journey?.length && !chat.journey) {
    chat.journey = ctx.journey.slice(-12);
    notes.push(`Pages they viewed this visit, oldest first: ${chat.journey.map((j) => `${j.path}${j.title ? ` ("${j.title}")` : ""}`).join(" → ")}. Use this to guess what they want (area, type, budget, service) and ask a sharper first question; never recite the list back to them.`);
  }
  if (ctx.page) notes.push(`They are on ${ctx.page}.`);
  if (ctx.listingId) {
    const l = await getListing(ctx.listingId);
    if (l) notes.push(`Visitor is looking at listing ${l.id}: "${l.title}", ${AREA_BY_SLUG.get(l.areaSlug)?.name}, AED ${l.priceAed}/month.`);
  }
  const unheard = chat.transcript.filter((t) => t.at > (chat.aiKnowsUntil ?? "") && (t.by === "team" || !!chat.aiKnowsUntil || !chat.messages.length));
  if (unheard.length) notes.push(`Said since your last reply, while a person from our team was answering: ${unheard.map((t) => `${t.by === "team" ? "Team" : "Visitor"}: ${t.text}`).join(" / ")}. Do not contradict the team.`);
  const seen = new Map<string, Listing>();
  chat.messages.push({ role: "user", content: notes.length ? `${text}\n\n[Context, not written by the visitor: ${notes.join(" ")}]` : text });
  chat.transcript.push({ role: "user", text, at: now() });

  let reply = "";
  for (let step = 0; step < 6; step++) {
    const res = await client().beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
      tools: TOOLS,
      messages: chat.messages,
      output_config: { effort: "low" },
      // Opt-in server-side fallback: if the model declines, the API retries on a fallback model in the same call.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    } as Anthropic.Beta.MessageCreateParamsNonStreaming);

    chat.messages.push({ role: "assistant", content: res.content as Anthropic.Beta.BetaContentBlockParam[] });
    const text = res.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("\n").trim();

    if (res.stop_reason === "refusal") {
      reply = "Sorry, I can't help with that one. I can help with homes, rides and care in the UAE.";
      break;
    }
    if (res.stop_reason === "pause_turn") continue;
    if (res.stop_reason !== "tool_use") {
      reply = text || (res.stop_reason === "max_tokens" ? "Sorry, that got long. Could you ask again in a simpler way?" : "");
      break;
    }

    const results: Anthropic.Beta.BetaToolResultBlockParam[] = [];
    for (const block of res.content) {
      if (block.type !== "tool_use") continue;
      try {
        results.push({ type: "tool_result", tool_use_id: block.id, content: await runTool(chat, block.name, block.input as Record<string, unknown>, ctx, seen) });
      } catch (e) {
        results.push({ type: "tool_result", tool_use_id: block.id, content: `Tool failed: ${(e as Error).message}`, is_error: true });
      }
    }
    chat.messages.push({ role: "user", content: results });
  }

  reply ||= "Sorry, I lost my train of thought. Could you say that again?";
  chat.aiKnowsUntil = now();
  chat.transcript.push({ role: "assistant", text: reply, at: chat.aiKnowsUntil });
  chat.updatedAt = chat.aiKnowsUntil;
  await saveChat(chat);

  // Cards: places Shay actually named in the reply (by title or id); otherwise none.
  const lower = reply.toLowerCase();
  const cards = [...seen.values()]
    .filter((l) => lower.includes(l.id.toLowerCase()) || lower.includes(l.title.toLowerCase().slice(0, 28)))
    .slice(0, 3)
    .map((l) => ({ id: l.id, title: l.title, type: TYPE_LABEL[l.type], area: AREA_BY_SLUG.get(l.areaSlug)?.name ?? l.areaName ?? "", priceAed: l.priceAed, photo: l.photos[0] ?? null, billsIncluded: l.billsIncluded }));
  return { reply, cards };
}

export async function saveContactOnly(chat: Chat) {
  await saveChat(chat);
}
