import type { MatchedLibraryBook } from "../src/types/chat.ts";
import { EGYPTOLOGY_FREE_BOOKS } from "./egyptBooks.ts";
import {
  EGYPT_ALL_HISTORY_BOOKS,
  EGYPT_ALL_HISTORY_MAGAZINES,
} from "./egyptAllHistoryBooks.ts";
import { EGYPT_EXTRA_BOOKS } from "./egyptExtraBooks.ts";
import {
  EGYPT_COMICS,
  EGYPT_MAGAZINES,
  EGYPT_NEWSPAPERS,
  type PublicationKind,
} from "./egyptPublications.ts";
import {
  EGYPT_VISUAL_CATALOG,
  type EgyptCatalogEntry,
} from "./egyptCatalog.ts";
import {
  extractSearchTokens,
  normalizeEgyptianText,
} from "./egyptNormalizer.ts";
import { readUserBooks, normalizePublicationKind } from "./userBooksStore.ts";

interface SearchableBook {
  meta: MatchedLibraryBook;
  normTitle: string;
  normAuthor: string;
}

let cachedIndex: SearchableBook[] | null = null;
let cachedUserCount = -1;

function makeBookUrls(id: string) {
  const enc = encodeURIComponent(id);
  return {
    coverUrl: `/api/book-file?id=${enc}&mode=cover`,
    pdfUrl: `/api/book-file?id=${enc}&mode=pdf`,
    downloadUrl: `/api/book-file?id=${enc}&mode=pdf&download=1`,
  };
}

function getSearchableBooks(): SearchableBook[] {
  const userBooks = readUserBooks();
  if (cachedIndex && cachedUserCount === userBooks.length) {
    return cachedIndex;
  }

  const list: SearchableBook[] = [];

  const push = (item: {
    id: string;
    title: string;
    author?: string;
    year?: string;
    language: "ar" | "en" | "fr";
    kind: PublicationKind;
  }) => {
    const cleanAuthor =
      item.author && item.author.toLowerCase() !== "author" ? item.author : "";
    const meta: MatchedLibraryBook = {
      id: item.id,
      title: item.title,
      ...(cleanAuthor ? { author: cleanAuthor } : {}),
      ...(item.year ? { year: item.year } : {}),
      language: item.language,
      kind: item.kind,
      ...makeBookUrls(item.id),
    };
    list.push({
      meta,
      normTitle: normalizeEgyptianText(item.title),
      normAuthor: normalizeEgyptianText(cleanAuthor),
    });
  };

  for (const b of userBooks) {
    push({
      id: b.id,
      title: b.title,
      author: b.author,
      year: b.year,
      language: b.language,
      kind: normalizePublicationKind(b.kind),
    });
  }
  for (const b of EGYPT_ALL_HISTORY_BOOKS) push(b);
  for (const b of EGYPT_EXTRA_BOOKS) push(b);
  for (const b of EGYPTOLOGY_FREE_BOOKS) {
    push({ ...b, kind: "book" });
  }
  for (const m of EGYPT_ALL_HISTORY_MAGAZINES) push(m);
  for (const m of EGYPT_MAGAZINES) push(m);
  for (const n of EGYPT_NEWSPAPERS) push(n);
  for (const c of EGYPT_COMICS) push(c);

  cachedIndex = list;
  cachedUserCount = userBooks.length;
  return list;
}

export interface LibraryRagResult {
  matchedBooks: MatchedLibraryBook[];
  matchedEntries: EgyptCatalogEntry[];
  contextText: string;
}

export function buildLibraryRagContext(
  rawQuery: string,
  options?: { maxBooks?: number; maxEntries?: number }
): LibraryRagResult {
  const maxBooks = options?.maxBooks ?? 4;
  const maxEntries = options?.maxEntries ?? 6;
  const tokens = extractSearchTokens(rawQuery);
  const fullNorm = normalizeEgyptianText(rawQuery);

  if (tokens.length === 0 && fullNorm.length < 3) {
    return { matchedBooks: [], matchedEntries: [], contextText: "" };
  }

  // 1. Score all books, magazines, newspapers & comics
  const allBooks = getSearchableBooks();
  const scoredBooks: Array<{ item: SearchableBook; score: number }> = [];

  for (const entry of allBooks) {
    let score = 0;
    if (fullNorm.length >= 4 && entry.normTitle.includes(fullNorm)) {
      score += 55;
    }

    let tokenHits = 0;
    for (const tok of tokens) {
      if (tok.length < 2) continue;
      if (entry.normTitle.includes(tok)) {
        tokenHits += 1;
        score += tok.length >= 5 ? 16 : tok.length >= 3 ? 11 : 5;
      } else if (entry.normAuthor && entry.normAuthor.includes(tok)) {
        tokenHits += 1;
        score += 9;
      }
    }

    if (tokenHits >= 2) {
      score += tokenHits * 7;
    }
    if (entry.meta.kind === "book") score += 2;

    if (score >= 16) {
      scoredBooks.push({ item: entry, score });
    }
  }

  scoredBooks.sort((a, b) => b.score - a.score);
  const matchedBooks: MatchedLibraryBook[] = [];
  const seenTitles = new Set<string>();
  for (const s of scoredBooks) {
    const key = s.item.normTitle.slice(0, 40);
    if (seenTitles.has(key)) continue;
    seenTitles.add(key);
    matchedBooks.push(s.item.meta);
    if (matchedBooks.length >= maxBooks) break;
  }

  // 2. Score all 6,586+ Archive Info entries using normalized Arabic/English matching
  const scoredEntries: Array<{ entry: EgyptCatalogEntry; score: number }> = [];
  for (const entry of EGYPT_VISUAL_CATALOG) {
    const arNorm = normalizeEgyptianText(entry.ar);
    const enNorm = normalizeEgyptianText(entry.en);
    const eraNorm = entry.era ? normalizeEgyptianText(entry.era) : "";
    let score = 0;

    if (fullNorm.length >= 3 && (arNorm === fullNorm || enNorm === fullNorm)) {
      score += 110;
    } else if (
      (arNorm.length >= 3 && fullNorm.includes(arNorm)) ||
      (enNorm.length >= 4 && fullNorm.includes(enNorm))
    ) {
      score += 75 + Math.min(20, arNorm.length);
    } else {
      let hits = 0;
      for (const tok of tokens) {
        if (tok.length < 3) continue;
        if (arNorm.includes(tok) || enNorm.includes(tok)) {
          hits += 1;
          score += tok.length >= 5 ? 18 : 12;
        } else if (eraNorm && eraNorm.includes(tok)) {
          score += 5;
        }
      }
      if (hits >= 2) score += hits * 8;
    }

    if (score >= 22) {
      scoredEntries.push({ entry, score });
    }
  }

  scoredEntries.sort((a, b) => b.score - a.score);
  const matchedEntries = scoredEntries.slice(0, maxEntries).map((s) => s.entry);

  if (matchedBooks.length === 0 && matchedEntries.length === 0) {
    return { matchedBooks: [], matchedEntries: [], contextText: "" };
  }

  const lines: string[] = [
    "### سياق داخلي من مكتبة وأرشيف أثري AI (استخدمه كمراجع موثوقة عند الصلة — لا تذكر أي مواقع خارجية أبداً)",
  ];

  if (matchedEntries.length > 0) {
    lines.push("#### مدخلات أرشيفية مطابقة:");
    for (const e of matchedEntries) {
      lines.push(
        `- ${e.ar} (${e.en})${e.era ? ` — الحقبة: ${e.era}` : ""} [wikiTitle للصور: ${e.wikiTitle}]`
      );
    }
  }

  if (matchedBooks.length > 0) {
    lines.push("#### كتب ودوريات متاحة مباشرة داخل مكتبة أثري AI:");
    for (const b of matchedBooks) {
      lines.push(
        `- "${b.title}"${b.author ? ` — تأليف: ${b.author}` : ""}${b.year ? ` (${b.year})` : ""} [متاح للقراءة والتحميل داخل التطبيق]`
      );
    }
    lines.push(
      "- يمكنك الاستشهاد بعناوين هذه الكتب بشكل طبيعي في شرحك عندما تضيف قيمة للسؤال (لا تذكر روابط خارجية أو أسماء مواقع)."
    );
  }

  return {
    matchedBooks,
    matchedEntries,
    contextText: lines.join("\n"),
  };
}
