import type { IncomingMessage, ServerResponse } from "http";
import { resolveEgyptImage } from "../server/imageResolver.ts";
import {
  applyCorsHeaders,
  getQueryParam,
  sendJson,
} from "../server/vercelHttp.ts";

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
    sendJson(res, 405, {
      error: "Method not allowed. Use GET /api/egypt-image.",
    });
    return;
  }

  const q = getQueryParam(req, "q").trim();
  if (!q) {
    sendJson(res, 400, { error: "Query parameter q is required." });
    return;
  }

  const imageUrl = await resolveEgyptImage(q);
  if (!imageUrl) {
    sendJson(res, 404, { error: "No image found for this topic." });
    return;
  }

  sendJson(res, 200, { imageUrl });
}
