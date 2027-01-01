import type { IncomingMessage, ServerResponse } from "http";

export function applyCorsHeaders(res: ServerResponse): void {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization, x-user-email, x-user-name, x-book-title, x-book-author, x-book-year, x-book-lang, x-book-kind, x-book-filename"
  );
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
}

export function sendJson(
  res: ServerResponse,
  statusCode: number,
  payload: unknown
): void {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}

export function getHeaderValue(
  req: IncomingMessage,
  name: string
): string {
  const raw = req.headers[name.toLowerCase()];
  if (Array.isArray(raw)) return raw[0] ?? "";
  return typeof raw === "string" ? raw : "";
}

export function getQueryParam(req: IncomingMessage, key: string): string {
  const preParsed = (
    req as IncomingMessage & { query?: Record<string, string | string[]> }
  ).query?.[key];
  if (typeof preParsed === "string") return preParsed;
  if (Array.isArray(preParsed) && typeof preParsed[0] === "string") {
    return preParsed[0];
  }
  try {
    const parsed = new URL(req.url || "/", "http://localhost");
    return parsed.searchParams.get(key) ?? "";
  } catch {
    return "";
  }
}

export async function readJsonBody<T = Record<string, unknown>>(
  req: IncomingMessage
): Promise<T> {
  const preParsed = (req as IncomingMessage & { body?: unknown }).body;
  if (preParsed !== undefined) {
    if (typeof preParsed === "string") {
      return (preParsed.trim() ? JSON.parse(preParsed) : {}) as T;
    }
    if (Buffer.isBuffer(preParsed)) {
      const text = preParsed.toString("utf8");
      return (text.trim() ? JSON.parse(text) : {}) as T;
    }
    return preParsed as T;
  }

  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) return {} as T;
  return JSON.parse(raw) as T;
}
