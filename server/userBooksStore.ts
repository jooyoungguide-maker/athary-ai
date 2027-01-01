import fs from "fs";
import path from "path";
import crypto from "crypto";
import { EGYPTOLOGY_FREE_BOOKS, type EgyptologyBook } from "./egyptBooks.ts";
import {
  EGYPT_ALL_HISTORY_BOOKS,
  EGYPT_ALL_HISTORY_MAGAZINES,
} from "./egyptAllHistoryBooks.ts";
import { EGYPT_EXTRA_BOOKS } from "./egyptExtraBooks.ts";
import {
  EGYPT_COMICS,
  EGYPT_MAGAZINES,
  EGYPT_NEWSPAPERS,
  type EgyptPublication,
  type PublicationKind,
} from "./egyptPublications.ts";
import {
  EGYPT_REFERENCE_BOOKS,
  type EgyptReferenceBook,
} from "./egyptReferenceCatalog.ts";
import {
  type DynamicBookEntry,
  isBlockedReligiousBook,
  normalizeBookText,
  scoreBookMatch,
  searchLiveBooks,
} from "./liveBookSearch.ts";

export interface UserBookRecord {
  id: string;
  title: string;
  author: string;
  year?: string;
  language: "ar" | "en" | "fr";
  kind?: PublicationKind;
  fileName: string;
  sizeBytes: number;
  createdAt: string;
  isUserUploaded: true;
}

/**
 * Clean public publication shape sent to the browser.
 * Intentionally omits any external source URL, archive identifier, or provider name.
 */
export interface PublicBook {
  id: string;
  title: string;
  author: string;
  year?: string;
  language: "ar" | "en" | "fr";
  kind: PublicationKind;
  coverUrl: string;
  pdfUrl: string;
  downloadUrl: string;
  available?: boolean;
  availabilityNote?: string;
  isUserUploaded?: boolean;
  sizeBytes?: number;
}

const MAX_UPLOAD_BYTES = 45 * 1024 * 1024; // 45 MB cap
const DATA_DIR = path.resolve(process.cwd(), "data");
const BOOKS_DIR = path.join(DATA_DIR, "books");
const INDEX_FILE = path.join(DATA_DIR, "athary-user-books.json");

function ensureDirs(): boolean {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs.existsSync(BOOKS_DIR)) fs.mkdirSync(BOOKS_DIR, { recursive: true });
    return true;
  } catch {
    return false;
  }
}

function cleanText(raw: unknown, maxLen: number): string {
  if (typeof raw !== "string") return "";
  return raw.replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim().slice(0, maxLen);
}

function cleanAuthor(raw: string): string {
  const trimmed = cleanText(raw, 140);
  if (!trimmed || trimmed.toLowerCase() === "author") return "";
  return trimmed;
}

export function normalizeBookLanguage(raw: unknown): "ar" | "en" | "fr" {
  if (raw === "ar" || raw === "en" || raw === "fr") return raw;
  return "ar";
}

export function normalizePublicationKind(raw: unknown): PublicationKind {
  if (raw === "magazine" || raw === "newspaper" || raw === "comic") return raw;
  return "book";
}

export function readUserBooks(): UserBookRecord[] {
  try {
    if (!fs.existsSync(INDEX_FILE)) return [];
    const raw = fs.readFileSync(INDEX_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (b): b is UserBookRecord =>
        Boolean(b && typeof b.id === "string" && typeof b.title === "string")
    );
  } catch {
    return [];
  }
}

function writeUserBooks(records: UserBookRecord[]): void {
  ensureDirs();
  fs.writeFileSync(INDEX_FILE, JSON.stringify(records, null, 2), "utf8");
}

export function findUserBookById(id: string): UserBookRecord | null {
  if (!/^ub-[a-zA-Z0-9_-]{6,40}$/.test(id)) return null;
  const list = readUserBooks();
  return list.find((b) => b.id === id) ?? null;
}

export function getUserBookPdfPath(id: string): string | null {
  if (!/^ub-[a-zA-Z0-9_-]{6,40}$/.test(id)) return null;
  const resolved = path.resolve(BOOKS_DIR, `${id}.pdf`);
  if (!resolved.startsWith(BOOKS_DIR + path.sep)) return null;
  if (!fs.existsSync(resolved)) return null;
  return resolved;
}

export function saveUserBook(input: {
  title: string;
  author: string;
  year?: string;
  language: "ar" | "en" | "fr";
  kind?: PublicationKind;
  fileName: string;
  pdfBuffer: Buffer;
}): UserBookRecord {
  const title = cleanText(input.title, 200);
  if (title.length < 2) {
    throw new Error("Please enter a valid book title.");
  }

  if (!input.pdfBuffer || input.pdfBuffer.length < 10) {
    throw new Error("PDF file is empty or unreadable.");
  }
  if (input.pdfBuffer.length > MAX_UPLOAD_BYTES) {
    throw new Error("PDF file exceeds the 45 MB limit.");
  }

  const header = input.pdfBuffer.subarray(0, 8).toString("latin1");
  if (!header.includes("%PDF-")) {
    throw new Error("Only valid PDF files are supported.");
  }

  if (!ensureDirs()) {
    throw new Error("Storage is currently unavailable on this host.");
  }

  const randomSuffix = crypto.randomBytes(6).toString("hex");
  const id = `ub-${Date.now().toString(36)}-${randomSuffix}`;
  const filePath = path.join(BOOKS_DIR, `${id}.pdf`);
  fs.writeFileSync(filePath, input.pdfBuffer);

  const safeYear = cleanText(input.year ?? "", 12).replace(/[^0-9-]/g, "");
  const safeFileName = cleanText(input.fileName, 120).replace(
    /[^a-zA-Z0-9._\-\u0600-\u06FF ]/g,
    "_"
  );

  const record: UserBookRecord = {
    id,
    title,
    author: cleanAuthor(input.author) || "Community Contributor",
    ...(safeYear ? { year: safeYear } : {}),
    language: normalizeBookLanguage(input.language),
    kind: normalizePublicationKind(input.kind),
    fileName: safeFileName.endsWith(".pdf") ? safeFileName : `${id}.pdf`,
    sizeBytes: input.pdfBuffer.length,
    createdAt: new Date().toISOString(),
    isUserUploaded: true,
  };

  const existing = readUserBooks();
  writeUserBooks([record, ...existing]);
  return record;
}

export function toPublicBookFromUser(b: UserBookRecord): PublicBook {
  const encId = encodeURIComponent(b.id);
  return {
    id: b.id,
    title: b.title,
    author: b.author,
    ...(b.year ? { year: b.year } : {}),
    language: b.language,
    kind: normalizePublicationKind(b.kind),
    coverUrl: `/api/book-file?id=${encId}&mode=cover`,
    pdfUrl: `/api/book-file?id=${encId}&mode=pdf`,
    downloadUrl: `/api/book-file?id=${encId}&mode=pdf&download=1`,
    isUserUploaded: true,
    sizeBytes: b.sizeBytes,
  };
}

export function toPublicBookFromCatalog(b: EgyptologyBook): PublicBook {
  const encId = encodeURIComponent(b.id);
  const author = cleanAuthor(b.author);
  return {
    id: b.id,
    title: b.title,
    author,
    ...(b.year ? { year: b.year } : {}),
    language: b.language,
    kind: "book",
    coverUrl: `/api/book-file?id=${encId}&mode=cover`,
    pdfUrl: `/api/book-file?id=${encId}&mode=pdf`,
    downloadUrl: `/api/book-file?id=${encId}&mode=pdf&download=1`,
  };
}

export function toPublicBookFromPublication(p: {
  id: string;
  title: string;
  author?: string;
  year?: string;
  language: "ar" | "en" | "fr";
  kind: PublicationKind;
}): PublicBook {
  const encId = encodeURIComponent(p.id);
  const author = cleanAuthor(p.author ?? "");
  return {
    id: p.id,
    title: p.title,
    author,
    ...(p.year ? { year: p.year } : {}),
    language: p.language,
    kind: p.kind,
    coverUrl: `/api/book-file?id=${encId}&mode=cover`,
    pdfUrl: `/api/book-file?id=${encId}&mode=pdf`,
    downloadUrl: `/api/book-file?id=${encId}&mode=pdf&download=1`,
  };
}

export function toPublicBookFromReference(b: EgyptReferenceBook): PublicBook {
  const encId = encodeURIComponent(b.id);
  return {
    id: b.id,
    title: b.title,
    author: cleanAuthor(b.author),
    ...(b.year ? { year: b.year } : {}),
    language: b.language,
    kind: "book",
    coverUrl: `/api/book-file?id=${encId}&mode=cover`,
    pdfUrl: "",
    downloadUrl: "",
    available: false,
    availabilityNote: b.availabilityNote || "غير متوفر",
  };
}

export function toPublicBookFromDynamic(b: DynamicBookEntry): PublicBook {
  const encId = encodeURIComponent(b.id);
  return {
    id: b.id,
    title: b.title,
    author: cleanAuthor(b.author),
    ...(b.year ? { year: b.year } : {}),
    language: b.language,
    kind: "book",
    coverUrl: `/api/book-file?id=${encId}&mode=cover`,
    pdfUrl: "",
    downloadUrl: "",
    available: false,
    availabilityNote: b.availabilityNote || "غير متوفر",
  };
}

export function getPublicationCounts() {
  const userBooks = readUserBooks();
  const countUser = (kind: PublicationKind) =>
    userBooks.filter((b) => normalizePublicationKind(b.kind) === kind).length;

  return {
    books:
      EGYPTOLOGY_FREE_BOOKS.length +
      EGYPT_ALL_HISTORY_BOOKS.length +
      EGYPT_EXTRA_BOOKS.length +
      EGYPT_REFERENCE_BOOKS.length +
      countUser("book"),
    magazines:
      EGYPT_MAGAZINES.length +
      EGYPT_ALL_HISTORY_MAGAZINES.length +
      countUser("magazine"),
    newspapers: EGYPT_NEWSPAPERS.length + countUser("newspaper"),
    comics: EGYPT_COMICS.length + countUser("comic"),
  };
}

export function getTotalPublicBooksCount(): number {
  const c = getPublicationCounts();
  return c.books;
}

export function queryPublicBooks(
  query: string,
  lang?: string,
  kind: PublicationKind = "book"
): PublicBook[] {
  const userBooks = readUserBooks()
    .filter((b) => normalizePublicationKind(b.kind) === kind)
    .map(toPublicBookFromUser);

  const builtIn =
    kind === "magazine"
      ? [...EGYPT_ALL_HISTORY_MAGAZINES, ...EGYPT_MAGAZINES].map(
          toPublicBookFromPublication
        )
      : kind === "newspaper"
        ? EGYPT_NEWSPAPERS.map(toPublicBookFromPublication)
        : kind === "comic"
          ? EGYPT_COMICS.map(toPublicBookFromPublication)
          : [
              ...EGYPT_REFERENCE_BOOKS.slice(0, 3).map(toPublicBookFromReference),
              ...EGYPT_ALL_HISTORY_BOOKS.map(toPublicBookFromPublication),
              ...EGYPT_EXTRA_BOOKS.map(toPublicBookFromPublication),
              ...EGYPTOLOGY_FREE_BOOKS.map(toPublicBookFromCatalog),
              ...EGYPT_REFERENCE_BOOKS.slice(3).map(toPublicBookFromReference),
            ];

  const allItems = [...userBooks, ...builtIn];

  const q = query.trim();
  if (!q) {
    return allItems.filter(
      (item) => !lang || lang === "all" || item.language === lang
    );
  }
  if (kind === "book" && isBlockedReligiousBook(q)) {
    return [];
  }

  const scored: Array<{ item: PublicBook; score: number }> = [];
  for (const item of allItems) {
    if (lang && lang !== "all" && item.language !== lang) continue;
    const score = scoreBookMatch(q, item.title, item.author, item.year);
    if (score > 0) {
      scored.push({ item, score });
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    // Prefer readable books on exact score ties
    const aAvail = a.item.available === false ? 0 : 1;
    const bAvail = b.item.available === false ? 0 : 1;
    return bAvail - aAvail;
  });

  return scored.map((s) => s.item);
}

export async function queryPublicBooksWithLive(
  query: string,
  lang?: string,
  kind: PublicationKind = "book"
): Promise<PublicBook[]> {
  const local = queryPublicBooks(query, lang, kind);
  const q = query.trim();

  if (kind !== "book" || q.length < 2 || isBlockedReligiousBook(q)) {
    return local;
  }

  const liveEntries = await searchLiveBooks(q, lang);
  if (liveEntries.length === 0) return local;

  const seenTitles = new Set<string>(
    local.map((b) => normalizeBookText(b.title))
  );

  const appended: PublicBook[] = [];
  for (const entry of liveEntries) {
    const normTitle = normalizeBookText(entry.title);
    if (!normTitle || seenTitles.has(normTitle)) continue;
    seenTitles.add(normTitle);
    appended.push(toPublicBookFromDynamic(entry));
  }

  return [...local, ...appended];
}

export { MAX_UPLOAD_BYTES };
