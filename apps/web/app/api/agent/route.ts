import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { normalizePhone } from "@stayshay/core";
import { agentEnabled, appendVisitor, chatTurn, getChat, newChat, saveContactOnly, markAgentDown, INTENTS, type Intent, type TurnContext } from "@/lib/agent";
import { currentUser } from "@/lib/auth";
import { rideForKey } from "@/lib/ride-bookings";
import { rideLive } from "@/lib/ride-format";
import { humanActive, leadFromChat, relayToTeam } from "@/lib/chat-relay";

// Per-visitor brake on cost: 30 messages per 10 minutes per IP.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const recent = (hits.get(ip) ?? []).filter((t) => Date.now() - t < 10 * 60 * 1000);
  recent.push(Date.now());
  hits.set(ip, recent);
  return recent.length > 30;
}

/** Restore a conversation for the widget (transcript only). */
export async function GET(req: Request) {
  const chat = await getChat(new URL(req.url).searchParams.get("id"));
  const rides = (await Promise.all((chat?.booked ?? []).map(async (r) => { const b = await rideForKey(r.id, r.key); return b ? [{ ride: rideLive(b), key: r.key, at: r.at }] : []; }))).flat();
  return NextResponse.json({ enabled: agentEnabled(), rides, chat: chat && { id: chat.id, contact: chat.contact, transcript: chat.transcript } }, { headers: { "cache-control": "no-store" } });
}

/**
 * Body: { chatId?, message?, contact?: { name, phone, email } }.
 * `contact` alone (the optional intro card) just records details; `message` runs a turn with Shay.
 * Every message also reaches the team in Telegram. When a person is answering, or the AI can't, the reply is
 * `{ waiting: true }` and the widget picks up the person's answer from GET.
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    chatId?: string;
    message?: string;
    contact?: { name?: string; phone?: string; email?: string };
    context?: {
      location?: { lat: number; lng: number } | null;
      listingId?: string | null;
      intent?: string | null;
      journey?: { path?: unknown; title?: unknown }[] | null;
      page?: string | null;
    };
  };
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (limited(ip)) return NextResponse.json({ ok: false, error: "slow_down" }, { status: 429 });

  const user = await currentUser();
  const chat =
    (await getChat(body.chatId)) ??
    newChat(user?.id ?? null, user ? { name: user.name, email: user.email, ...(user.phone && { phone: user.phone }) } : {});
  // Signed in after the chat started: pick up their details.
  if (user && !chat.userId) {
    chat.userId = user.id;
    chat.contact = { name: user.name, email: user.email, ...(user.phone && { phone: user.phone }), ...chat.contact };
  }

  if (body.contact) {
    const phone = body.contact.phone ? normalizePhone(body.contact.phone) : null;
    if (body.contact.phone && !phone) return NextResponse.json({ ok: false, error: "phone" }, { status: 422 });
    chat.contact = {
      ...chat.contact,
      ...(body.contact.name?.trim() && { name: body.contact.name.trim().slice(0, 80) }),
      ...(phone && { phone }),
      ...(body.contact.email && /\S+@\S+\.\S+/.test(body.contact.email) && { email: body.contact.email.trim().toLowerCase() }),
    };
  }

  const message = String(body.message ?? "").trim().slice(0, 2000);
  if (!message) {
    await saveContactOnly(chat);
    return NextResponse.json({ ok: true, chatId: chat.id, contact: chat.contact });
  }

  const page = typeof body.context?.page === "string" && body.context.page.startsWith("/") ? body.context.page.slice(0, 120) : null;
  const ctx: TurnContext = { page };
  /** A person takes it from here. `ok` is false when Telegram didn't get it, so the widget can offer another way. */
  const handOver = async (c: typeof chat) => {
    await leadFromChat(c, message);
    await appendVisitor(c, message);
    const sent = await relayToTeam(c, message, { page });
    return NextResponse.json(sent ? { ok: true, chatId: c.id, waiting: true, ...(ctx.booked && { booked: ctx.booked }) } : { ok: false, chatId: c.id, error: "offline" }, { status: sent ? 200 : 503 });
  };
  if (!agentEnabled() || humanActive(chat)) return handOver(chat);
  // A failed turn leaves half a conversation behind: hand over the chat as it was before it.
  const before = structuredClone(chat);

  try {
    const loc = body.context?.location;
    const location = loc && Number.isFinite(loc.lat) && Number.isFinite(loc.lng) && Math.abs(loc.lat) <= 90 && Math.abs(loc.lng) <= 180 ? { lat: loc.lat, lng: loc.lng } : null;
    const c = body.context;
    const intent = INTENTS.includes(c?.intent as Intent) ? (c!.intent as Intent) : null;
    const journey = Array.isArray(c?.journey)
      ? c!.journey
          .filter((j) => typeof j?.path === "string" && (j.path as string).startsWith("/"))
          .slice(-12)
          .map((j) => ({ path: String(j.path).slice(0, 120), title: typeof j.title === "string" ? j.title.slice(0, 80) : "" }))
      : null;
    const { reply, cards } = await chatTurn(chat, message, Object.assign(ctx, { location, listingId: c?.listingId?.slice(0, 32) ?? null, intent, journey }));
    void relayToTeam(chat, message, { reply, page }).catch(() => {});
    return NextResponse.json({ ok: true, chatId: chat.id, reply, cards, ...(ctx.booked && { booked: ctx.booked }) });
  } catch (e) {
    if (e instanceof Anthropic.APIError) {
      console.error("[stayshay] agent API error", e.status, e.message);
      if (!(e instanceof Anthropic.RateLimitError)) markAgentDown();
    } else console.error("[stayshay] agent error", e);
    // Bookings made before the failure are already saved: keep their count and the contact.
    return handOver(Object.assign(before, { rides: chat.rides, booked: chat.booked, contact: chat.contact, leadId: chat.leadId }));
  }
}
