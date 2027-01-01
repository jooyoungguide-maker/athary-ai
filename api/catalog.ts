import type { IncomingMessage, ServerResponse } from "http";
import type { PublicationKind } from "../server/egyptPublications.ts";
import {
  getPublicationCounts,
  queryPublicBooks,
  queryPublicBooksWithLive,
} from "../server/userBooksStore.ts";
import {
  type CatalogCategory,
  CATALOG_CATEGORY_COUNTS,
  EGYPT_VISUAL_CATALOG,
  findCatalogMatches,
} from "../server/egyptCatalog.ts";
import {
  applyCorsHeaders,
  getQueryParam,
  sendJson,
} from "../server/vercelHttp.ts";

const CATEGORY_TO_KIND: Record<string, PublicationKind> = {
  books: "book",
  magazines: "magazine",
  newspapers: "newspaper",
  comics: "comic",
};

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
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
  const lang = getQueryParam(req, "lang").trim() || "all";
  const category = (rawCategory || "all") as
    | CatalogCategory
    | "all"
    | "places"
    | "books"
    | "magazines"
    | "newspapers"
    | "comics";
  const offset = Math.max(0, Number(getQueryParam(req, "offset")) || 0);
  const limit = Math.min(
    120,
    Math.max(1, Number(getQueryParam(req, "limit")) || 60)
  );

  const pubCounts = getPublicationCounts();
  const counts = {
    ...CATALOG_CATEGORY_COUNTS,
    places:
      (CATALOG_CATEGORY_COUNTS.site || 0) +
      (CATALOG_CATEGORY_COUNTS.temple || 0) +
      (CATALOG_CATEGORY_COUNTS.tomb || 0),
    ...pubCounts,
    total: EGYPT_VISUAL_CATALOG.length,
  };

  const pubKind = CATEGORY_TO_KIND[category];
  if (pubKind) {
    const books =
      pubKind === "book" && q.length >= 2
        ? await queryPublicBooksWithLive(q, lang, pubKind)
        : queryPublicBooks(q, lang, pubKind);
    sendJson(res, 200, {
      total: EGYPT_VISUAL_CATALOG.length,
      filteredTotal: books.length,
      counts,
      items: [],
      books: books.slice(offset, offset + limit),
    });
    return;
  }

  let items = EGYPT_VISUAL_CATALOG;
  if (category === "places") {
    items = items.filter(
      (item) =>
        item.category === "site" ||
        item.category === "temple" ||
        item.category === "tomb"
    );
  } else if (category !== "all") {
    items = items.filter((item) => item.category === category);
  }

  if (q) {
    const qLower = q.toLowerCase();
    const matchedIds = new Set(
      findCatalogMatches(q, EGYPT_VISUAL_CATALOG.length).map((m) => m.id)
    );
    items = items.filter(
      (item) =>
        matchedIds.has(item.id) ||
        item.ar.includes(q) ||
        item.en.toLowerCase().includes(qLower) ||
        (item.era && item.era.includes(q))
    );
  }

  sendJson(res, 200, {
    total: EGYPT_VISUAL_CATALOG.length,
    filteredTotal: items.length,
    counts,
    items: items.slice(offset, offset + limit),
  });
}
