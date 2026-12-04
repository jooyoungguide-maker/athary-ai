import { findCatalogMatches } from "./egyptCatalog.ts";

const imageUrlCache = new Map<string, string | null>();
const USER_AGENT = "AtharyAI/1.0 (Egyptology Educational App)";

interface WikiSummaryResponse {
  thumbnail?: { source?: string };
  originalimage?: { source?: string };
}

interface WikiSearchResponse {
  query?: {
    pages?: Record<
      string,
      {
        title?: string;
        thumbnail?: { source?: string };
        original?: { source?: string };
      }
    >;
  };
}

function toProxiedImageUrl(rawUrl: string): string {
  return `/api/image-proxy?url=${encodeURIComponent(rawUrl)}`;
}

async function fetchWithTimeout(
  url: string,
  timeoutMs = 5000
): Promise<globalThis.Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": USER_AGENT },
    });
  } finally {
    clearTimeout(timer);
  }
}

async function lookupWikipediaSummaryImage(
  title: string
): Promise<string | null> {
  const slug = encodeURIComponent(title.trim().replace(/\s+/g, "_"));
  const res = await fetchWithTimeout(
    `https://en.wikipedia.org/api/rest_v1/page/summary/${slug}`
  );
  if (!res.ok) return null;
  const data = (await res.json()) as WikiSummaryResponse;
  const rawUrl = data.thumbnail?.source || data.originalimage?.source;
  if (!rawUrl || !rawUrl.startsWith("http")) return null;
  return rawUrl;
}

async function lookupWikipediaSearchImage(
  query: string
): Promise<string | null> {
  const url =
    `https://en.wikipedia.org/w/api.php?action=query&generator=search` +
    `&gsrsearch=${encodeURIComponent(query)}&gsrlimit=3&prop=pageimages` +
    `&piprop=thumbnail|original&pithumbsize=800&format=json`;
  const res = await fetchWithTimeout(url);
  if (!res.ok) return null;
  const data = (await res.json()) as WikiSearchResponse;
  const pages = Object.values(data.query?.pages ?? {});
  for (const page of pages) {
    const src = page.thumbnail?.source || page.original?.source;
    if (src && src.startsWith("http")) {
      return src;
    }
  }
  return null;
}

async function lookupWikimediaCommonsImage(
  query: string
): Promise<string | null> {
  const url =
    `https://commons.wikimedia.org/w/api.php?action=query&generator=search` +
    `&gsrnamespace=6&gsrsearch=${encodeURIComponent(query)}&gsrlimit=3` +
    `&prop=imageinfo&iiprop=url&iiurlwidth=800&format=json`;
  const res = await fetchWithTimeout(url);
  if (!res.ok) return null;
  const data = (await res.json()) as {
    query?: {
      pages?: Record<
        string,
        {
          imageinfo?: Array<{ thumburl?: string; url?: string }>;
        }
      >;
    };
  };
  const pages = Object.values(data.query?.pages ?? {});
  for (const page of pages) {
    const info = page.imageinfo?.[0];
    const src = info?.thumburl || info?.url;
    if (
      src &&
      src.startsWith("http") &&
      /\.(jpe?g|png|webp)(\?|$)/i.test(src)
    ) {
      return src;
    }
  }
  return null;
}

/**
 * Resolves an Egyptology topic name or query (Arabic or English) into a reliable,
 * cached proxied image URL backed by our 400+ catalog & Wikipedia/Wikimedia Commons.
 */
export async function resolveEgyptImage(
  rawQuery: string
): Promise<string | null> {
  const trimmed = rawQuery.trim();
  if (!trimmed) return null;

  const cacheKey = trimmed.toLowerCase();
  if (imageUrlCache.has(cacheKey)) {
    const cached = imageUrlCache.get(cacheKey);
    return cached ? toProxiedImageUrl(cached) : null;
  }

  // Check our 400+ curated catalog first for exact Wikipedia article title
  const catalogMatches = findCatalogMatches(trimmed, 1);
  const candidateTitle = catalogMatches[0]?.wikiTitle || trimmed;

  let resolvedUrl: string | null = null;
  try {
    resolvedUrl = await lookupWikipediaSummaryImage(candidateTitle);
    if (!resolvedUrl && candidateTitle !== trimmed) {
      resolvedUrl = await lookupWikipediaSummaryImage(trimmed);
    }
    if (!resolvedUrl) {
      resolvedUrl = await lookupWikipediaSearchImage(candidateTitle);
    }
    if (!resolvedUrl) {
      resolvedUrl = await lookupWikimediaCommonsImage(
        `${candidateTitle} Egypt`
      );
    }
  } catch {
    resolvedUrl = null;
  }

  imageUrlCache.set(cacheKey, resolvedUrl);
  return resolvedUrl ? toProxiedImageUrl(resolvedUrl) : null;
}

export function isAllowedWikimediaUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    return (
      host === "upload.wikimedia.org" ||
      host === "thumb.wikimedia.org" ||
      host.endsWith(".wikimedia.org")
    );
  } catch {
    return false;
  }
}
