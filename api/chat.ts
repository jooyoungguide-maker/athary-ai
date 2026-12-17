import type { IncomingMessage, ServerResponse } from "http";
import { parseErrorMessage, runAtharyChat } from "../server/chatEngine.ts";
import {
  applyCorsHeaders,
  getHeaderValue,
  readJsonBody,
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

  if (req.method !== "POST") {
    sendJson(res, 405, {
      error: `Method ${req.method || "UNKNOWN"} not allowed. Use POST /api/chat.`,
    });
    return;
  }

  try {
    const rawEmail = getHeaderValue(req, "x-user-email").trim();
    const rawName = getHeaderValue(req, "x-user-name").trim();
    let authEmail = rawEmail;
    let authName = rawName;
    try {
      authEmail = decodeURIComponent(rawEmail);
      authName = decodeURIComponent(rawName);
    } catch {
      // Keep raw header values if malformed URI sequence
    }

    if (!authEmail || !authName) {
      sendJson(res, 401, {
        error: "لازم تسجل دخول الأول قبل ما تسأل أثري AI.",
      });
      return;
    }

    let body: { contents?: unknown };
    try {
      body = await readJsonBody<{ contents?: unknown }>(req);
    } catch (parseErr) {
      const msg =
        parseErr instanceof Error ? parseErr.message : "Invalid JSON body";
      sendJson(res, 400, { error: `Invalid request JSON: ${msg}` });
      return;
    }

    if (!Array.isArray(body?.contents) || body.contents.length === 0) {
      sendJson(res, 400, { error: "Conversation contents are required." });
      return;
    }

    const result = await runAtharyChat(body.contents, {
      name: authName,
      email: authEmail,
    });
    sendJson(res, 200, result);
  } catch (error: unknown) {
    const { status, message } = parseErrorMessage(error);
    console.error("[Athary AI Vercel /api/chat error]", status, message);
    sendJson(res, status >= 400 && status < 600 ? status : 500, {
      error: message,
    });
  }
}
