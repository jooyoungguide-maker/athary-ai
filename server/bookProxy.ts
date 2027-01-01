import fs from "fs";
import type { IncomingMessage, ServerResponse } from "http";
import { EGYPTOLOGY_FREE_BOOKS } from "./egyptBooks.ts";
import { ALL_EGYPT_PUBLICATIONS } from "./egyptPublications.ts";
import {
  EGYPT_ALL_HISTORY_BOOKS,
  EGYPT_ALL_HISTORY_MAGAZINES,
} from "./egyptAllHistoryBooks.ts";
import { EGYPT_EXTRA_BOOKS } from "./egyptExtraBooks.ts";
import {
  EGYPT_REFERENCE_BOOKS,
  type EgyptReferenceBook,
} from "./egyptReferenceCatalog.ts";
import {
  findUserBookById,
  getUserBookPdfPath,
} from "./userBooksStore.ts";
import {
  type DynamicBookEntry,
  getDynamicBookById,
} from "./liveBookSearch.ts";

interface UpstreamItem {
  id: string;
  archiveId: string;
  title: string;
  author: string;
  year?: string;
  language: "ar" | "en" | "fr";
}

// Strict server-side lookup by opaque Athary ID (bk-*, bk-h-*, bk-x-*, mg-*, mg-h-*, nw-*, cm-*)
const ITEMS_BY_ID = new Map<string, UpstreamItem>();
for (const b of EGYPTOLOGY_FREE_BOOKS) {
  ITEMS_BY_ID.set(b.id, {
    id: b.id,
    archiveId: b.archiveId,
    title: b.title,
    author: b.author === "Author" ? "" : b.author,
    year: b.year,
    language: b.language,
  });
}
for (const b of [...EGYPT_ALL_HISTORY_BOOKS, ...EGYPT_EXTRA_BOOKS]) {
  ITEMS_BY_ID.set(b.id, {
    id: b.id,
    archiveId: b.archiveId,
    title: b.title,
    author: b.author,
    year: b.year,
    language: b.language,
  });
}
for (const p of [...ALL_EGYPT_PUBLICATIONS, ...EGYPT_ALL_HISTORY_MAGAZINES]) {
  ITEMS_BY_ID.set(p.id, {
    id: p.id,
    archiveId: p.archiveId,
    title: p.title,
    author: p.author,
    year: p.year,
    language: p.language,
  });
}

const REF_BOOKS_BY_ID = new Map<string, EgyptReferenceBook>();
for (const rb of EGYPT_REFERENCE_BOOKS) {
  REF_BOOKS_BY_ID.set(rb.id, rb);
}

const REF_COVER_CACHE = new Map<
  string,
  { contentType: string; buf: Buffer; expiresAt: number }
>();
const REF_COVER_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_REF_COVER_CACHE = 500;

function setCoverCache(
  id: string,
  entry: { contentType: string; buf: Buffer },
  ttlMs = REF_COVER_TTL_MS
): void {
  if (REF_COVER_CACHE.has(id)) {
    REF_COVER_CACHE.delete(id);
  } else if (REF_COVER_CACHE.size >= MAX_REF_COVER_CACHE) {
    const oldest = REF_COVER_CACHE.keys().next().value;
    if (oldest) REF_COVER_CACHE.delete(oldest);
  }
  REF_COVER_CACHE.set(id, { ...entry, expiresAt: Date.now() + ttlMs });
}

function escapeXml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function buildFallbackCoverSvg(book: {
  title: string;
  author: string;
  year?: string;
  language: "ar" | "en" | "fr";
}): Buffer {
  const shortTitle =
    book.title.length > 42 ? `${book.title.slice(0, 40).trim()}…` : book.title;
  const author =
    book.author.length > 32 ? `${book.author.slice(0, 30).trim()}…` : book.author;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="460" viewBox="0 0 320 460">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#172554"/>
      <stop offset="55%" stop-color="#0b1120"/>
      <stop offset="100%" stop-color="#030712"/>
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#60a5fa" stop-opacity="0.3"/>
      <stop offset="50%" stop-color="#93c5fd" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="#60a5fa" stop-opacity="0.3"/>
    </linearGradient>
  </defs>
  <rect width="320" height="460" rx="12" fill="url(#bg)"/>
  <rect x="16" y="16" width="288" height="428" rx="8" fill="none" stroke="url(#gold)" stroke-width="1.2"/>
  <path d="M160 66 L194 114 L126 114 Z" fill="none" stroke="#93c5fd" stroke-width="1.8" stroke-opacity="0.8"/>
  <line x1="112" y1="126" x2="208" y2="126" stroke="#60a5fa" stroke-width="1" stroke-opacity="0.45"/>
  <foreignObject x="28" y="156" width="264" height="190">
    <div xmlns="http://www.w3.org/1999/xhtml" dir="${book.language === "ar" ? "rtl" : "ltr"}" style="font-family: system-ui, -apple-system, sans-serif; color: #f8fafc; font-size: 20px; font-weight: 700; line-height: 1.45; text-align: center; display: flex; align-items: center; justify-content: center; height: 100%;">
      ${escapeXml(shortTitle)}
    </div>
  </foreignObject>
  <text x="160" y="388" text-anchor="middle" fill="#93c5fd" font-family="system-ui, -apple-system, sans-serif" font-size="13" opacity="0.9">${escapeXml(author)}</text>
  ${book.year ? `<text x="160" y="416" text-anchor="middle" fill="#64748b" font-family="system-ui, -apple-system, sans-serif" font-size="11">${escapeXml(book.year)}</text>` : ""}
</svg>`;
  return Buffer.from(svg, "utf8");
}

async function fetchImageBuffer(
  url: string,
  timeoutMs = 5500
): Promise<{ contentType: string; buf: Buffer } | null> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA },
      signal: ctrl.signal,
    });
    if (!res.ok) return null;
    const ct = res.headers.get("content-type") || "image/jpeg";
    if (!ct.startsWith("image/")) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    // Reject tiny 1x1 blank placeholder images
    if (buf.length < 1800) return null;
    return { contentType: ct, buf };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function resolveReferenceCover(
  book: EgyptReferenceBook
): Promise<{ contentType: string; buf: Buffer }> {
  const cached = REF_COVER_CACHE.get(book.id);
  if (cached && cached.expiresAt > Date.now()) {
    return { contentType: cached.contentType, buf: cached.buf };
  }

  // 1) Verified direct cover URL (instant & exact edition)
  if (book.directCoverUrl) {
    const hit = await fetchImageBuffer(book.directCoverUrl, 5500);
    if (hit) {
      setCoverCache(book.id, hit);
      return hit;
    }
  }

  // 2) Open Library direct ISBN cover
  if (book.isbn) {
    const cleanIsbn = book.isbn.replace(/[^0-9Xx]/g, "");
    const hit = await fetchImageBuffer(
      `https://covers.openlibrary.org/b/isbn/${encodeURIComponent(cleanIsbn)}-L.jpg?default=false`,
      5000
    );
    if (hit) {
      setCoverCache(book.id, hit);
      return hit;
    }
  }

  // 3) Apple Books search fallback (reliable for Arabic & English books, 600px covers)
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 5000);
    const abRes = await fetch(
      `https://itunes.apple.com/search?media=ebook&limit=2&term=${encodeURIComponent(book.coverQuery)}`,
      { headers: { "User-Agent": UA }, signal: ctrl.signal }
    ).finally(() => clearTimeout(timer));
    if (abRes.ok) {
      const abJson = (await abRes.json()) as {
        results?: Array<{ artworkUrl100?: string }>;
      };
      const rawArt = abJson.results?.find((r) => r.artworkUrl100)?.artworkUrl100;
      if (rawArt) {
        const hiRes = rawArt.replace("100x100bb", "600x600bb");
        const hit = await fetchImageBuffer(hiRes, 5000);
        if (hit) {
          setCoverCache(book.id, hit);
          return hit;
        }
      }
    }
  } catch {
    // continue to Open Library search
  }

  // 4) Open Library search fallback by query
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 5000);
    const olRes = await fetch(
      `https://openlibrary.org/search.json?q=${encodeURIComponent(book.coverQuery)}&limit=3&fields=cover_i`,
      { headers: { "User-Agent": UA }, signal: ctrl.signal }
    ).finally(() => clearTimeout(timer));
    if (olRes.ok) {
      const olJson = (await olRes.json()) as {
        docs?: Array<{ cover_i?: number }>;
      };
      const coverId = olJson.docs?.find((d) => typeof d.cover_i === "number")?.cover_i;
      if (coverId) {
        const hit = await fetchImageBuffer(
          `https://covers.openlibrary.org/b/id/${coverId}-L.jpg?default=false`,
          5000
        );
        if (hit) {
          setCoverCache(book.id, hit);
          return hit;
        }
      }
    }
  } catch {
    // continue to fallback SVG
  }

  // 5) Guaranteed clean SVG cover (never a broken image icon)
  const fallback = {
    contentType: "image/svg+xml; charset=utf-8",
    buf: buildFallbackCoverSvg(book),
  };
  setCoverCache(book.id, fallback, 6 * 60 * 60 * 1000);
  return fallback;
}

async function resolveDynamicCover(
  book: DynamicBookEntry
): Promise<{ contentType: string; buf: Buffer }> {
  const cached = REF_COVER_CACHE.get(book.id);
  if (cached && cached.expiresAt > Date.now()) {
    return { contentType: cached.contentType, buf: cached.buf };
  }

  if (book.remoteCoverUrl) {
    const hit = await fetchImageBuffer(book.remoteCoverUrl, 5500);
    if (hit) {
      setCoverCache(book.id, hit);
      return hit;
    }
  }

  if (book.isbn) {
    const cleanIsbn = book.isbn.replace(/[^0-9Xx]/g, "");
    const hit = await fetchImageBuffer(
      `https://covers.openlibrary.org/b/isbn/${encodeURIComponent(cleanIsbn)}-L.jpg?default=false`,
      5000
    );
    if (hit) {
      setCoverCache(book.id, hit);
      return hit;
    }
  }

  const fallback = {
    contentType: "image/svg+xml; charset=utf-8",
    buf: buildFallbackCoverSvg(book),
  };
  setCoverCache(book.id, fallback, 6 * 60 * 60 * 1000);
  return fallback;
}

const UA = "AtharyReader/1.0";

interface ArchiveFileEntry {
  name?: string;
  format?: string;
  size?: string;
}

interface ArchiveMetadata {
  files?: ArchiveFileEntry[];
  metadata?: {
    title?: string;
    description?: string | string[];
    creator?: string | string[];
    year?: string;
  };
}

interface CachedMeta {
  data: ArchiveMetadata;
  expiresAt: number;
}

const META_CACHE = new Map<string, CachedMeta>();
const META_TTL_MS = 6 * 60 * 60 * 1000;

function getCatalogItemById(id: string): UpstreamItem | null {
  const clean = id.trim();
  if (!clean || !/^[a-zA-Z0-9._-]+$/.test(clean)) return null;
  return ITEMS_BY_ID.get(clean) ?? null;
}

async function fetchUpstreamMeta(
  archiveId: string
): Promise<ArchiveMetadata | null> {
  const cached = META_CACHE.get(archiveId);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  try {
    const res = await fetch(
      `https://archive.org/metadata/${encodeURIComponent(archiveId)}`,
      { headers: { "User-Agent": UA } }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as ArchiveMetadata;
    META_CACHE.set(archiveId, { data, expiresAt: Date.now() + META_TTL_MS });
    return data;
  } catch {
    return null;
  }
}

function encodeArchivePath(fileName: string): string {
  return fileName
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

function pickBestPdfFile(files: ArchiveFileEntry[]): string | null {
  const pdfs = files
    .map((f) => f.name || "")
    .filter((name) => /\.pdf$/i.test(name));
  if (pdfs.length === 0) return null;
  // Prefer smaller/optimized _text.pdf for fast in-app page rendering
  const textPdf = pdfs.find((n) => /_text\.pdf$/i.test(n));
  return textPdf || pdfs[0];
}

function pickBestTextFile(files: ArchiveFileEntry[]): string | null {
  const txts = files
    .map((f) => f.name || "")
    .filter((name) => /_djvu\.txt$/i.test(name) || /\.txt$/i.test(name));
  if (txts.length === 0) return null;
  const djvu = txts.find((n) => /_djvu\.txt$/i.test(n));
  return djvu || txts[0];
}

function scrubExternalMentions(raw: string): string {
  return raw
    .replace(/<[^>]+>/g, " ")
    .replace(/https?:\/\/\S+/gi, "")
    .replace(/archive\.org|internet archive/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

function makeDownloadFilename(id: string): string {
  const clean = id.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 60);
  return `Athary-Library-${clean}.pdf`;
}

function writeJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}

function parseByteRange(
  rangeHeader: string | undefined,
  totalSize: number
): { start: number; end: number } | null {
  if (!rangeHeader || !rangeHeader.startsWith("bytes=")) return null;
  const part = rangeHeader.replace("bytes=", "").split(",")[0].trim();
  const [rawStart, rawEnd] = part.split("-");
  let start = rawStart ? Number(rawStart) : NaN;
  let end = rawEnd ? Number(rawEnd) : NaN;

  if (Number.isNaN(start) && !Number.isNaN(end)) {
    start = Math.max(0, totalSize - end);
    end = totalSize - 1;
  } else {
    if (Number.isNaN(start)) return null;
    if (Number.isNaN(end) || end >= totalSize) end = totalSize - 1;
  }
  if (start < 0 || start > end || start >= totalSize) return null;
  return { start, end };
}

function setPdfExposureHeaders(res: ServerResponse) {
  res.setHeader(
    "Access-Control-Expose-Headers",
    "Accept-Ranges, Content-Range, Content-Length, Content-Type"
  );
  res.setHeader("Accept-Ranges", "bytes");
}

function serveLocalPdf(
  req: IncomingMessage,
  res: ServerResponse,
  bookId: string,
  filePath: string,
  isDownload: boolean
): void {
  const stat = fs.statSync(filePath);
  const totalSize = stat.size;
  const disposition = isDownload ? "attachment" : "inline";
  const fileName = makeDownloadFilename(bookId);

  res.setHeader("Content-Type", "application/pdf");
  setPdfExposureHeaders(res);
  res.setHeader("Content-Disposition", `${disposition}; filename="${fileName}"`);
  res.setHeader("Cache-Control", "public, max-age=86400");

  const range = parseByteRange(req.headers.range, totalSize);
  if (range) {
    res.statusCode = 206;
    res.setHeader("Content-Range", `bytes ${range.start}-${range.end}/${totalSize}`);
    res.setHeader("Content-Length", String(range.end - range.start + 1));
    fs.createReadStream(filePath, { start: range.start, end: range.end }).pipe(res);
    return;
  }

  res.statusCode = 200;
  res.setHeader("Content-Length", String(totalSize));
  fs.createReadStream(filePath).pipe(res);
}

export async function handleBookFileRequest(
  req: IncomingMessage,
  res: ServerResponse,
  bookId: string,
  mode: string,
  isDownload = false
): Promise<void> {
  const cleanId = bookId.trim();
  if (!cleanId || !/^[a-zA-Z0-9._-]+$/.test(cleanId)) {
    writeJson(res, 404, { error: "Publication not found." });
    return;
  }

  // 1. Check user-uploaded local PDFs first
  const userBook = findUserBookById(cleanId);
  if (userBook) {
    const localPath = getUserBookPdfPath(userBook.id);
    if (!localPath) {
      writeJson(res, 404, { error: "File not found." });
      return;
    }

    if (mode === "meta") {
      const encId = encodeURIComponent(userBook.id);
      writeJson(res, 200, {
        id: userBook.id,
        title: userBook.title,
        author: userBook.author,
        year: userBook.year,
        language: userBook.language,
        description: "",
        pdfAvailable: true,
        textAvailable: false,
        pdfUrl: `/api/book-file?id=${encId}&mode=pdf`,
        downloadUrl: `/api/book-file?id=${encId}&mode=pdf&download=1`,
        textUrl: null,
        coverUrl: `/api/book-file?id=${encId}&mode=cover`,
        isUserUploaded: true,
      });
      return;
    }

    if (mode === "pdf") {
      serveLocalPdf(req, res, userBook.id, localPath, isDownload);
      return;
    }

    if (mode === "cover") {
      res.statusCode = 404;
      res.end();
      return;
    }

    if (mode === "text") {
      writeJson(res, 404, { error: "Text view is not available for this PDF." });
      return;
    }

    writeJson(res, 400, { error: "Invalid mode." });
    return;
  }

  // 1b. Check unavailable/paid reference catalog books (real cover + meta only)
  const refBook = REF_BOOKS_BY_ID.get(cleanId);
  if (refBook) {
    const encId = encodeURIComponent(refBook.id);
    if (mode === "cover") {
      const cover = await resolveReferenceCover(refBook);
      res.statusCode = 200;
      res.setHeader("Content-Type", cover.contentType);
      res.setHeader(
        "Cache-Control",
        cover.contentType.includes("svg")
          ? "public, max-age=21600"
          : "public, max-age=2592000, immutable"
      );
      res.end(cover.buf);
      return;
    }
    if (mode === "meta") {
      writeJson(res, 200, {
        id: refBook.id,
        title: refBook.title,
        author: refBook.author,
        year: refBook.year,
        language: refBook.language,
        description: "",
        pdfAvailable: false,
        textAvailable: false,
        pdfUrl: null,
        downloadUrl: null,
        textUrl: null,
        coverUrl: `/api/book-file?id=${encId}&mode=cover`,
        available: false,
        availabilityNote: refBook.availabilityNote || "غير متوفر",
        isUserUploaded: false,
      });
      return;
    }
    writeJson(res, 404, { error: "غير متوفر" });
    return;
  }

  // 1c. Check dynamically discovered live-search books (real cover + meta only)
  const dynBook = getDynamicBookById(cleanId);
  if (dynBook) {
    const encId = encodeURIComponent(dynBook.id);
    if (mode === "cover") {
      const cover = await resolveDynamicCover(dynBook);
      res.statusCode = 200;
      res.setHeader("Content-Type", cover.contentType);
      res.setHeader(
        "Cache-Control",
        cover.contentType.includes("svg")
          ? "public, max-age=21600"
          : "public, max-age=2592000, immutable"
      );
      res.end(cover.buf);
      return;
    }
    if (mode === "meta") {
      writeJson(res, 200, {
        id: dynBook.id,
        title: dynBook.title,
        author: dynBook.author,
        year: dynBook.year,
        language: dynBook.language,
        description: "",
        pdfAvailable: false,
        textAvailable: false,
        pdfUrl: null,
        downloadUrl: null,
        textUrl: null,
        coverUrl: `/api/book-file?id=${encId}&mode=cover`,
        available: false,
        availabilityNote: dynBook.availabilityNote || "غير متوفر",
        isUserUploaded: false,
      });
      return;
    }
    writeJson(res, 404, { error: "غير متوفر" });
    return;
  }

  // 2. Built-in Athary Library item (books, magazines, newspapers, comics)
  const item = getCatalogItemById(cleanId);
  if (!item) {
    writeJson(res, 404, { error: "Publication not found." });
    return;
  }

  const encId = encodeURIComponent(item.id);

  if (mode === "cover") {
    try {
      const upstream = await fetch(
        `https://archive.org/services/img/${encodeURIComponent(item.archiveId)}`,
        { headers: { "User-Agent": UA } }
      );
      if (!upstream.ok || !upstream.body) {
        res.statusCode = 404;
        res.end();
        return;
      }
      const contentType = upstream.headers.get("content-type") || "image/jpeg";
      res.statusCode = 200;
      res.setHeader("Content-Type", contentType);
      res.setHeader("Cache-Control", "public, max-age=604800");
      const arrayBuf = await upstream.arrayBuffer();
      res.end(Buffer.from(arrayBuf));
      return;
    } catch {
      res.statusCode = 404;
      res.end();
      return;
    }
  }

  const meta = await fetchUpstreamMeta(item.archiveId);
  const files = meta?.files ?? [];
  const pdfFile = pickBestPdfFile(files);
  const textFile = pickBestTextFile(files);

  if (mode === "meta") {
    const rawDesc = meta?.metadata?.description;
    const rawJoined = Array.isArray(rawDesc)
      ? rawDesc.join(" ")
      : typeof rawDesc === "string"
        ? rawDesc
        : "";
    const description = scrubExternalMentions(rawJoined).slice(0, 500);

    writeJson(res, 200, {
      id: item.id,
      title: item.title,
      author: item.author,
      year: item.year,
      language: item.language,
      description,
      pdfAvailable: Boolean(pdfFile),
      textAvailable: Boolean(textFile),
      pdfUrl: pdfFile ? `/api/book-file?id=${encId}&mode=pdf` : null,
      downloadUrl: pdfFile ? `/api/book-file?id=${encId}&mode=pdf&download=1` : null,
      textUrl: textFile ? `/api/book-file?id=${encId}&mode=text` : null,
      coverUrl: `/api/book-file?id=${encId}&mode=cover`,
      isUserUploaded: false,
    });
    return;
  }

  if (mode === "text") {
    if (!textFile) {
      writeJson(res, 404, {
        error: "Text view is not available for this item. Please open Pages view.",
      });
      return;
    }
    try {
      const upstreamUrl = `https://archive.org/download/${encodeURIComponent(
        item.archiveId
      )}/${encodeArchivePath(textFile)}`;
      const upstream = await fetch(upstreamUrl, {
        headers: {
          "User-Agent": UA,
          Range: "bytes=0-300000",
        },
      });
      if (!upstream.ok && upstream.status !== 206) {
        writeJson(res, 502, { error: "Could not load text right now." });
        return;
      }
      const rawText = await upstream.text();
      const cleanedText = rawText
        .replace(
          /^\s*This is a digital copy of a book[\s\S]{0,1200}?(?=\n\s*\n\s*[A-Z0-9])/i,
          ""
        )
        .trim();
      writeJson(res, 200, {
        id: item.id,
        title: item.title,
        text: cleanedText.slice(0, 260_000),
        truncated: cleanedText.length > 260_000 || upstream.status === 206,
      });
      return;
    } catch {
      writeJson(res, 502, { error: "Failed to load text." });
      return;
    }
  }

  if (mode === "pdf") {
    if (!pdfFile) {
      writeJson(res, 404, { error: "PDF is not available for this item." });
      return;
    }

    const abortController = new AbortController();
    let clientClosed = false;
    const onResClose = () => {
      if (!res.writableEnded) {
        clientClosed = true;
        abortController.abort();
      }
    };
    res.on("close", onResClose);

    try {
      const upstreamUrl = `https://archive.org/download/${encodeURIComponent(
        item.archiveId
      )}/${encodeArchivePath(pdfFile)}`;
      const reqHeaders: Record<string, string> = { "User-Agent": UA };
      if (
        !isDownload &&
        typeof req.headers.range === "string" &&
        /^bytes=\d*-\d*$/i.test(req.headers.range.trim())
      ) {
        reqHeaders.Range = req.headers.range.trim();
      }

      let upstream: Response | null = null;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const candidate = await fetch(upstreamUrl, {
            headers: reqHeaders,
            signal: abortController.signal,
          });
          if ((candidate.ok || candidate.status === 206) && candidate.body) {
            upstream = candidate;
            break;
          }
          if (candidate.status >= 500 || candidate.status === 429) {
            await new Promise((r) => setTimeout(r, 350));
            continue;
          }
          upstream = candidate;
          break;
        } catch (fetchErr) {
          if (clientClosed || abortController.signal.aborted) return;
          if (attempt === 0) {
            await new Promise((r) => setTimeout(r, 350));
            continue;
          }
          throw fetchErr;
        }
      }

      if (!upstream || (!upstream.ok && upstream.status !== 206) || !upstream.body) {
        if (!clientClosed && !res.headersSent && !res.writableEnded) {
          writeJson(res, 502, { error: "Could not load PDF right now." });
        }
        return;
      }

      const fileName = makeDownloadFilename(item.id);
      const disposition = isDownload ? "attachment" : "inline";

      if (!res.headersSent && !res.writableEnded && !clientClosed) {
        res.statusCode = upstream.status === 206 ? 206 : 200;
        res.setHeader("Content-Type", "application/pdf");
        setPdfExposureHeaders(res);
        res.setHeader("Content-Disposition", `${disposition}; filename="${fileName}"`);
        const contentLen = upstream.headers.get("content-length");
        if (contentLen) res.setHeader("Content-Length", contentLen);
        const contentRange = upstream.headers.get("content-range");
        if (contentRange) res.setHeader("Content-Range", contentRange);
        res.setHeader("Cache-Control", "public, max-age=86400");
      }

      const reader = upstream.body.getReader();
      try {
        while (true) {
          if (clientClosed || res.destroyed || res.writableEnded) {
            await reader.cancel().catch(() => {});
            break;
          }
          const { done, value } = await reader.read();
          if (done || clientClosed || res.destroyed || res.writableEnded) break;
          if (value) {
            const canContinue = res.write(Buffer.from(value));
            if (!canContinue) {
              await new Promise<void>((resolve) => {
                const finish = () => {
                  res.off("drain", finish);
                  res.off("close", finish);
                  resolve();
                };
                res.once("drain", finish);
                res.once("close", finish);
              });
            }
          }
        }
      } finally {
        reader.releaseLock();
      }
      if (!clientClosed && !res.destroyed && !res.writableEnded) res.end();
      return;
    } catch {
      if (!clientClosed && !res.headersSent && !res.writableEnded) {
        writeJson(res, 502, { error: "Failed to stream PDF file." });
      } else if (!res.writableEnded && !res.destroyed) {
        res.end();
      }
      return;
    } finally {
      res.off("close", onResClose);
    }
  }

  writeJson(res, 400, { error: "Invalid mode." });
}

const EXCERPT_CACHE = new Map<string, { text: string; expiresAt: number }>();

/**
 * Fetches a clean text excerpt for a built-in library item strictly on the server
 * to ground "Ask inside this book" answers without exposing external URLs.
 */
export async function fetchBookExcerptById(
  id: string,
  pageHint?: number
): Promise<{ title: string; author: string; excerpt: string } | null> {
  const item = getCatalogItemById(id);
  if (!item) return null;

  const meta = await fetchUpstreamMeta(item.archiveId);
  const rawDesc = meta?.metadata?.description;
  const desc = scrubExternalMentions(
    Array.isArray(rawDesc)
      ? rawDesc.join(" ")
      : typeof rawDesc === "string"
        ? rawDesc
        : ""
  ).slice(0, 800);

  let fullText = "";
  const cached = EXCERPT_CACHE.get(item.id);
  if (cached && cached.expiresAt > Date.now()) {
    fullText = cached.text;
  } else {
    const textFile = pickBestTextFile(meta?.files ?? []);
    if (textFile) {
      try {
        const upstreamUrl = `https://archive.org/download/${encodeURIComponent(
          item.archiveId
        )}/${encodeArchivePath(textFile)}`;
        const upstream = await fetch(upstreamUrl, {
          headers: { "User-Agent": UA, Range: "bytes=0-180000" },
        });
        if (upstream.ok || upstream.status === 206) {
          fullText = scrubExternalMentions(await upstream.text()).slice(0, 120_000);
          EXCERPT_CACHE.set(item.id, {
            text: fullText,
            expiresAt: Date.now() + 30 * 60 * 1000,
          });
        }
      } catch {
        // Fallback to description only
      }
    }
  }

  let excerpt = "";
  if (fullText) {
    if (pageHint && pageHint > 1) {
      const approxIdx = Math.min(
        Math.max(0, fullText.length - 3500),
        (pageHint - 1) * 1800
      );
      excerpt = fullText.slice(approxIdx, approxIdx + 3200);
    } else {
      excerpt = fullText.slice(0, 3200);
    }
  }

  const combined = [desc ? `نبذة الكتاب: ${desc}` : "", excerpt]
    .filter(Boolean)
    .join("\n\n")
    .trim();

  if (!combined) return null;
  return {
    title: item.title,
    author: item.author,
    excerpt: combined.slice(0, 3800),
  };
}

