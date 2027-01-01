import type { IncomingMessage, ServerResponse } from "http";
import {
  MAX_UPLOAD_BYTES,
  normalizeBookLanguage,
  normalizePublicationKind,
  saveUserBook,
  toPublicBookFromUser,
} from "../../server/userBooksStore.ts";
import {
  applyCorsHeaders,
  sendJson,
} from "../../server/vercelHttp.ts";

function decodeHeaderVal(val: string | string[] | undefined): string {
  const raw = Array.isArray(val) ? val[0] : val;
  if (!raw) return "";
  try {
    return decodeURIComponent(raw).trim();
  } catch {
    return raw.trim();
  }
}

async function readRawBody(req: IncomingMessage, limit: number): Promise<Buffer> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > limit) {
      throw new Error("PDF file exceeds the 45 MB limit.");
    }
    chunks.push(buf);
  }
  return Buffer.concat(chunks);
}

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
    sendJson(res, 405, { error: "Method not allowed. Use POST /api/books/upload." });
    return;
  }

  try {
    const title = decodeHeaderVal(req.headers["x-book-title"]);
    const author = decodeHeaderVal(req.headers["x-book-author"]);
    const year = decodeHeaderVal(req.headers["x-book-year"]);
    const language = normalizeBookLanguage(
      decodeHeaderVal(req.headers["x-book-lang"])
    );
    const kind = normalizePublicationKind(
      decodeHeaderVal(req.headers["x-book-kind"])
    );
    const fileName = decodeHeaderVal(req.headers["x-book-filename"]) || "book.pdf";

    const pdfBuffer = await readRawBody(req, MAX_UPLOAD_BYTES);
    const saved = saveUserBook({
      title,
      author,
      year,
      language,
      kind,
      fileName,
      pdfBuffer,
    });

    sendJson(res, 201, {
      ok: true,
      book: toPublicBookFromUser(saved),
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to upload book.";
    sendJson(res, 400, { error: message });
  }
}
