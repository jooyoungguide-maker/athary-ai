import type { IncomingMessage, ServerResponse } from "http";
import {
  type CatalogCategory,
  EGYPT_VISUAL_CATALOG,
  findCatalogMatches,
} from "../server/egyptCatalog.ts";
import {
  applyCorsHeaders,
  getQueryParam,
  sendJson,
} from "../server/vercelHttp.ts";

export default function handler(
  req: IncomingMessage,
  res: ServerResponse
): void {
  applyCorsHeaders(res);

  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== "GET") {
    sendJson(res, 405, { error: "Method not allowed. Use GET /api/catalog." });
    return;
  }

  const q = getQueryParam(req, "q").trim();
  const rawCategory = getQueryParam(req, "category").trim();
  const category = (rawCategory || "all") as CatalogCategory | "all";
  const offset = Math.max(0, Number(getQueryParam(req, "offset")) || 0);
  const limit = Math.min(
    100,
    Math.max(1, Number(getQueryParam(req, "limit")) || 40)
  );

  let items = EGYPT_VISUAL_CATALOG;
  if (category !== "all") {
    items = items.filter((item) => item.category === category);
  }
  if (q) {
    const matchedIds = new Set(
      findCatalogMatches(q, EGYPT_VISUAL_CATALOG.length).map((m) => m.id)
    );
    items = items.filter(
      (item) =>
        matchedIds.has(item.id) ||
        item.ar.includes(q) ||
        item.en.toLowerCase().includes(q.toLowerCase()) ||
        (item.era && item.era.includes(q))
    );
  }

  sendJson(res, 200, {
    total: EGYPT_VISUAL_CATALOG.length,
    filteredTotal: items.length,
    items: items.slice(offset, offset + limit),
  });
}
