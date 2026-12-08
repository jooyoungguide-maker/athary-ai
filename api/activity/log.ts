import type { IncomingMessage, ServerResponse } from "http";
import {
  type ActivityEventType,
  appendActivityLog,
} from "../../server/userLogStore.ts";
import {
  applyCorsHeaders,
  getHeaderValue,
  readJsonBody,
  sendJson,
} from "../../server/vercelHttp.ts";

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
      error: "Method not allowed. Use POST /api/activity/log.",
    });
    return;
  }

  try {
    const body = await readJsonBody<{
      eventType?: string;
      name?: string;
      email?: string;
    }>(req);

    const eventType: ActivityEventType =
      body.eventType === "register" || body.eventType === "login"
        ? body.eventType
        : "visit";

    const entry = appendActivityLog({
      eventType,
      name: body.name,
      email: body.email,
      userAgent: getHeaderValue(req, "user-agent") || "Unknown",
    });

    sendJson(res, 200, { ok: true, entry });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Failed to log activity.";
    sendJson(res, 500, { error: msg });
  }
}
