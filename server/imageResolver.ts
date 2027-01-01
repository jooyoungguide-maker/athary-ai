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

const BAD_IMAGE_RE =
  /(\.svg|\.gif|\.pdf|\.tiff?|coat[_ -]?of[_ -]?arms|flag[_ -]?of|logo|icon|map[_ -]?of|location[_ -]?map|locator|diagram|chart|graph|floor[_ -]?plan|blank[_ -]?map|symbol|emblem|stamp|signature|seal[_ -]?of|wordmark|wikimedia|commons-logo|wiki\.png)/i;

function isQualityPhotoUrl(rawUrl: string | undefined): rawUrl is string {
  if (!rawUrl || !rawUrl.startsWith("http")) return false;
  if (BAD_IMAGE_RE.test(rawUrl)) return false;
  return /\.(jpe?g|png|webp)(\?|$)/i.test(rawUrl) || rawUrl.includes("/thumb/");
}

function preferHighResUrl(rawUrl: string): string {
  // Bump Wikimedia thumb widths below 1200px up to 1400px for crisp HD/video rendering
  return rawUrl.replace(/\/(\d{2,3})px-([^/?#]+)/i, (_m, wStr: string, rest: string) => {
    const w = Number(wStr);
    if (Number.isFinite(w) && w > 0 && w < 1200) {
      return `/1400px-${rest}`;
    }
    return _m;
  });
}

async function lookupWikipediaSummaryImage(
  title: string
): Promise<string | null> {
  const slug = encodeURIComponent(title.trim().replace(/\s+/g, "_"));
  const res = await fetchWithTimeout(
    `https://en.wikipedia.org/api/rest_v1/page/summary/${slug}`,
    6000
  );
  if (!res.ok) return null;
  const data = (await res.json()) as WikiSummaryResponse & {
    thumbnail?: { source?: string; width?: number; height?: number };
    originalimage?: { source?: string; width?: number; height?: number };
  };
  const orig = data.originalimage?.source;
  const thumb = data.thumbnail?.source;
  const origW = data.originalimage?.width ?? 0;
  const origH = data.originalimage?.height ?? 0;

  if (
    isQualityPhotoUrl(orig) &&
    origW >= 500 &&
    origH >= 320 &&
    origW <= 4200 &&
    origH <= 4200
  ) {
    return orig;
  }
  if (isQualityPhotoUrl(thumb)) {
    return preferHighResUrl(thumb);
  }
  if (isQualityPhotoUrl(orig)) {
    return orig;
  }
  return null;
}

async function lookupWikipediaSearchImage(
  query: string
): Promise<string | null> {
  const url =
    `https://en.wikipedia.org/w/api.php?action=query&generator=search` +
    `&gsrsearch=${encodeURIComponent(query)}&gsrlimit=6&prop=pageimages` +
    `&piprop=thumbnail|original&pithumbsize=1400&format=json`;
  const res = await fetchWithTimeout(url, 6000);
  if (!res.ok) return null;
  const data = (await res.json()) as WikiSearchResponse;
  const pages = Object.values(data.query?.pages ?? {});
  for (const page of pages) {
    const thumb = page.thumbnail?.source;
    const orig = page.original?.source;
    if (isQualityPhotoUrl(thumb)) return preferHighResUrl(thumb);
    if (isQualityPhotoUrl(orig)) return orig;
  }
  return null;
}

async function lookupWikimediaCommonsImage(
  query: string
): Promise<string | null> {
  const url =
    `https://commons.wikimedia.org/w/api.php?action=query&generator=search` +
    `&gsrnamespace=6&gsrsearch=${encodeURIComponent(query + " filetype:bitmap")}&gsrlimit=8` +
    `&prop=imageinfo&iiprop=url|size&iiurlwidth=1600&format=json`;
  const res = await fetchWithTimeout(url, 6500);
  if (!res.ok) return null;
  const data = (await res.json()) as {
    query?: {
      pages?: Record<
        string,
        {
          title?: string;
          imageinfo?: Array<{
            thumburl?: string;
            url?: string;
            width?: number;
            height?: number;
          }>;
        }
      >;
    };
  };
  const pages = Object.values(data.query?.pages ?? {});
  // Sort landscape high-res photographs first
  const scored = pages
    .map((page) => {
      const info = page.imageinfo?.[0];
      const src = info?.thumburl || info?.url;
      if (!src || !isQualityPhotoUrl(src) || BAD_IMAGE_RE.test(page.title || "")) {
        return null;
      }
      const w = info?.width ?? 0;
      const h = info?.height ?? 0;
      if (w > 0 && h > 0 && (w < 600 || h < 380)) return null;
      const isLandscape = w >= h;
      const score = (isLandscape ? 2 : 0) + (w >= 1200 ? 1 : 0);
      return { src: preferHighResUrl(src), score };
    })
    .filter((x): x is { src: string; score: number } => Boolean(x))
    .sort((a, b) => b.score - a.score);

  return scored[0]?.src ?? null;
}

/**
 * Resolves an Egyptology or general visual topic name/query (Arabic or English)
 * into a crisp, high-resolution, cached proxied photograph URL.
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

  // Check our 6,586-entry curated catalog first for exact Wikipedia article title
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
      resolvedUrl = await lookupWikimediaCommonsImage(candidateTitle);
    }
    if (!resolvedUrl && candidateTitle !== trimmed) {
      resolvedUrl = await lookupWikimediaCommonsImage(trimmed);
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
