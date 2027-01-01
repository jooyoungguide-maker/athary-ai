import crypto from "crypto";

export interface DynamicBookEntry {
  id: string;
  title: string;
  author: string;
  year?: string;
  language: "ar" | "en" | "fr";
  remoteCoverUrl: string;
  isbn?: string;
  available: false;
  availabilityNote: string;
}

const UA = "AtharyReader/1.0";
const QUERY_CACHE_TTL_MS = 30 * 60 * 1000;
const MAX_DYNAMIC_ENTRIES = 2500;
const MAX_QUERY_CACHE_ENTRIES = 200;

const DYNAMIC_BOOKS_BY_ID = new Map<string, DynamicBookEntry>();
const QUERY_CACHE = new Map<
  string,
  { expiresAt: number; entries: DynamicBookEntry[] }
>();

/**
 * Normalizes Arabic & Latin text for forgiving book search:
 * - Removes Arabic tashkeel / tatweel
 * - Unifies alef forms (أ إ آ ٱ -> ا), ya (ى -> ي), ta marbuta (ة -> ه), hamza variants
 * - Strips punctuation and collapses whitespace
 */
export function normalizeBookText(raw: string): string {
  return (raw || "")
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const ARABIC_RE = /[\u0600-\u06FF]/;

/**
 * Strict blacklist rejecting religious scriptures, tafsir, hadith, fiqh,
 * fatwas, and modern sectarian works while allowing Ancient Egyptian religion & history.
 */
const BLOCKED_RELIGIOUS_PATTERNS: RegExp[] = [
  /(?:^|\s)(?:ال)?مصحف(?:\s|$)/,
  /(?:^|\s)(?:ال)?قران(?:\s|$)/,
  /(?:^|\s)(?:ال)?قراان(?:\s|$)/,
  /(?:^|\s)(?:ال)?قرءان(?:\s|$)/,
  /\bquran\b|\bqor'?an\b|\bkoran\b|\bmushaf\b/,
  /(?:^|\s)(?:ال)?تجويد(?:\s|$)/,
  /(?:^|\s)احكام\s+التجويد(?:\s|$)/,
  /(?:^|\s)(?:ال)?قراءات\s+(?:السبع|العشر|القرانيه)/,
  /(?:^|\s)تفسير\s+(?:القران|ابن\s+كثير|الطبري|القرطبي|الجلالين|السعدي|البغوي|الشعراوي)/,
  /(?:^|\s)صحيح\s+(?:البخاري|مسلم)(?:\s|$)/,
  /(?:^|\s)سنن\s+(?:ابي\s+داود|الترمذي|النسائي|ابن\s+ماجه)(?:\s|$)/,
  /(?:^|\s)رياض\s+الصالحين(?:\s|$)/,
  /(?:^|\s)الاربعون\s+النوويه(?:\s|$)/,
  /(?:^|\s)الحديث\s+النبوي|احاديث\s+نبويه|مسند\s+احمد/,
  /(?:^|\s)(?:ال)?سيره\s+(?:ال)?نبويه(?:\s|$)/,
  /(?:^|\s)فقه\s+(?:السنه|العبادات|المعاملات|الصلاه|الزكاه|الصيام|الحج|الاسلامي)/,
  /(?:^|\s)اصول\s+الفقه(?:\s|$)/,
  /(?:^|\s)(?:ال)?فتاوي(?:\s|$)|فتاوى/,
  /(?:^|\s)عقيده\s+(?:اهل\s+السنه|اسلاميه|التوحيد|الواسطيه|الطحاويه)/,
  /(?:^|\s)التربيه\s+الجهاديه|الجهاد\s+في\s+سبيل/,
  /(?:^|\s)(?:ال)?انجيل(?:\s|$)|(?:^|\s)(?:ال)?توراه(?:\s|$)|(?:^|\s)(?:ال)?زبور(?:\s|$)/,
  /(?:^|\s)العهد\s+(?:القديم|الجديد)(?:\s|$)/,
  /\bholy\s+bible\b|\bnew\s+testament\b|\bold\s+testament\b|\btorah\b|\bsahih\s+bukhari\b|\bsahih\s+muslim\b|\btafsir\b|\bfiqh\b|\bhadith\b|\bfatwa\b|\btajweed\b/,
];

export function isBlockedReligiousBook(title: string, author = ""): boolean {
  const norm = normalizeBookText(`${title} ${author}`);
  if (!norm) return false;
  return BLOCKED_RELIGIOUS_PATTERNS.some((re) => re.test(norm));
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  const maxLen = Math.max(a.length, b.length);
  if (Math.abs(a.length - b.length) > 2 && maxLen > 5) return 99;

  const prev = new Array<number>(b.length + 1);
  const curr = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + cost
      );
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }
  return prev[b.length];
}

function tokenMatches(qTok: string, hayTokens: string[]): number {
  if (!qTok) return 0;
  for (const h of hayTokens) {
    if (h === qTok) return 1.0;
    if (h.startsWith(qTok) || (qTok.length >= 4 && h.includes(qTok))) return 0.9;
    // Strip leading Arabic definite article "ال" for comparison
    const qNoAl = qTok.startsWith("ال") && qTok.length >= 4 ? qTok.slice(2) : qTok;
    const hNoAl = h.startsWith("ال") && h.length >= 4 ? h.slice(2) : h;
    if (hNoAl === qNoAl) return 0.95;
    if (hNoAl.startsWith(qNoAl) || (qNoAl.length >= 4 && hNoAl.includes(qNoAl))) {
      return 0.85;
    }
    // Missing-letter / minor typo tolerance: e.g. "لم" matching "علم" or "مصرى"/"مصري"
    if (
      qNoAl.length >= 2 &&
      hNoAl.length >= qNoAl.length &&
      hNoAl.length <= qNoAl.length + 1 &&
      hNoAl.endsWith(qNoAl)
    ) {
      return 0.72;
    }
    if (qNoAl.length >= 4 && levenshtein(qNoAl, hNoAl) <= 1) {
      return 0.75;
    }
    if (qNoAl.length >= 6 && levenshtein(qNoAl, hNoAl) <= 2) {
      return 0.65;
    }
  }
  return 0;
}

/**
 * Returns a relevance score (> 0 means match, 0 means no match).
 * Handles Arabic spelling variants, partial queries, and small typos
 * such as "مستقبل لم المصريات" -> "مستقبل علم المصريات".
 */
export function scoreBookMatch(
  query: string,
  title: string,
  author = "",
  year?: string
): number {
  const qNorm = normalizeBookText(query);
  if (!qNorm) return 1;

  const titleNorm = normalizeBookText(title);
  const authorNorm = normalizeBookText(author);
  const yearClean = (year || "").trim();
  const combinedNorm = `${titleNorm} ${authorNorm} ${yearClean}`.trim();

  if (titleNorm === qNorm) return 200;
  if (titleNorm.includes(qNorm)) return 140 + (qNorm.length / Math.max(1, titleNorm.length)) * 30;
  if (authorNorm && authorNorm.includes(qNorm)) return 110;
  if (yearClean && qNorm === yearClean) return 90;

  const qTokens = qNorm.split(" ").filter(Boolean);
  if (qTokens.length === 0) return 0;

  const hayTokens = combinedNorm.split(" ").filter(Boolean);
  const titleTokens = titleNorm.split(" ").filter(Boolean);

  let matchedCount = 0;
  let scoreSum = 0;

  for (const qt of qTokens) {
    const titleScore = tokenMatches(qt, titleTokens);
    const anyScore = titleScore > 0 ? titleScore : tokenMatches(qt, hayTokens) * 0.85;
    if (anyScore > 0) {
      matchedCount += 1;
      scoreSum += anyScore;
    }
  }

  if (matchedCount === 0) return 0;

  const coverage = matchedCount / qTokens.length;
  // Require full token coverage for 1-2 word queries; allow 1 missing/noisy token for 3+ words
  if (qTokens.length <= 2 && coverage < 1) return 0;
  if (qTokens.length >= 3 && coverage < 0.65) return 0;

  return Math.round((scoreSum / qTokens.length) * 100 * coverage);
}

function detectLanguage(title: string, rawLang?: string): "ar" | "en" | "fr" {
  if (ARABIC_RE.test(title)) return "ar";
  const l = (rawLang || "").toLowerCase();
  if (l.startsWith("ar")) return "ar";
  if (l.startsWith("fr")) return "fr";
  return "en";
}

function makeDynamicId(seed: string): string {
  const hash = crypto.createHash("sha1").update(seed).digest("hex").slice(0, 12);
  return `dyn-${hash}`;
}

function rememberDynamicEntry(entry: DynamicBookEntry): void {
  if (DYNAMIC_BOOKS_BY_ID.size >= MAX_DYNAMIC_ENTRIES) {
    const oldestKey = DYNAMIC_BOOKS_BY_ID.keys().next().value;
    if (oldestKey) DYNAMIC_BOOKS_BY_ID.delete(oldestKey);
  }
  DYNAMIC_BOOKS_BY_ID.set(entry.id, entry);
}

export function getDynamicBookById(id: string): DynamicBookEntry | null {
  if (!/^dyn-[a-f0-9]{10,16}$/.test(id)) return null;
  return DYNAMIC_BOOKS_BY_ID.get(id) ?? null;
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 3800): Promise<T | null> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA },
      signal: ctrl.signal,
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

interface AppleBooksResponse {
  results?: Array<{
    trackId?: number;
    trackName?: string;
    artistName?: string;
    artworkUrl100?: string;
    releaseDate?: string;
    description?: string;
  }>;
}

interface OpenLibraryResponse {
  docs?: Array<{
    key?: string;
    title?: string;
    author_name?: string[];
    first_publish_year?: number;
    cover_i?: number;
    isbn?: string[];
    language?: string[];
  }>;
}

async function searchAppleBooks(query: string): Promise<DynamicBookEntry[]> {
  const data = await fetchJsonWithTimeout<AppleBooksResponse>(
    `https://itunes.apple.com/search?media=ebook&limit=12&term=${encodeURIComponent(query)}`,
    3800
  );
  if (!data?.results?.length) return [];

  const out: DynamicBookEntry[] = [];
  for (const r of data.results) {
    const title = (r.trackName || "").trim();
    const author = (r.artistName || "").trim();
    if (!title || isBlockedReligiousBook(title, author)) continue;

    const rawArt = (r.artworkUrl100 || "").trim();
    const hiRes = rawArt
      ? rawArt.replace("100x100bb", "600x600bb")
      : "";
    const yearMatch = (r.releaseDate || "").match(/\b(1[5-9]\d{2}|20\d{2})\b/);
    const id = makeDynamicId(`ab:${r.trackId ?? `${title}:${author}`}`);

    out.push({
      id,
      title,
      author,
      ...(yearMatch ? { year: yearMatch[1] } : {}),
      language: detectLanguage(title),
      remoteCoverUrl: hiRes,
      available: false,
      availabilityNote: "غير متوفر",
    });
  }
  return out;
}

async function searchOpenLibrary(query: string): Promise<DynamicBookEntry[]> {
  const data = await fetchJsonWithTimeout<OpenLibraryResponse>(
    `https://openlibrary.org/search.json?q=${encodeURIComponent(
      query
    )}&limit=12&fields=key,title,author_name,first_publish_year,cover_i,isbn,language`,
    3800
  );
  if (!data?.docs?.length) return [];

  const out: DynamicBookEntry[] = [];
  for (const d of data.docs) {
    const title = (d.title || "").trim();
    const author = (Array.isArray(d.author_name) ? d.author_name[0] : "")?.trim() || "";
    if (!title || isBlockedReligiousBook(title, author)) continue;

    const isbn = Array.isArray(d.isbn)
      ? d.isbn.find((v) => /^\d{10,13}$/.test(v))
      : undefined;
    const remoteCoverUrl =
      typeof d.cover_i === "number"
        ? `https://covers.openlibrary.org/b/id/${d.cover_i}-L.jpg?default=false`
        : isbn
          ? `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg?default=false`
          : "";
    const rawLang = Array.isArray(d.language) ? d.language[0] : undefined;
    const id = makeDynamicId(`ol:${d.key ?? `${title}:${author}`}`);

    out.push({
      id,
      title,
      author,
      ...(d.first_publish_year ? { year: String(d.first_publish_year) } : {}),
      language: detectLanguage(title, rawLang),
      remoteCoverUrl,
      ...(isbn ? { isbn } : {}),
      available: false,
      availabilityNote: "غير متوفر",
    });
  }
  return out;
}

/**
 * Searches external book indexes strictly on the server, deduplicates results,
 * filters out religious scriptures, and caches entries under opaque `dyn-*` IDs.
 */
export async function searchLiveBooks(
  query: string,
  lang?: string
): Promise<DynamicBookEntry[]> {
  const cleanQuery = query.trim().slice(0, 120);
  if (cleanQuery.length < 2) return [];
  if (isBlockedReligiousBook(cleanQuery)) return [];

  const cacheKey = `${normalizeBookText(cleanQuery)}|${lang || "all"}`;
  const cached = QUERY_CACHE.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.entries;
  }

  const [appleRes, olRes] = await Promise.all([
    searchAppleBooks(cleanQuery),
    searchOpenLibrary(cleanQuery),
  ]);

  // Deduplicate by normalized title + first author word, preferring entries with covers
  const merged = [...appleRes, ...olRes];
  const seen = new Set<string>();
  const deduped: DynamicBookEntry[] = [];

  for (const item of merged) {
    if (lang && lang !== "all" && item.language !== lang) continue;
    const key = `${normalizeBookText(item.title)}::${normalizeBookText(
      item.author.split(" ")[0] || ""
    )}`;
    if (seen.has(key)) continue;
    seen.add(key);
    rememberDynamicEntry(item);
    deduped.push(item);
  }

  deduped.sort((a, b) => {
    const aCover = a.remoteCoverUrl ? 1 : 0;
    const bCover = b.remoteCoverUrl ? 1 : 0;
    const aScore = scoreBookMatch(cleanQuery, a.title, a.author, a.year);
    const bScore = scoreBookMatch(cleanQuery, b.title, b.author, b.year);
    if (bScore !== aScore) return bScore - aScore;
    return bCover - aCover;
  });

  const finalEntries = deduped.slice(0, 18);
  if (QUERY_CACHE.size >= MAX_QUERY_CACHE_ENTRIES) {
    const oldest = QUERY_CACHE.keys().next().value;
    if (oldest) QUERY_CACHE.delete(oldest);
  }
  QUERY_CACHE.set(cacheKey, {
    expiresAt: Date.now() + QUERY_CACHE_TTL_MS,
    entries: finalEntries,
  });

  return finalEntries;
}
