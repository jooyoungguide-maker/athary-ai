import type { IncomingMessage, ServerResponse } from "http";
import { handleBookFileRequest } from "../server/bookProxy.ts";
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
    sendJson(res, 405, { error: "Method not allowed. Use GET /api/book-file." });
    return;
  }

  const id = getQueryParam(req, "id").trim();
  const mode = getQueryParam(req, "mode").trim() || "meta";
  const isDownload = getQueryParam(req, "download").trim() === "1";

  if (!id) {
    sendJson(res, 400, { error: "Missing required query parameter: id" });
    return;
  }

  try {
    await handleBookFileRequest(req, res, id, mode, isDownload);
  } catch (err) {
    console.error("[Athary Vercel /api/book-file error]", err);
    if (!res.headersSent && !res.writableEnded) {
      sendJson(res, 502, { error: "Could not load publication right now." });
    } else if (!res.writableEnded && !res.destroyed) {
      res.end();
    }
  }
}
