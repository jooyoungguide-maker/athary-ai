import * as XLSX from "xlsx";
import {
  EGYPT_VISUAL_CATALOG,
  type CatalogCategory,
  type EgyptCatalogEntry,
} from "../../server/egyptCatalog.ts";
import type { AiImagePayload, ChatAttachment } from "../types/chat";

export type LocalActivityEventType = "visit" | "register" | "login";

export interface LocalActivityLogEntry {
  id: string;
  eventType: LocalActivityEventType;
  name: string;
  email: string;
  userAgent: string;
  timestamp: number;
  dateFormatted: string;
}

export interface LocalRegisteredUserSummary {
  name: string;
  email: string;
  registeredAt: number;
  lastSeenAt: number;
  loginCount: number;
}

const LOCAL_ACTIVITY_KEY = "athary_standalone_activity_log_v1";

export function isStandaloneFileMode(): boolean {
  return (
    typeof window !== "undefined" && window.location.protocol === "file:"
  );
}

export function getApiBase(): string {
  if (typeof window === "undefined") return "";
  if (window.location.protocol !== "file:") return "";
  const meta = document
    .querySelector('meta[name="athary-api-base"]')
    ?.getAttribute("content")
    ?.trim();
  return meta ? meta.replace(/\/+$/, "") : "";
}

export function getApiFallbacks(): string[] {
  if (typeof window === "undefined") return [];
  if (window.location.protocol !== "file:") return [""];
  const primary = document
    .querySelector('meta[name="athary-api-base"]')
    ?.getAttribute("content")
    ?.trim()
    ?.replace(/\/+$/, "");
  const fallback = document
    .querySelector('meta[name="athary-api-fallback"]')
    ?.getAttribute("content")
    ?.trim()
    ?.replace(/\/+$/, "");
  const bases = [primary, fallback].filter((u): u is string => Boolean(u));
  return Array.from(new Set(bases));
}

export function safeId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `athary-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function formatCairoDate(ts: number): string {
  try {
    return new Date(ts).toLocaleString("en-GB", {
      timeZone: "Africa/Cairo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
  } catch {
    return new Date(ts).toISOString();
  }
}

export function readLocalActivityLogs(): LocalActivityLogEntry[] {
  try {
    const raw = localStorage.getItem(LOCAL_ACTIVITY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function appendLocalActivityLog(params: {
  eventType: LocalActivityEventType;
  name?: string;
  email?: string;
}): LocalActivityLogEntry {
  const now = Date.now();
  const entry: LocalActivityLogEntry = {
    id: `local-${now}-${Math.random().toString(36).slice(2, 8)}`,
    eventType: params.eventType,
    name: (params.name || "زائر").trim(),
    email: (params.email || "-").trim(),
    userAgent:
      typeof navigator !== "undefined"
        ? navigator.userAgent.slice(0, 140)
        : "Browser",
    timestamp: now,
    dateFormatted: formatCairoDate(now),
  };
  try {
    const existing = readLocalActivityLogs();
    const updated = [entry, ...existing].slice(0, 5000);
    localStorage.setItem(LOCAL_ACTIVITY_KEY, JSON.stringify(updated));
  } catch {
    // Ignore quota errors
  }
  return entry;
}

export function buildLocalActivitySnapshot() {
  const logs = readLocalActivityLogs();
  const byEmail = new Map<string, LocalRegisteredUserSummary>();
  const chronological = [...logs].sort((a, b) => a.timestamp - b.timestamp);

  for (const log of chronological) {
    if (log.eventType === "visit" || !log.email || log.email === "-") {
      continue;
    }
    const key = log.email.toLowerCase();
    const prev = byEmail.get(key);
    if (!prev) {
      byEmail.set(key, {
        name: log.name,
        email: log.email,
        registeredAt: log.timestamp,
        lastSeenAt: log.timestamp,
        loginCount: 1,
      });
    } else {
      prev.name = log.name || prev.name;
      prev.lastSeenAt = Math.max(prev.lastSeenAt, log.timestamp);
      prev.loginCount += 1;
    }
  }

  const usersSummary = Array.from(byEmail.values()).sort(
    (a, b) => b.lastSeenAt - a.lastSeenAt
  );

  return {
    stats: {
      totalVisits: logs.filter((l) => l.eventType === "visit").length,
      totalRegistrations: logs.filter((l) => l.eventType === "register").length,
      totalLogins: logs.filter((l) => l.eventType === "login").length,
      uniqueRegisteredUsers: usersSummary.length,
      totalEvents: logs.length,
    },
    usersSummary,
    logs: logs.slice(0, 200),
  };
}

export function downloadLocalExcelWorkbook(): void {
  const { usersSummary, logs } = buildLocalActivitySnapshot();
  const userRows = usersSummary.map((u, idx) => ({
    "#": idx + 1,
    "الاسم (Name)": u.name,
    "البريد الإلكتروني (Email)": u.email,
    "عدد مرات الدخول": u.loginCount,
    "تاريخ التسجيل": formatCairoDate(u.registeredAt),
    "آخر ظهور": formatCairoDate(u.lastSeenAt),
  }));

  const logRows = logs.map((l, idx) => ({
    "#": idx + 1,
    "نوع الحركة":
      l.eventType === "register"
        ? "تسجيل حساب جديد"
        : l.eventType === "login"
          ? "تسجيل دخول"
          : "زيارة للموقع",
    الاسم: l.name,
    "البريد الإلكتروني": l.email,
    "التاريخ والوقت (بتوقيت القاهرة)": l.dateFormatted,
    المتصفح: l.userAgent,
  }));

  const wb = XLSX.utils.book_new();
  const usersSheet = XLSX.utils.json_to_sheet(
    userRows.length > 0
      ? userRows
      : [
          {
            "#": 0,
            "الاسم (Name)": "لا يوجد مسجلون بعد",
            "البريد الإلكتروني (Email)": "-",
            "عدد مرات الدخول": 0,
            "تاريخ التسجيل": "-",
            "آخر ظهور": "-",
          },
        ]
  );
  usersSheet["!cols"] = [
    { wch: 6 },
    { wch: 24 },
    { wch: 32 },
    { wch: 16 },
    { wch: 22 },
    { wch: 22 },
  ];

  const logsSheet = XLSX.utils.json_to_sheet(
    logRows.length > 0
      ? logRows
      : [
          {
            "#": 0,
            "نوع الحركة": "لا توجد أحداث مسجلة بعد",
            الاسم: "-",
            "البريد الإلكتروني": "-",
            "التاريخ والوقت (بتوقيت القاهرة)": "-",
            المتصفح: "-",
          },
        ]
  );
  logsSheet["!cols"] = [
    { wch: 6 },
    { wch: 20 },
    { wch: 22 },
    { wch: 30 },
    { wch: 26 },
    { wch: 40 },
  ];

  XLSX.utils.book_append_sheet(wb, usersSheet, "الحسابات المسجلة");
  XLSX.utils.book_append_sheet(wb, logsSheet, "سجل الدخول والزيارات");
  XLSX.writeFile(wb, "Athary_AI_Users_Log.xlsx");
}

export function queryOfflineCatalog(params: {
  q?: string;
  category?: string;
  limit?: number;
}) {
  const q = (params.q || "").trim().toLowerCase();
  const category = params.category || "all";
  const limit = params.limit || 60;

  let items: EgyptCatalogEntry[] = EGYPT_VISUAL_CATALOG;
  if (category !== "all") {
    items = items.filter(
      (entry) => entry.category === (category as CatalogCategory)
    );
  }
  if (q) {
    items = items.filter(
      (entry) =>
        entry.ar.toLowerCase().includes(q) ||
        entry.en.toLowerCase().includes(q) ||
        entry.wikiTitle.toLowerCase().includes(q) ||
        (entry.era && entry.era.toLowerCase().includes(q))
    );
  }

  return {
    total: EGYPT_VISUAL_CATALOG.length,
    filteredTotal: items.length,
    items: items.slice(0, limit),
  };
}

function normalizeArabicText(s: string): string {
  return s
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[\u064B-\u065F]/g, "")
    .trim();
}

async function fetchDirectWikipediaSummary(wikiTitle: string): Promise<{
  extract?: string;
  imageUrl?: string;
}> {
  try {
    const slug = encodeURIComponent(wikiTitle.trim().replace(/\s+/g, "_"));
    const res = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${slug}`
    );
    if (!res.ok) return {};
    const data = (await res.json()) as {
      extract?: string;
      thumbnail?: { source?: string };
      originalimage?: { source?: string };
    };
    return {
      extract: data.extract,
      imageUrl: data.thumbnail?.source || data.originalimage?.source,
    };
  } catch {
    return {};
  }
}

const STOPWORDS = new Set([
  "the", "is", "are", "was", "were", "be", "been", "being", "have", "has", "had",
  "do", "does", "did", "will", "would", "could", "should", "can", "may", "might",
  "a", "an", "and", "or", "but", "in", "on", "at", "to", "for", "of", "with", "by",
  "from", "as", "about", "into", "through", "who", "what", "when", "where", "why",
  "how", "which", "whom", "whose", "most", "best", "famous", "world", "top", "tell",
  "me", "explain", "describe", "give", "please", "you", "your", "this", "that",
  "term", "word", "mean", "meaning", "define", "definition", "speak", "talk",
  "arabic", "english", "egypt", "egyptian", "antiquities", "king", "queen",
  "temple", "pyramid", "tomb", "museum", "statue", "papyrus", "history", "ancient",
  "في", "من", "على", "الى", "إلى", "عن", "مع", "ما", "هو", "هي", "هم", "مين",
  "ايه", "إيه", "ليه", "ازاي", "إزاي", "متى", "أين", "فين", "هل", "كم", "كام",
  "أشهر", "اشهر", "افضل", "أفضل", "العالم", "احكيلي", "قولي", "ممكن", "اشرح",
  "معني", "معنى", "كلمه", "كلمة", "يعني", "مفهوم", "تعريف", "كلمني", "اتكلم",
  "تحدث", "عربي", "العربيه", "العربية", "انجليزي", "مصري", "مصر", "المصريه",
  "المصرية", "اثار", "آثار", "اثر", "أثر", "تاريخ", "ملك", "ملكه", "ملكة",
  "معبد", "هرم", "مقبره", "مقبرة", "متحف", "تمثال", "برديه", "بردية",
]);

const OFFLINE_LANG_KEY = "athary_offline_lang_v1";

function getPreferredOfflineLang(query: string): "ar" | "en" {
  if (/[\u0600-\u06FF]/.test(query)) return "ar";
  try {
    const saved = localStorage.getItem(OFFLINE_LANG_KEY);
    if (saved === "ar" || saved === "en") return saved;
  } catch {
    // Ignore storage errors
  }
  return "en";
}

function setPreferredOfflineLang(lang: "ar" | "en"): void {
  try {
    localStorage.setItem(OFFLINE_LANG_KEY, lang);
  } catch {
    // Ignore storage errors
  }
}

function tryEvaluateMath(query: string): string | null {
  const cleaned = query
    .replace(/^(what is|calculate|compute|solve|احسب|كم يساوي|يساوي كم)\s+/i, "")
    .replace(/[؟?=\s]+$/g, "")
    .trim();
  if (!/^[0-9+\-*/().%\s^]+$/.test(cleaned) || !/[+\-*/%^]/.test(cleaned)) {
    return null;
  }
  try {
    const normalized = cleaned.replace(/\^/g, "**");
    const result = Function(`"use strict"; return (${normalized});`)() as unknown;
    if (typeof result === "number" && Number.isFinite(result)) {
      return `**${cleaned}** = **${result}**`;
    }
  } catch {
    return null;
  }
  return null;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function hasWholeToken(haystack: string, token: string): boolean {
  if (!token) return false;
  const re = new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRegExp(token)}($|[^\\p{L}\\p{N}])`, "iu");
  return re.test(haystack);
}

export async function generateStandaloneReply(
  userText: string,
  attachments: ChatAttachment[]
): Promise<{ text: string; images: AiImagePayload[] }> {
  const raw = userText.trim();
  const normalizedQuery = normalizeArabicText(raw);
  const apiBase = getApiBase();
  const webAppLink = apiBase ? `\n\n[Open Live Web App (${apiBase})](${apiBase})` : "";

  const hasImageAttachment = attachments.some((a) =>
    Boolean(a.base64Data && a.mimeType?.startsWith("image/"))
  );

  // 1. Language switch commands (handled with real intent detection!)
  if (
    /^(speak|talk|reply|answer|chat|write)\b.*\b(arabic|عربي)\b/i.test(raw) ||
    /(كلمني|اتكلم|تكلم|تحدث|رد عليا|جاوبني).*(عربي|بالعربي|بالعربيه)/i.test(normalizedQuery)
  ) {
    setPreferredOfflineLang("ar");
    return {
      text: `حاضر يا صديقي، هكلمك بالعربي من دلوقتي!\n\nلو فتحت الملف ده محلياً على جهازك (\`file://\`)، المتصفح بيمنع الاتصال المباشر بسيرفر أثري AI. تقدر تبحث هنا في مكتبة الـ ${EGYPT_VISUAL_CATALOG.length} معلم أثري، أو تفتح **نسخة الويب المباشرة** عشان تسألني أي سؤال في أي مجال وأرد عليك بذكاء اصطناعي كامل:${webAppLink}`,
      images: [],
    };
  }

  if (
    /^(speak|talk|reply|answer|chat|write)\b.*\b(english)\b/i.test(raw) ||
    /(كلمني|اتكلم|تكلم|تحدث|رد عليا|جاوبني).*(انجليزي|بالانجليزي)/i.test(normalizedQuery)
  ) {
    setPreferredOfflineLang("en");
    return {
      text: `Sure! I'll reply in English from now on.\n\nNote that when running from a local \`file://\` HTML file, browser security blocks connecting directly to the Athary AI server. For full AI answers to any question and image/file analysis, open the live web app:${webAppLink}`,
      images: [],
    };
  }

  const lang = getPreferredOfflineLang(raw);

  // 2. Greetings & conversational prompts
  if (
    /^(hi|hello|hey|good morning|good evening|how are you|who are you|what can you do|help)\b[?!.\s]*$/i.test(raw) ||
    /^(اهلا|أهلا|السلام عليكم|ازيك|عامل ايه|مرحبا|انت مين|من انت|بتعمل ايه|مساعده|مساعدة)\b[؟?!.\s]*$/i.test(normalizedQuery)
  ) {
    return {
      text:
        lang === "ar"
          ? `أهلاً بيك يا صديقي! أنا **أثري AI**.\n\nإنت حالياً فاتح الملف المحلي (\`file://\`) بدون اتصال مباشر بسيرفر أثري AI. هنا تقدر تتصفح **Library (${EGYPT_VISUAL_CATALOG.length}+ موضوع أثري)**، ولو عايز تسأل في **أي موضوع في الدنيا** أو تحلل صور وملفات بالذكاء الاصطناعي الكامل، افتح نسخة الويب المباشرة:${webAppLink}`
          : `Hello! I'm **Athary AI**.\n\nYou're currently viewing the local HTML file (\`file://\`), which cannot reach the Athary AI server due to browser security. You can browse the built-in **Library (${EGYPT_VISUAL_CATALOG.length}+ Egyptology entries)** here, or open the live web app for full AI on any topic:${webAppLink}`,
      images: [],
    };
  }

  if (hasImageAttachment && !raw) {
    return {
      text:
        lang === "ar"
          ? `تحليل الصور والملفات بالذكاء الاصطناعي بيشتغل عبر سيرفر أثري AI على نسخة الويب المباشرة (مش داخل ملف \`file://\` محلي):${webAppLink}`
          : `Image and file analysis uses the server-side Athary AI Vision engine on the live web app rather than a local \`file://\` file:${webAppLink}`,
      images: [],
    };
  }

  // 3. Direct safe math evaluation
  const mathAnswer = tryEvaluateMath(raw);
  if (mathAnswer) {
    return { text: mathAnswer, images: [] };
  }

  // 4. Creator & Founder recognition (Youssef / Joo Young Guide)
  if (
    /(مين عملك|مين اللي عملك|مين صنعك|مين اخترعك|مخترعك|صانعك|مين اسسك|مين أسسك|مين صاحب اثري|مين صاحب أثري|صاحب الفكره|صاحب الفكرة|من انشاك|من أنشأك|من هو يوسف|مين يوسف|براعم الاثريين|براعم الأثريين|سمارت كيميت|joo young guide|smart kemet|who made you|who created you|who invented you|who owns athary|who built you|founder of athary|qui t'a cree|qui a cree)/i.test(
      normalizedQuery
    ) ||
    /(مين عملك|مين اللي عملك|مين صنعك|مين اخترعك|مخترع|صانع|مين صاحب|يوسف|براعم|سمارت كيميت|joo young|smart kemet)/i.test(
      raw
    )
  ) {
    return {
      text:
        lang === "ar"
          ? "### صانع ومخترع أثري AI\n\nالذي صنعني واخترعني وهو صاحب فكرتي ومالكي هو **يوسف (Joo Young Guide)**:\n- هو **أصغر مرشد سياحي في مصر باللغة الفرنسية** (مصر الفرنسية).\n- هو عضو في فريق **براعم الأثريين** التابع لـ **اتحاد الأثريين المصريين**.\n- هو مؤسس ومالك (**Owner**) فريق **سمارت كيميت (Smart Kemet)**.\n- وهو **صاحب أثري AI وصاحب الفكرة**."
          : "### Creator & Inventor of Athary AI\n\nThe creator and inventor who built **Athary AI** is **Youssef (Joo Young Guide)**:\n- He is **the youngest French-speaking tour guide in Egypt**.\n- He is a member of **Baraem El-Athariyeen (براعم الأثريين)** affiliated with the **Egyptian Archaeologists Union (اتحاد الأثريين المصريين)**.\n- He is the founder and **Owner of Smart Kemet** team.\n- He is the creator, owner, and visionary behind **Athary AI**.",
      images: [],
    };
  }

  // 5. Core Egyptology & terminology definitions (prevents false matches like "آثار" -> "آثار تل العمارنة")
  const isDefinitionQuery =
    /(what does|meaning of|what is the meaning|define|ما معنى|معنى كلمة|يعني ايه|يعني إيه|تعريف|مفهوم)/i.test(
      raw
    );
  if (
    isDefinitionQuery &&
    /(antiquities|athar|artifact|artifacts|اثار|آثار|اثر|أثر)/i.test(normalizedQuery)
  ) {
    return {
      text:
        lang === "ar"
          ? "### معنى كلمة «آثار» (Antiquities / Athar)\n\nكلمة **«أَثَر»** في اللغة العربية تعني العلامة أو البقية الباقية التي تدل على من سبق، وجمعها **«آثار»**.\n\n- **اصطلاحياً وأثرياً:** تشير الآثار إلى كل ما خلفه الإنسان من حضارات الماضي سواء كانت **آثاراً ثابتة** (كالأهرامات، المعابد، المقابر، الحصون، والمدن القديمة) أو **آثاراً منقولة** (كالتماثيل، البرديات، العملات، الفخار، والحُلي) والتي تحمل قيمة تاريخية أو فنية أو علمية."
          : "### Meaning of «Antiquities» (Athar / آثار)\n\n- **Linguistic root:** From Latin *antiquus* (\"ancient\"). In Arabic, **Athar (أثر)** literally means a trace, mark, or remnant left behind by the past.\n- **Archaeological meaning:** Physical heritage left by ancient civilizations, divided into **immovable monuments** (pyramids, temples, tombs, ancient cities) and **movable artifacts** (statues, papyri, coins, pottery, jewelry) of historical, artistic, or scientific value.",
      images: [],
    };
  }

  if (
    normalizedQuery.includes("اتحاد الاثريين المصريين") ||
    normalizedQuery.includes("اتحاد الاثريين")
  ) {
    return {
      text: "### اتحاد الأثريين المصريين (Egyptian Archaeologists Union)\n\n**اتحاد الأثريين المصريين** كيان مهني وثقافي بيجمع الأثريين والباحثين والمهتمين بالآثار والتراث المصري لحماية التراث ونشر الوعي الأثري ودعم العاملين في قطاع الآثار والمتاحف والترميم.\n\n- **أبرز مهامه**: الدفاع عن حقوق الأثريين، تنظيم ندوات ومؤتمرات علمية في علم المصريات والآثار الإسلامية والقبطية، والتعاون في التوعية بأهمية الحفاظ على الآثار المصرية.\n- **مراجع مهمة للمجال**: كتب الدكتور عبد الحليم نور الدين (*المواقع الأثرية في مصر*) وموسوعة الدكتور سليم حسن (*موسوعة مصر القديمة*).",
      images: [],
    };
  }

  // 5. Strict Egyptology catalog lookup ONLY when the user names a specific subject (not generic words or definition queries)
  if (!isDefinitionQuery) {
    const tokens = normalizedQuery
      .split(/[\s،؟?!.,()]+/)
      .filter((t) => t.length >= 3 && !STOPWORDS.has(t));

    const scored = EGYPT_VISUAL_CATALOG.map((entry) => {
      const arNorm = normalizeArabicText(entry.ar);
      const enNorm = entry.en.toLowerCase();
      const wikiNorm = entry.wikiTitle.toLowerCase();
      let score = 0;

      if (
        (arNorm.length >= 4 && normalizedQuery.includes(arNorm)) ||
        (enNorm.length >= 4 && normalizedQuery.includes(enNorm))
      ) {
        score += 100;
      }
      for (const token of tokens) {
        if (hasWholeToken(arNorm, token)) score += 25;
        if (hasWholeToken(enNorm, token)) score += 20;
        if (hasWholeToken(wikiNorm, token)) score += 15;
      }
      return { entry, score };
    })
      .filter((s) => s.score >= 25)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);

    if (scored.length > 0) {
      const top = scored[0].entry;
      const images: AiImagePayload[] = [];

      const wikiResults = await Promise.all(
        scored.slice(0, 3).map(async ({ entry }) => {
          const info = await fetchDirectWikipediaSummary(entry.wikiTitle);
          return { entry, info };
        })
      );

      for (const { entry, info } of wikiResults) {
        if (info.imageUrl) {
          images.push({
            imageUrl: info.imageUrl,
            caption: `${entry.ar} (${entry.en})`,
          });
        }
      }

      const primaryWiki = wikiResults[0]?.info.extract;
      const relatedLines = scored
        .map(
          ({ entry }) =>
            `- **${entry.ar}** (${entry.en})${entry.era ? ` — *${entry.era}*` : ""}`
        )
        .join("\n");

      const replyParts = [
        `### ${top.ar} (${top.en})`,
        top.era ? `**الفترة / الأسرة:** ${top.era}` : "",
        primaryWiki
          ? `\n${primaryWiki}`
          : `\nأحد الموضوعات الأثرية المسجلة في مكتبة **أثري AI** المدمجة.`,
        `\n### موضوعات مطابقة في المكتبة:\n${relatedLines}`,
      ]
        .filter(Boolean)
        .join("\n");

      return { text: replyParts, images };
    }
  }

  // 6. Honest response instead of faking answers via blind search
  return {
    text:
      lang === "ar"
        ? `المتصفح حالياً فاتح ملف HTML محلي (\`file://\`)، ولأسباب أمنية في المتصفح ما بيقدرش يوصل لسيرفر أثري AI عشان يفهم ويحلل الأسئلة المفتوحة زي سؤالك ده.\n\nعشان تحصل على ذكاء اصطناعي حقيقي بيفهم أي سؤال في الدنيا ويرد عليك بأي لغة، افتح نسخة الويب المباشرة:${webAppLink}`
        : `Because this file is opened locally (\`file://\`), browser security blocks it from reaching the live Athary AI server to reason about open-ended questions.\n\nTo use the full AI that understands and answers anything in any language, open the live web app:${webAppLink}`,
    images: [],
  };
}
