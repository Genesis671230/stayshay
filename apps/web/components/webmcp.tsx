"use client";

import { useEffect } from "react";

/**
 * WebMCP: registers Stayshay's actions as tools for AI agents running in the visitor's browser
 * (navigator.modelContext, W3C Web Machine Learning CG draft). The tool list is read live from our own MCP server
 * (embedded at render, else /mcp tools/list) and every call goes to /mcp tools/call, so browser agents, ChatGPT, Claude and any MCP client
 * all get the same tools: search homes, deals, viewings, reservations, Move-in Match, ride quotes and bookings,
 * care at home and home services. Booking tools only run after the agent has confirmed the details with the person.
 * Does nothing in browsers without WebMCP.
 */

type McpTool = { name: string; title?: string; description: string; inputSchema: Record<string, unknown>; annotations?: Record<string, unknown> };
type ModelContext = {
  registerTool?: (t: unknown) => unknown;
  provideContext?: (c: { tools: unknown[] }) => unknown;
};

/** Tools left out of the browser: internal or niche. */
const SKIP = new Set(["split_rent", "roommate_demand"]);

async function rpc(method: string, params: Record<string, unknown>) {
  const r = await fetch("/mcp", {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream", "x-stayshay-client": "webmcp" },
    body: JSON.stringify({ jsonrpc: "2.0", id: Date.now(), method, params }),
  });
  const j = await r.json();
  if (j.error) throw new Error(j.error.message ?? "Stayshay tool error");
  return j.result;
}

export function WebMcp({ tools: initial }: { tools?: McpTool[] }) {
  useEffect(() => {
    const mc = (navigator as Navigator & { modelContext?: ModelContext }).modelContext;
    if (!mc || (!mc.registerTool && !mc.provideContext)) return;
    let cancelled = false;
    const registrations: unknown[] = [];
    (async () => {
      try {
        // Tool list is embedded by the server so tools register at once; fall back to asking /mcp.
        const tools = initial?.length ? initial : ((await rpc("tools/list", {})) as { tools: McpTool[] }).tools;
        if (cancelled) return;
        const defs = tools
          .filter((t) => !SKIP.has(t.name))
          .map((t) => {
            const writes = t.annotations?.readOnlyHint === false;
            return {
              name: t.name,
              title: t.title,
              description: writes ? `${t.description} Confirm every detail with the person before calling.` : t.description,
              inputSchema: t.inputSchema,
              annotations: { readOnlyHint: !writes },
              async execute(args: Record<string, unknown>) {
                const res = (await rpc("tools/call", { name: t.name, arguments: args ?? {} })) as { content?: unknown[]; structuredContent?: unknown; isError?: boolean };
                return { content: res.content ?? [{ type: "text", text: JSON.stringify(res.structuredContent ?? res) }], isError: !!res.isError };
              },
            };
          });
        if (mc.registerTool) for (const d of defs) registrations.push(mc.registerTool(d));
        else mc.provideContext!({ tools: defs });
      } catch {
        /* the site works the same without agent tools */
      }
    })();
    return () => {
      cancelled = true;
      for (const r of registrations) (r as { unregister?: () => void } | undefined)?.unregister?.();
    };
  }, []);
  return null;
}
