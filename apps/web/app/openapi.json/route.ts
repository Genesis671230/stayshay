import { BRAND } from "@stayshay/core";
import { SITE } from "@/lib/seo";

/** OpenAPI 3.1 for ChatGPT custom GPT Actions and other tool-using assistants. */
export function GET() {
  const listing = { $ref: "#/components/schemas/Listing" };
  const spec = {
    openapi: "3.1.0",
    info: {
      title: `${BRAND.name} listings`,
      version: "1.0.0",
      description: "Search live monthly bed spaces, partitions, rooms and studios in Dubai, Sharjah and the UAE (prices monthly, AED), and Dubai homes for sale: off-plan launches with payment plans and ready homes (prices in AED).",
    },
    servers: [{ url: SITE }],
    paths: {
      "/api/public/sales": {
        get: {
          operationId: "searchHomesForSale",
          summary: "Search Dubai homes for sale: off-plan projects and units, and ready homes",
          parameters: [
            { name: "q", in: "query", description: "Plain words, e.g. '2 bed off-plan Business Bay under 2.5M'", schema: { type: "string" } },
            { name: "status", in: "query", schema: { type: "string", enum: ["offplan", "ready", "project"] } },
            { name: "beds", in: "query", description: "0 = studio", schema: { type: "integer" } },
            { name: "area", in: "query", schema: { type: "string" } },
            { name: "max_price", in: "query", schema: { type: "number" } },
            { name: "min_price", in: "query", schema: { type: "number" } },
            { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 30 } },
          ],
          responses: { "200": { description: "Homes for sale with price, beds, payment plan, hot offer and page URL", content: { "application/json": { schema: { type: "object" } } } } },
        },
      },
      "/api/public/search": {
        get: {
          operationId: "searchListings",
          summary: "Search live listings by free text and/or filters",
          parameters: [
            { name: "q", in: "query", schema: { type: "string" }, description: "Plain words, e.g. 'female bed space Karama under 900 bills included'" },
            { name: "area", in: "query", schema: { type: "string" }, description: "Area, metro station or emirate, e.g. Barsha, JLT, Sharjah" },
            { name: "type", in: "query", schema: { type: "string", enum: ["bed_space", "partition", "room", "studio"] } },
            { name: "max_price", in: "query", schema: { type: "number" }, description: "Max monthly rent, AED" },
            { name: "min_price", in: "query", schema: { type: "number" } },
            { name: "gender", in: "query", schema: { type: "string", enum: ["male", "female"] } },
            { name: "bills_included", in: "query", schema: { type: "boolean" } },
            { name: "no_deposit", in: "query", schema: { type: "boolean" } },
            { name: "near_metro", in: "query", schema: { type: "boolean" } },
            { name: "sort", in: "query", schema: { type: "string", enum: ["recommended", "price_asc", "price_desc", "newest"] } },
            { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 20 } },
          ],
          responses: {
            "200": {
              description: "Matching listings",
              content: { "application/json": { schema: { type: "object", properties: { total: { type: "integer" }, note: { type: "string" }, places: { type: "array", items: listing }, more: { type: "string" } } } } },
            },
          },
        },
      },
      "/api/public/deals": {
        get: {
          operationId: "bestDeals",
          summary: "Best-value listings right now (below typical price, bills included, no deposit, near metro)",
          parameters: [
            { name: "type", in: "query", schema: { type: "string", enum: ["bed_space", "partition", "room", "studio"] } },
            { name: "area", in: "query", schema: { type: "string" } },
            { name: "max_price", in: "query", schema: { type: "number" } },
            { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 20 } },
          ],
          responses: { "200": { description: "Ranked deals", content: { "application/json": { schema: { type: "object", properties: { deals: { type: "array", items: listing } } } } } } },
        },
      },
      "/api/public/listing/{id}": {
        get: {
          operationId: "getListing",
          summary: "Full details of one listing",
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          responses: { "200": { description: "Listing", content: { "application/json": { schema: listing } } }, "404": { description: "Not live" } },
        },
      },
      "/api/reserve": {
        post: {
          operationId: "reservePlace",
          summary: "Reserve a listing and get a secure payment link",
          description:
            "Ask for and confirm the person's full name, WhatsApp number, email and move-in date before calling. Fee: bed space free, partition or room AED 200, studio 10% of one month's rent; counts toward the first month and is refunded if the place isn't available. Give the person paymentUrl to pay on Stripe.",
          "x-openai-isConsequential": true,
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["listingId", "name", "phone", "email", "moveIn"],
                  properties: {
                    listingId: { type: "string" },
                    name: { type: "string" },
                    phone: { type: "string", description: "WhatsApp number with country code" },
                    email: { type: "string" },
                    moveIn: { type: "string", description: "YYYY-MM-DD" },
                    note: { type: "string" },
                    channel: { type: "string", enum: ["api"], default: "api" },
                  },
                },
              },
            },
          },
          responses: {
            "200": {
              description: "Reservation created",
              content: { "application/json": { schema: { type: "object", properties: { ok: { type: "boolean" }, reservationId: { type: "string" }, feeAed: { type: "number" }, paymentUrl: { type: ["string", "null"] }, terms: { type: "string" } } } } },
            },
            "422": { description: "Missing or invalid details" },
          },
        },
      },
    },
    components: {
      schemas: {
        Listing: {
          type: "object",
          properties: {
            id: { type: "string" },
            title: { type: "string" },
            type: { type: "string" },
            area: { type: "string" },
            price_aed_per_month: { type: "number" },
            bills_included: { type: "boolean" },
            deposit_aed: { type: ["number", "null"], description: "null means not known: ask" },
            reservation_fee_aed: { type: ["number", "null"], description: "0 = free to reserve" },
            who_can_live: { type: "string" },
            metro: { type: ["string", "null"] },
            photo: { type: ["string", "null"] },
            url: { type: "string" },
          },
        },
      },
    },
  };
  return Response.json(spec, { headers: { "access-control-allow-origin": "*" } });
}
