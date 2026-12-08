import type { IncomingMessage, ServerResponse } from "http";
import { isAllowedWikimediaUrl } from "../server/imageResolver.ts";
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
      error: "Method not allowed. Use GET /api/image-proxy.",
    });
    return;
  }

  const targetUrl = getQueryParam(req, "url").trim();
  if (!targetUrl || !isAllowedWikimediaUrl(targetUrl)) {
    res.statusCode = 400;
    res.end("Invalid image URL.");
    return;
  }

  try {
    const upstream = await fetch(targetUrl, {
      headers: {
        "User-Agent": "AtharyAI/1.0 (Egyptology Educational App)",
      },
    });
    if (!upstream.ok) {
      res.statusCode = upstream.status;
      res.end("Upstream image unavailable.");
      return;
    }
    const contentType = upstream.headers.get("content-type") || "image/jpeg";
    const arrayBuf = await upstream.arrayBuffer();
    res.statusCode = 200;
    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "public, max-age=86400");
    res.end(Buffer.from(arrayBuf));
  } catch {
    res.statusCode = 502;
    res.end("Failed to fetch image.");
  }
}
