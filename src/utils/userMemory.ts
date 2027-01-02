import type { UserMemoryProfile } from "../types/chat";

const STORAGE_KEY = "athary_user_memory_v1";

export const DEFAULT_USER_MEMORY: UserMemoryProfile = {
  depth: "balanced",
  recentTopics: [],
};

export function loadUserMemory(): UserMemoryProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_USER_MEMORY;
    const parsed = JSON.parse(raw) as Partial<UserMemoryProfile>;
    const depth =
      parsed.depth === "simple" || parsed.depth === "academic"
        ? parsed.depth
        : "balanced";
    const recentTopics = Array.isArray(parsed.recentTopics)
      ? parsed.recentTopics
          .filter((t): t is string => typeof t === "string" && t.trim().length > 1)
          .slice(0, 8)
      : [];
    const userRole =
      parsed.userRole === "guide" ||
      parsed.userRole === "student" ||
      parsed.userRole === "researcher"
        ? parsed.userRole
        : undefined;
    return {
      depth,
      recentTopics,
      ...(parsed.preferredLang ? { preferredLang: parsed.preferredLang } : {}),
      ...(userRole ? { userRole } : {}),
    };
  } catch {
    return DEFAULT_USER_MEMORY;
  }
}

export function saveUserMemory(memory: UserMemoryProfile): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(memory));
  } catch {
    // ignore quota errors
  }
}

export function updateMemoryFromMessage(
  current: UserMemoryProfile,
  userText: string
): UserMemoryProfile {
  const clean = userText.trim();
  if (!clean) return current;

  let nextDepth = current.depth;
  if (
    /(ببساط[ةه]|بسيط|مختصر|باختصار|للسياح|للأطفال|للاطفال|simple|briefly|eli5)/i.test(
      clean
    )
  ) {
    nextDepth = "simple";
  } else if (
    /(بالتفصيل|أكاديمي|اكاديمي|علمي|بحثي|academic|in\s+depth|detailed|scholarly)/i.test(
      clean
    )
  ) {
    nextDepth = "academic";
  }

  const isArabic = /[\u0600-\u06FF]/.test(clean);
  const isFrench =
    !isArabic && /\b(bonjour|merci|qui|est|dans|les|des|histoire|égypte)\b/i.test(clean);
  const isClearEnglish =
    !isArabic &&
    !isFrench &&
    /^[a-zA-Z0-9\s.,?!'"()\-:;]+$/.test(clean) &&
    /\b(the|is|are|what|who|why|how|when|where|tell|explain|about|can|please|hello|hi)\b/i.test(
      clean
    );
  const preferredLang: UserMemoryProfile["preferredLang"] = isArabic
    ? "ar"
    : isFrench
      ? "fr"
      : isClearEnglish
        ? "en"
        : undefined;

  const topicSnippet = clean
    .replace(/\s+/g, " ")
    .slice(0, 48)
    .trim();

  const recentTopics =
    topicSnippet.length >= 6
      ? [
          topicSnippet,
          ...current.recentTopics.filter(
            (t) => t.toLowerCase() !== topicSnippet.toLowerCase()
          ),
        ].slice(0, 8)
      : current.recentTopics;

  const updated: UserMemoryProfile = {
    depth: nextDepth,
    recentTopics,
    ...(preferredLang ? { preferredLang } : {}),
  };
  saveUserMemory(updated);
  return updated;
}
