# Homes for sale (/buy)

Stayshay markets off-plan projects, off-plan units and ready homes as a referral desk. Every call, WhatsApp, email
and form reaches Stayshay. The team forwards the lead to the listing agent or developer and earns a referral or
co-broke commission.

- Data: `STAYSHAY_DATA_DIR/sales/items.json` (import), `admin.json` (publish + featuring), `stats.json` (views, clicks, leads).
- Import: export JSON from the browser (Bayut pages carry `__STRAT_SERVER_STATE__`), then `node scripts/import-sales.mjs <file>`.
  Re-import replaces items only; admin choices survive.
- Agent contacts never leave the server: `toPublic()` drops `agent` and the source link. They show in `/admin/sales`,
  in the lead's `forwardTo` field in the inbox, and in the Telegram alert.
- Everything is **public** by default (Stayshay has marketing agreements with the listing brokers); hide an item in /admin/sales. /buy is indexed, in the sitemap, llms.txt, OpenAPI (`/api/public/sales`), the MCP server (`search_homes_for_sale`, `request_sale_info`, `fetch` with B/P ids) and Shay.
- Featuring (hot badge in the top bar, "Hot right now", units left, countdown, offer line) is set per item in
  `/admin/sales` from the developer's or agent's real numbers. It switches itself off when the deadline passes or units hit 0.
