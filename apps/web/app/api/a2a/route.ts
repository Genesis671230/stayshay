import { randomUUID } from "node:crypto";
import { callTool } from "@/lib/mcp";

/**
 * Minimal A2A server (JSON-RPC 2.0, message/send) at /a2a. Reads the user's text and answers from live data: a ride
 * quote ("X to Y" with an airport or city), care services, or a listing search. Bookings go through the MCP tools.
 */
export const dynamic = "force-dynamic";
const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "content-type", "access-control-allow-methods": "POST, OPTIONS" };

type Part = { kind?: string; type?: string; text?: string };

export async function POST(req: Request) {
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  let msg: { id?: unknown; method?: string; params?: { message?: { parts?: Part[]; contextId?: string } } };
  try {
    msg = await req.json();
  } catch {
    return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, { status: 400, headers: cors });
  }
  if (msg.method !== "message/send") return Response.json({ jsonrpc: "2.0", id: msg.id ?? null, error: { code: -32601, message: "Only message/send is supported" } }, { headers: cors });
  const text = (msg.params?.message?.parts ?? []).map((p) => p.text ?? "").join(" ").trim().slice(0, 400);
  if (!text) return Response.json({ jsonrpc: "2.0", id: msg.id ?? null, error: { code: -32602, message: "Send a text part" } }, { headers: cors });

  const t = text.toLowerCase();
  const ride = t.match(/(?:from\s+)?(.+?)\s+to\s+(.+)/);
  let result: { content?: { text?: string }[]; structuredContent?: unknown };
  if (/\b(super ?cars?|sports? cars?|luxury cars?|lambos?|lamborghini|ferrari|rolls|mclaren|porsche|bentley|maybach|urus|huracan)\b/.test(t)) result = (await callTool("supercar_rental", { query: text, days: Number(t.match(/(\d+)\s*days?/)?.[1]) || 1 }, ip)) as typeof result;
  else if (/\b(tours?|day ?trips?|sightseeing|things to do|places to visit)\b/.test(t)) result = (await callTool("chauffeur_tours", { query: text }, ip)) as typeof result;
  else if (ride && /airport|dxb|dwc|auh|shj|transfer|taxi|ride|pick ?up|car/.test(t)) result = (await callTool("ride_quote", { from: ride[1].replace(/\b(taxi|ride|transfer|car)\b/g, ""), to: ride[2] }, ip)) as typeof result;
  else if (/\b(massage|salon|nails?|manicure|pedicure|physio\w*|spa|grooming|haircut|cleaning|cleaner|ac service|ac repair|handyman|renovation)\b/.test(t) && !/bed ?space|room|studio|partition|flat|apartment/.test(t)) result = (await callTool("list_services", { query: t.match(/massage|salon|nail|manicure|pedicure|physio|spa|groom|haircut|clean|ac|handyman|renovat/)?.[0] ?? "" }, ip)) as typeof result;
  else result = (await callTool("search", { query: text }, ip)) as typeof result;

  const out = result.content?.map((c) => c.text ?? "").join("\n") ?? "";
  return Response.json(
    {
      jsonrpc: "2.0",
      id: msg.id ?? null,
      result: {
        kind: "message",
        messageId: randomUUID(),
        contextId: msg.params?.message?.contextId ?? randomUUID(),
        role: "agent",
        parts: [{ kind: "text", text: `${out}\n\nTo book, use Stayshay's MCP server at https://stayshay.com/mcp (no login).` }, ...(result.structuredContent ? [{ kind: "data", data: result.structuredContent }] : [])],
      },
    },
    { headers: cors },
  );
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: cors });
}
