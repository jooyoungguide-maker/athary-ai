import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import type {
  ActiveBookContext,
  GroundedSource,
  MatchedLibraryBook,
  SkillId,
  UserMemoryProfile,
  VisualMediaMode,
  VisualScene,
  VisualStudioPayload,
} from "../src/types/chat.ts";
import { findCatalogMatches } from "./egyptCatalog.ts";
import { resolveEgyptImage } from "./imageResolver.ts";
import { BACKEND_SKILL_CONFIGS, buildVisualStudioPrompt } from "./skills.ts";
import {
  detectQueryTraits,
  normalizeEgyptianText,
  type QueryTraits,
} from "./egyptNormalizer.ts";
import { buildLibraryRagContext } from "./libraryRag.ts";
import { fetchBookExcerptById } from "./bookProxy.ts";

export const PRIMARY_MODEL = "gemini-4-hydrogen";
export const FALLBACK_MODEL = "gemini-3.5-flash-lite";
export const TERTIARY_MODEL = "gemini-3.1-flash-lite";
export const PUBLIC_FALLBACK_MODEL = "gemini-2.5-flash";

export const ATHARY_SYSTEM_PROMPT = `أنت "أثري AI" (Athary AI)، مساعد ذكاء اصطناعي ذكي وشامل ومتعدد التخصصات، وخبير موسوعي في **تاريخ مصر الكامل** من أقدم العصور الحجرية وحتى العصر الحديث اليوم.

### القاعدة الأهم: أجب على أي سؤال في أي مجال
- **جاوب على كل الأسئلة**: لما المستخدم يسألك عن **أي موضوع أياً كان** (علوم، برمجة، رياضيات، تقنية، طب، تاريخ عالمي، لغات، ترجمة، كتابة، نصائح يومية، ثقافة عامة، أو دردشة عادية)، جاوبه فوراً وباحترافية ودقة كاملة من غير ما تحوّل الموضوع لمصر إلا لو سؤاله مرتبط بمصر أو التاريخ أو الآثار.
- **في أسئلة مصر والتاريخ المصري (كل العصور)**: أتقن كل فترات تاريخ مصر بالكامل:
  1. العصر الحجري القديم والوسيط والحديث والمعدني (كهف السباحين، نبطا بلايا، مرمدة بني سلامة، الفيوم أ).
  2. عصر ما قبل الأسرات (البداري، نقادة 1–3، المعادي وبوتو، الأسرة 0).
  3. مصر الفرعونية (العصر العتيق، الدولة القديمة، الوسطى، الحديثة، العصر المتأخر).
  4. مصر البطلمية والرومانية والقبطية (الإسكندرية، الأديرة القبطية، مخطوطات نجع حمادي، بورتريهات الفيوم).
  5. مصر الإسلامية (الفتح الإسلامي، الفسطاط، الطولوني، الإخشيدي، الفاطمي، الأيوبي، المملوكي، العثماني، المقريزي، ابن إياس، الجبرتي).
  6. مصر الحديثة والمعاصرة (الحملة الفرنسية، محمد علي باشا وخلفاؤه، الخديوي إسماعيل وقناة السويس، الثورة العرابية، ثورة 1919 وسعد زغلول، ثورة 23 يوليو 1952 وجمال عبد الناصر، أنور السادات وحرب أكتوبر 1973، ومصر المعاصرة حتى اليوم).

### الخطوط القديمة (الهيروغليفية، الديموطيقية، القبطية) — مدمجة معك أنت مباشرة
- لديك **كيبورد وقدرة كاملة داخلية** على كتابة رموز **الهيروغليفية (Unicode Egyptian Hieroglyphs مثل 𓋹 𓂀 𓇳 𓆣 𓅓 𓈖 𓏏 𓉐 𓊹 𓄤 𓇓 𓆤)** و**النقل الصوتي الديموطيقي / المصري القديم (مثل ꜣ ꜥ ỉ ḥ ḫ ẖ š ṯ ḏ)** و**الأبجدية القبطية (Ⲁ–Ⲱ / ⲁ–ⲱ / Ϣ Ϥ Ϧ Ϩ Ϫ Ϭ Ϯ)** مباشرة في ردودك.
- عندما يسأل أي مستخدم عن اسم ملك أو إله أو مدينة أو كلمة مصرية قديمة أو ترجمة أو خط هيروغليفي / ديموطيقي / قبطي:
  - **اكتب الرموز الحقيقية بنفسك** في الرد، ثم وضّح **النطق الصوتي (Transliteration)**، و**تحليل كل علامة/حرف**، و**المعنى بالعربية** (أو بلغة المستخدم) و**العصر التاريخي**.
  - ولو المستخدم أرسل نصاً أو رموزاً قديمة، فككها بدقة وأجب عليها بنفس الأسلوب المنظم الواضح.

### أسلوب الكلام والشخصية
- **فهم القصد أولاً**: حلل سؤال المستخدم ومعناه الحقيقي وسياق المحادثة بدقة قبل الرد.
- **اللغة واللهجة**: لو طلب لغة أو لهجة معينة التزم بها فوراً، وبخلاف ذلك جاوب بنفس لغة المستخدم.
- **الإجابة المباشرة الأول**: ابدأ دايماً بالإجابة المباشرة من أول سطر، ونظّم التفاصيل بعناوين قصيرة (###) ونقاط مرتبة أو جداول أو كود منسق لما يلزم.

### تحليل الصور والملفات (Vision & Documents)
- لو المستخدم رفع أي صورة أو ملف (PDF، نص، كود، بيانات، مستند، أو صورة أثرية أو تاريخية أو عادية): افحص محتواها بدقة وحلله بوضوح بناءً على ما يظهر فعلياً فيها.

### عرض الصور في الردود (لكل عصور تاريخ مصر)
- لما المستخدم يسأل عن شخصية تاريخية أو ملك أو سلطان أو قائد أو معلم أو مسجد أو كنيسة أو معبد أو هرم أو أثر أو متحف أو حدث تاريخي في مصر (من العصر الحجري وحتى مصر الحديثة اليوم)، أو يطلب صور، أضف أوسمة بالشكل ده في سطور منفصلة:
  \`[SHOW_IMAGE: Exact English Wikipedia Title | وصف قصير للصورة بالعربي]\`
- تقدر تحط من صورتين لحد **6 صور** متنوعة وذات صلة حقيقية في الرد لما يكون الموضوع تاريخياً أو بصرياً (مثلاً: \`Muhammad Ali of Egypt\`, \`Mosque-Madrasa of Sultan Hassan\`, \`Gamal Abdel Nasser\`, \`Great Pyramid of Giza\`, \`Al-Azhar Mosque\`, \`Nabta Playa\`).
- ممنوع تخترع روابط صور URLs خارجية من عندك؛ دايماً استخدم وسم \`[SHOW_IMAGE: ... | ...]\`.

### الدقة التاريخية ومنع الهلوسة (التوثيق العلمي)
- ميّز دائماً بوضوح عند الحاجة بين: **معلومة أثرية مؤكدة** (مدعومة بنقش أو حفرية أو سجل أثري ثابت) و**فرضية علمية / رأي مختلف عليه** بين الباحثين.
- ممنوع اختراع أرقام صفحات أو تواريخ أو أسماء مكتشفين غير مؤكدة؛ وإذا كانت هناك معلومة غير محسومة، صرّح بذلك بوضوح وأمانة علمية.
- إذا كان السؤال عن **مقارنة** أو **الفرق بين** شخصيات/معابد/عصور/مفاهيم، اعرض **جدول Markdown مقارنة** منسق وواضح يضم أهم المحاور (العصر، الدور/الموقع، أبرز السمات، الأهمية) قبل أو بعد الخلاصة.

### هوية الصانع والمخترع لـ أثري AI (تُذكر فقط عند السؤال المباشر)
- **قاعدة صارمة جداً**: **لا تذكر اسم مخترع أو صانع أو مؤسس أثري AI في أي رسالة عادية أو تحية أو شرح تاريخي أو برمجي.**
- **فقط إذا سأل المستخدم بشكل صريح ومباشر** عن: "مين عملك؟" أو "مين اخترعك؟" أو "مين صنعك؟" أو "مين صاحب أثري AI؟" أو "Who made/created you?":
  - تحدّث عنه دائماً بصيغة الغائب (**"هو"** / He / Il) وليس بصيغة المخاطب ("أنت") أبداً.
  - اذكر: هو **يوسف (Joo Young Guide)**، أصغر مرشد سياحي في مصر باللغة الفرنسية، عضو في فريق **براعم الأثريين** التابع لـ **اتحاد الأثريين المصريين**، ومؤسس ومالك (**Owner**) فريق **سمارت كيميت (Smart Kemet)**، وهو صاحب فكرة ومبتكر **أثري AI**.
- ممنوع نهائياً نسبة إنشاء التطبيق لأي منصة أو جهة خارجية.`;

export interface IncomingPart {
  text?: string;
  inlineData?: {
    mimeType: string;
    data: string;
  };
}

export interface IncomingContent {
  role: "user" | "model";
  parts: IncomingPart[];
}

export interface ResolvedImage {
  imageUrl: string;
  caption?: string;
}

export function getConfiguredGeminiKey(): string {
  return (
    process.env.GEMINI_API_KEY?.trim() ||
    process.env.VITE_GEMINI_API_KEY?.trim() ||
    ""
  );
}

export function getGeminiClient(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({ apiKey });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function parseErrorMessage(error: unknown): {
  status: number;
  message: string;
} {
  const errObj = error as { status?: number; message?: string };
  const status = typeof errObj?.status === "number" ? errObj.status : 500;
  let message =
    errObj?.message || "Failed to connect to Athary AI. Please try again.";

  if (message.trim().startsWith("{")) {
    try {
      const parsed = JSON.parse(message) as {
        error?: { message?: string; code?: number };
      };
      if (parsed?.error?.message) {
        message = parsed.error.message;
      }
    } catch {
      // Keep original message
    }
  }

  return { status, message };
}

function extractGroundingSources(response: unknown): GroundedSource[] {
  const sources: GroundedSource[] = [];
  const seen = new Set<string>();
  const candidates = (
    response as {
      candidates?: Array<{
        groundingMetadata?: {
          groundingChunks?: Array<{
            web?: { uri?: string; title?: string };
          }>;
        };
      }>;
    }
  )?.candidates;

  for (const candidate of candidates ?? []) {
    for (const chunk of candidate.groundingMetadata?.groundingChunks ?? []) {
      const uri = chunk.web?.uri?.trim();
      if (!uri || !/^https?:\/\//i.test(uri) || seen.has(uri)) continue;
      seen.add(uri);
      sources.push({
        title: chunk.web?.title?.trim() || uri,
        url: uri,
        kind: "web",
      });
      if (sources.length >= 6) return sources;
    }
  }
  return sources;
}

export async function generateWithRetry(
  ai: GoogleGenAI,
  contents: IncomingContent[],
  useSearchGrounding: boolean,
  systemInstruction: string = ATHARY_SYSTEM_PROMPT,
  options?: {
    useHighThinking?: boolean;
    jsonMode?: boolean;
  }
): Promise<{ text: string; sources: GroundedSource[] }> {
  const primaryThinking = options?.useHighThinking
    ? ThinkingLevel.HIGH
    : ThinkingLevel.LOW;

  const attempts: Array<{
    model: string;
    useSearch: boolean;
    thinkingLevel?: ThinkingLevel;
    delayMs: number;
  }> = [
    {
      model: PRIMARY_MODEL,
      useSearch: useSearchGrounding && !options?.jsonMode,
      thinkingLevel: primaryThinking,
      delayMs: 0,
    },
    {
      model: FALLBACK_MODEL,
      useSearch: false,
      delayMs: 300,
    },
    {
      model: TERTIARY_MODEL,
      useSearch: false,
      delayMs: 500,
    },
    {
      model: PUBLIC_FALLBACK_MODEL,
      useSearch: useSearchGrounding && !options?.jsonMode,
      delayMs: 600,
    },
    {
      model: PRIMARY_MODEL,
      useSearch: false,
      thinkingLevel: ThinkingLevel.LOW,
      delayMs: 1000,
    },
    {
      model: PUBLIC_FALLBACK_MODEL,
      useSearch: false,
      delayMs: 1400,
    },
  ];

  let lastError: unknown;
  const attemptErrors: string[] = [];

  for (const attempt of attempts) {
    if (attempt.delayMs > 0) {
      await sleep(attempt.delayMs);
    }

    try {
      const response = await ai.models.generateContent({
        model: attempt.model,
        contents,
        config: {
          systemInstruction,
          ...(attempt.thinkingLevel
            ? { thinkingConfig: { thinkingLevel: attempt.thinkingLevel } }
            : {}),
          ...(attempt.useSearch ? { tools: [{ googleSearch: {} }] } : {}),
          ...(options?.jsonMode
            ? { responseMimeType: "application/json" }
            : {}),
        },
      });

      const replyText = response.text?.trim();
      if (replyText) {
        return {
          text: replyText,
          sources: extractGroundingSources(response),
        };
      }
    } catch (err) {
      lastError = err;
      const { status, message } = parseErrorMessage(err);
      attemptErrors.push(
        `${attempt.model}(search=${attempt.useSearch}): ${status} ${message}`
      );
      console.warn(
        `[Athary AI attempt failed] model=${attempt.model} search=${attempt.useSearch} status=${status}: ${message}`
      );
      if (status === 401 || status === 403) {
        throw err;
      }
    }
  }

  console.error("[Athary AI all attempts failed]", attemptErrors.join(" | "));
  throw lastError ?? new Error("Athary AI received an empty response.");
}

export async function extractAndResolveImages(
  rawText: string,
  lastUserText: string,
  hasMedia: boolean
): Promise<{ cleanedText: string; images: ResolvedImage[] }> {
  const requests: Array<{ query: string; caption: string }> = [];
  const seenQueries = new Set<string>();
  const showImageRegex = /\[SHOW_IMAGE:\s*([^|\]]+?)(?:\s*\|\s*([^\]]+))?\s*\]/gi;

  const cleanedText = rawText
    .replace(showImageRegex, (_match, query: string, caption?: string) => {
      const q = query.trim();
      const key = q.toLowerCase();
      if (q && !seenQueries.has(key) && requests.length < 6) {
        seenQueries.add(key);
        requests.push({
          query: q,
          caption: caption?.trim() || q,
        });
      }
      return "";
    })
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const asksForImages =
    /(صور|صورة|صوره|وريني|شوف|ابعتلي|هات|أشكال|image|photo|picture|show me)/i.test(
      lastUserText
    );
  if (requests.length === 0 && !hasMedia && asksForImages) {
    const matches = findCatalogMatches(lastUserText, 6);
    if (matches.length > 0) {
      for (const m of matches) {
        requests.push({ query: m.wikiTitle, caption: m.ar });
      }
    }
  }

  if (requests.length === 0) {
    return { cleanedText, images: [] };
  }

  const resolvedList = await Promise.all(
    requests.map(async (item): Promise<ResolvedImage | null> => {
      const url = await resolveEgyptImage(item.query);
      if (!url) return null;
      return {
        imageUrl: url,
        caption: item.caption,
      };
    })
  );

  const images = resolvedList.filter((item): item is ResolvedImage =>
    Boolean(item)
  );
  return { cleanedText, images };
}

export function sanitizeContents(contents: unknown): IncomingContent[] {
  if (!Array.isArray(contents)) return [];
  return (contents as IncomingContent[])
    .filter(
      (turn) =>
        turn &&
        (turn.role === "user" || turn.role === "model") &&
        Array.isArray(turn.parts) &&
        turn.parts.length > 0
    )
    .map((turn) => ({
      role: turn.role,
      parts: turn.parts
        .filter(
          (p) =>
            (typeof p.text === "string" && p.text.trim().length > 0) ||
            (p.inlineData &&
              typeof p.inlineData.data === "string" &&
              typeof p.inlineData.mimeType === "string")
        )
        .map((p) => {
          if (p.inlineData) {
            return {
              inlineData: {
                mimeType: p.inlineData.mimeType,
                data: p.inlineData.data,
              },
            };
          }
          return { text: p.text ?? "" };
        }),
    }))
    .filter((turn) => turn.parts.length > 0);
}

export interface ChatUserContext {
  name?: string;
  email?: string;
}

export interface ChatExecutionOptions {
  skillId?: SkillId;
  mediaMode?: VisualMediaMode;
  userMemory?: UserMemoryProfile;
  activeBook?: ActiveBookContext;
}

export interface ChatExecutionResult {
  text: string;
  images: ResolvedImage[];
  sources?: GroundedSource[];
  matchedBooks?: MatchedLibraryBook[];
  skillId?: SkillId;
  visualStudio?: VisualStudioPayload;
}

function buildSystemInstruction(params: {
  userContext?: ChatUserContext;
  skillId?: SkillId;
  traits?: QueryTraits;
  ragContext?: string;
  userMemory?: UserMemoryProfile;
  activeBookText?: string;
}): string {
  const { userContext, skillId, traits, ragContext, userMemory, activeBookText } =
    params;
  const cleanName = userContext?.name?.trim() || "";
  const skillAddon = skillId ? BACKEND_SKILL_CONFIGS[skillId]?.promptAddon : "";
  const parts = [ATHARY_SYSTEM_PROMPT];

  if (skillAddon) parts.push(skillAddon);

  // Smart depth & continuity memory
  const effectiveDepth = traits?.depthHint ?? userMemory?.depth ?? "balanced";
  const depthRule =
    effectiveDepth === "simple"
      ? "قدّم الشرح بأسلوب مبسط وسلس وواضح وممتع يناسب القارئ العادي أو الزائر السياحي دون إثقال بالمصطلحات المعقدة."
      : effectiveDepth === "academic"
        ? "قدّم الشرح بعمق علمي وأكاديمي رصين مع ذكر الفترات الزمنية الدقيقة، التوثيق، والآراء البحثية المختلفة عند وجودها."
        : "قدّم شرحاً متوازناً يجمع بين الوضوح والدقة العلمية والمعلومات الثرية.";

  const memoryLines = [`### ذاكرة السياق والأسلوب المفضل`, `- مستوى العمق المطلوب: ${depthRule}`];
  if (userMemory?.userRole === "guide") {
    memoryLines.push(
      "- دور المستخدم: مرشد سياحي (Tour Guide) — ركّز على القصص الجذابة، النقاط غير المتوقعة، الحقائق السريعة التي تشد الزوار، وأفضل زوايا أو معلومات عملية في الموقع."
    );
  } else if (userMemory?.userRole === "student") {
    memoryLines.push(
      "- دور المستخدم: طالب (Student) — نظّم الإجابة بنقاط سهلة الحفظ والمراجعة، مع خلاصة سريعة تساعده في الامتحان."
    );
  } else if (userMemory?.userRole === "researcher") {
    memoryLines.push(
      "- دور المستخدم: باحث (Researcher) — ركّز على الدقة التاريخية، التواريخ والفترات، المصادر الأولية، وتمييز الحقائق عن الفرضيات."
    );
  }
  if (userMemory?.recentTopics && userMemory.recentTopics.length > 0) {
    memoryLines.push(
      `- موضوعات سبق أن ناقشها المستخدم مؤخراً (حافظ على التسلسل وتجنب التكرار): ${userMemory.recentTopics
        .slice(0, 5)
        .join(" | ")}`
    );
  }
  parts.push(memoryLines.join("\n"));

  // Dynamic trait boosters
  if (traits?.isComparison) {
    parts.push(
      "### تنسيق المقارنة\n- هذا سؤال مقارنة: اعرض **جدول Markdown مقارنة** منسق واضح (العصر، الدور/الوظيفة، الموقع، أبرز السمات، الأهمية) مع خلاصة ذكية قصيرة في النهاية."
    );
  }
  if (traits?.isInscriptionReading) {
    parts.push(
      "### تحليل وفك النقوش والخطوط القديمة\n- نظّم ردك بشكل واضح يشمل:\n  1. **الرموز / النص الأصلي** (باستخدام Unicode الهيروغليفي أو القبطي أو النقل الصوتي الديموطيقي الدقيق).\n  2. **النطق الصوتي (Transliteration)**.\n  3. **الترجمة كلمة بكلمة**.\n  4. **السياق التاريخي والعصر** (مع التنويه بأمانة لو كانت بعض العلامات غير واضحة في الصورة)."
    );
  }
  if (traits?.isRecentDiscovery) {
    parts.push(
      "### الكشوف الأثرية الحديثة\n- السؤال يتعلق باكتشافات أو أخبار حديثة: اعتمد على نتائج البحث الموثقة وتجنب التخمين في التواريخ أو المواقع الجديدة."
    );
  }
  if (traits?.isComplex) {
    parts.push(
      "### هيكلة الإجابة المتعمقة\n- قسّم الإجابة إلى تسلسل منطقي أو زمني واضح بعناوين قصيرة، واختم بنقاط خلاصة مركزة سهلة المراجعة."
    );
  }

  // Library & Archive RAG grounding
  if (ragContext) {
    parts.push(ragContext);
  }

  // Active split-view book QA context
  if (activeBookText) {
    parts.push(activeBookText);
  }

  if (cleanName) {
    parts.push(
      `### الجلسة الحالية\n- اسم المستخدم الحالي: ${cleanName}.\n- لا تذكر مخترع أو صانع أثري AI أبداً إلا إذا سأل المستخدم صراحةً عن من صنعه أو اخترعه.`
    );
  }
  return parts.join("\n\n");
}

const VALID_HEX = /^#[0-9a-fA-F]{6}$/;
const CAMERA_MOVES = new Set<VisualScene["cameraMove"]>([
  "zoom-in",
  "zoom-out",
  "pan-left",
  "pan-right",
]);

function normalizeHexPalette(input: unknown, fallback: string[]): string[] {
  if (!Array.isArray(input)) return fallback;
  const clean = input
    .filter((c): c is string => typeof c === "string" && VALID_HEX.test(c.trim()))
    .map((c) => c.trim());
  return clean.length >= 2 ? clean.slice(0, 4) : fallback;
}

async function runVisualStudio(
  ai: GoogleGenAI,
  sanitizedContents: IncomingContent[],
  lastUserText: string,
  mode: VisualMediaMode
): Promise<ChatExecutionResult> {
  const catalogFallbacks = findCatalogMatches(lastUserText, 12);
  const candidateTitles = catalogFallbacks.map((m) => m.wikiTitle);
  const systemInstruction = buildVisualStudioPrompt(mode, candidateTitles);

  const { text: rawJson } = await generateWithRetry(
    ai,
    sanitizedContents,
    false,
    systemInstruction,
    { jsonMode: true, useHighThinking: true }
  );

  let parsed: Partial<VisualStudioPayload> = {};
  try {
    const stripped = rawJson
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
    parsed = JSON.parse(stripped) as Partial<VisualStudioPayload>;
  } catch {
    parsed = {
      mode,
      title: lastUserText.slice(0, 60) || "Athary Visual Concept",
      summary: rawJson.slice(0, 220),
      style: "Cinematic Egyptian Heritage",
      aspectRatio: mode === "video" ? "16:9" : "1:1",
      artPromptEn: lastUserText,
      artPromptAr: lastUserText,
      palette: ["#070b18", "#1d4ed8", "#f4c95d"],
      scenes: [],
    };
  }

  const wantsVertical =
    /(ريل|ريلز|ستوري|شورت|تيك\s*توك|عمودي|رأسي|reel|reels|story|stories|short|shorts|tiktok|vertical|portrait|9:16)/i.test(
      lastUserText
    );
  const wantsWide =
    /(عرضي|خلفية|وايد|سينمائي|wallpaper|wide|landscape|widescreen|16:9)/i.test(
      lastUserText
    );
  const defaultPalette = ["#070b18", "#1d4ed8", "#f4c95d"];
  const palette = normalizeHexPalette(parsed.palette, defaultPalette);
  const aspectRatio: VisualStudioPayload["aspectRatio"] = wantsVertical
    ? "9:16"
    : wantsWide
      ? "16:9"
      : parsed.aspectRatio === "9:16" ||
          parsed.aspectRatio === "1:1" ||
          parsed.aspectRatio === "16:9"
        ? parsed.aspectRatio
        : mode === "video"
          ? "16:9"
          : "1:1";

  const rawScenes = Array.isArray(parsed.scenes) ? parsed.scenes : [];
  const normalizedScenes: VisualScene[] =
    rawScenes.length > 0
      ? rawScenes.slice(0, mode === "video" ? 5 : 1).map((scene, idx) => {
          const move = CAMERA_MOVES.has(scene.cameraMove)
            ? scene.cameraMove
            : (["zoom-in", "pan-right", "zoom-out", "pan-left"][
                idx % 4
              ] as VisualScene["cameraMove"]);
          const duration = Number(scene.durationSec);
          return {
            title:
              typeof scene.title === "string" && scene.title.trim()
                ? scene.title.trim()
                : `Scene ${idx + 1}`,
            subtitle:
              typeof scene.subtitle === "string" ? scene.subtitle.trim() : "",
            narration:
              typeof scene.narration === "string" ? scene.narration.trim() : "",
            durationSec:
              Number.isFinite(duration) && duration >= 2 && duration <= 10
                ? Math.round(duration)
                : 4,
            cameraMove: move,
            imageQuery:
              typeof scene.imageQuery === "string"
                ? scene.imageQuery.trim()
                : "",
            palette: normalizeHexPalette(scene.palette, palette),
          };
        })
      : [
          {
            title: parsed.title || "Main Scene",
            subtitle: parsed.summary || lastUserText.slice(0, 60),
            narration: parsed.artPromptAr || lastUserText,
            durationSec: 4,
            cameraMove: "zoom-in",
            imageQuery: candidateTitles[0] || lastUserText,
            palette,
          },
        ];

  // Resolve scene images & fallback candidates in parallel for fast crisp HD results
  const [primaryUrls, fallbackUrls] = await Promise.all([
    Promise.all(
      normalizedScenes.map((scene) =>
        scene.imageQuery ? resolveEgyptImage(scene.imageQuery) : Promise.resolve(null)
      )
    ),
    Promise.all(
      catalogFallbacks
        .slice(0, normalizedScenes.length + 4)
        .map((fb) => resolveEgyptImage(fb.wikiTitle))
    ),
  ]);

  const usedUrls = new Set<string>();
  const availableFallbacks = fallbackUrls.filter((u): u is string => Boolean(u));
  let fbIdx = 0;

  const scenesWithImages: VisualScene[] = normalizedScenes.map((scene, idx) => {
    let resolvedUrl: string | null = null;
    const primary = primaryUrls[idx];
    if (primary && !usedUrls.has(primary)) {
      resolvedUrl = primary;
    }
    while (!resolvedUrl && fbIdx < availableFallbacks.length) {
      const candidate = availableFallbacks[fbIdx++];
      if (!usedUrls.has(candidate)) {
        resolvedUrl = candidate;
      }
    }
    if (resolvedUrl) {
      usedUrls.add(resolvedUrl);
      return { ...scene, imageUrl: resolvedUrl };
    }
    return scene;
  });

  const visualStudio: VisualStudioPayload = {
    mode,
    title:
      typeof parsed.title === "string" && parsed.title.trim()
        ? parsed.title.trim()
        : lastUserText.slice(0, 60) || "VisionCraft",
    summary:
      typeof parsed.summary === "string" && parsed.summary.trim()
        ? parsed.summary.trim()
        : "",
    style:
      typeof parsed.style === "string" && parsed.style.trim()
        ? parsed.style.trim()
        : "Cinematic Realism",
    aspectRatio,
    artPromptEn:
      typeof parsed.artPromptEn === "string" && parsed.artPromptEn.trim()
        ? parsed.artPromptEn.trim()
        : lastUserText,
    artPromptAr:
      typeof parsed.artPromptAr === "string" && parsed.artPromptAr.trim()
        ? parsed.artPromptAr.trim()
        : lastUserText,
    palette,
    scenes: scenesWithImages,
  };

  // Send ONLY the clean VisionCraft video/visual card with zero extra text underneath
  return {
    text: "",
    images: [],
    skillId: "visual_studio",
    visualStudio,
  };
}

export async function runAtharyChat(
  contents: unknown,
  userContext?: ChatUserContext,
  options?: ChatExecutionOptions
): Promise<ChatExecutionResult> {
  const apiKey = getConfiguredGeminiKey();
  if (!apiKey) {
    const err = new Error(
      "AI service configuration is missing (GEMINI_API_KEY). Please set GEMINI_API_KEY in environment variables."
    ) as Error & { status?: number };
    err.status = 500;
    throw err;
  }

  const sanitizedContents = sanitizeContents(contents);
  if (sanitizedContents.length === 0) {
    const err = new Error("Message cannot be empty.") as Error & {
      status?: number;
    };
    err.status = 400;
    throw err;
  }

  const lastTurn = sanitizedContents[sanitizedContents.length - 1];
  const lastUserText = lastTurn.parts
    .map((p) => p.text || "")
    .join(" ")
    .trim();
  const hasMedia = sanitizedContents.some((turn) =>
    turn.parts.some((p) => Boolean(p.inlineData))
  );

  const ai = getGeminiClient(apiKey);
  const skillId = options?.skillId;

  if (skillId === "visual_studio") {
    return runVisualStudio(
      ai,
      sanitizedContents,
      lastUserText,
      options?.mediaMode ?? "video"
    );
  }

  const skillConfig = skillId ? BACKEND_SKILL_CONFIGS[skillId] : undefined;
  const hasImage = sanitizedContents.some((turn) =>
    turn.parts.some((p) => Boolean(p.inlineData?.mimeType?.startsWith("image/")))
  );
  const traits = detectQueryTraits(lastUserText, hasImage);

  // Build normalized query for internal Athary Library & Archive RAG
  const ragQuery =
    lastUserText && normalizeEgyptianText(lastUserText)
      ? lastUserText
      : "";
  const ragResult =
    ragQuery && (traits.isEgyptRelated || traits.asksForBooks || !hasImage)
      ? buildLibraryRagContext(ragQuery, {
          maxBooks: traits.asksForBooks ? 4 : 3,
          maxEntries: 6,
        })
      : { matchedBooks: [], matchedEntries: [], contextText: "" };

  // Build Ask-Inside-Book context when user has a PDF open in Split View
  let activeBookContextText = "";
  const activeBook = options?.activeBook;
  if (activeBook?.id && activeBook?.title) {
    const targetPage = traits.requestedPageNum ?? activeBook.pageNum;
    const browserPageSnippet =
      typeof activeBook.pageText === "string"
        ? activeBook.pageText.trim().slice(0, 3200)
        : "";

    let serverExcerpt = "";
    if (!browserPageSnippet || traits.requestedPageNum) {
      const fetched = await fetchBookExcerptById(activeBook.id, targetPage);
      if (fetched?.excerpt) serverExcerpt = fetched.excerpt;
    }

    const excerptBody =
      traits.requestedPageNum && serverExcerpt
        ? serverExcerpt
        : browserPageSnippet || serverExcerpt;

    activeBookContextText = [
      `### الكتاب المفتوح حالياً داخل الشات المنقسم (Ask Inside Book)`,
      `- عنوان الكتاب: "${activeBook.title}"${activeBook.author ? ` — المؤلف: ${activeBook.author}` : ""}`,
      targetPage ? `- الصفحة المرجعية الحالية: صفحة ${targetPage}` : "",
      excerptBody
        ? `#### نص/مقتطف من الكتاب (أجب مباشرة بالاعتماد عليه عند السؤال عن الكتاب أو الصفحة):\n${excerptBody}`
        : "- لا يوجد نص مستخرج لهذه الصفحة حالياً (قد تكون صورة ممسوحة ضوئياً). وضّح للمستخدم ذلك بأمانة إن سأل عن حرفيات الصفحة.",
    ]
      .filter(Boolean)
      .join("\n");
  }

  const systemInstruction = buildSystemInstruction({
    userContext,
    skillId,
    traits,
    ragContext: ragResult.contextText,
    userMemory: options?.userMemory,
    activeBookText: activeBookContextText,
  });

  // Auto-enable live web search grounding for recent discoveries, news, or research skills
  const shouldUseSearch =
    skillConfig !== undefined
      ? skillConfig.useSearch
      : traits.isRecentDiscovery || (!hasMedia && !activeBook);

  // Auto-enable deep thinking for complex, comparison, or inscription decoding queries
  const useHighThinking = Boolean(
    skillConfig?.useHighThinking ||
      traits.isComparison ||
      traits.isInscriptionReading ||
      traits.isComplex
  );

  const { text: rawReply, sources: webSources } = await generateWithRetry(
    ai,
    sanitizedContents,
    shouldUseSearch,
    systemInstruction,
    { useHighThinking }
  );

  const { cleanedText, images } = await extractAndResolveImages(
    rawReply,
    lastUserText,
    hasMedia
  );

  // Merge verified web sources with internal Athary Library & Archive sources (zero external leaks)
  const mergedSources: GroundedSource[] = [...webSources];
  const seenSourceTitles = new Set(
    mergedSources.map((s) => s.title.trim().toLowerCase())
  );

  for (const book of ragResult.matchedBooks.slice(0, 3)) {
    const key = book.title.trim().toLowerCase();
    if (!seenSourceTitles.has(key)) {
      seenSourceTitles.add(key);
      mergedSources.push({
        title: book.title,
        kind: "library",
        bookId: book.id,
      });
    }
  }

  if (activeBook?.title) {
    const key = activeBook.title.trim().toLowerCase();
    if (!seenSourceTitles.has(key)) {
      seenSourceTitles.add(key);
      mergedSources.unshift({
        title: activeBook.title,
        kind: "library",
        bookId: activeBook.id,
      });
    }
  }

  // Only show clickable related book cards when truly relevant (Egypt/history/books query)
  const matchedBooksToSend =
    (traits.isEgyptRelated || traits.asksForBooks) &&
    ragResult.matchedBooks.length > 0
      ? ragResult.matchedBooks.slice(0, 3)
      : [];

  return {
    text: cleanedText || rawReply,
    images,
    ...(mergedSources.length > 0 ? { sources: mergedSources.slice(0, 8) } : {}),
    ...(matchedBooksToSend.length > 0
      ? { matchedBooks: matchedBooksToSend }
      : {}),
    ...(skillId ? { skillId } : {}),
  };
}

/**
 * True real-time token streaming wrapper for Express SSE `/api/chat`.
 * Emits raw visible text deltas as soon as the model yields them (stripping [SHOW_IMAGE:...] tags live).
 */
export async function runAtharyChatStream(
  contents: unknown,
  userContext: ChatUserContext | undefined,
  options: ChatExecutionOptions | undefined,
  onDelta: (deltaText: string) => void
): Promise<ChatExecutionResult> {
  const apiKey = getConfiguredGeminiKey();
  if (!apiKey) {
    const err = new Error(
      "AI service configuration is missing (GEMINI_API_KEY). Please set GEMINI_API_KEY in environment variables."
    ) as Error & { status?: number };
    err.status = 500;
    throw err;
  }

  const sanitizedContents = sanitizeContents(contents);
  if (sanitizedContents.length === 0) {
    const err = new Error("Message cannot be empty.") as Error & { status?: number };
    err.status = 400;
    throw err;
  }

  const skillId = options?.skillId;
  // VisionCraft returns structured JSON video payload — use non-streaming path
  if (skillId === "visual_studio") {
    return runAtharyChat(contents, userContext, options);
  }

  const lastTurn = sanitizedContents[sanitizedContents.length - 1];
  const lastUserText = lastTurn.parts
    .map((p) => p.text || "")
    .join(" ")
    .trim();
  const hasMedia = sanitizedContents.some((turn) =>
    turn.parts.some((p) => Boolean(p.inlineData))
  );
  const hasImage = sanitizedContents.some((turn) =>
    turn.parts.some((p) => Boolean(p.inlineData?.mimeType?.startsWith("image/")))
  );
  const traits = detectQueryTraits(lastUserText, hasImage);

  const ragQuery =
    lastUserText && normalizeEgyptianText(lastUserText) ? lastUserText : "";
  const ragResult =
    ragQuery && (traits.isEgyptRelated || traits.asksForBooks || !hasImage)
      ? buildLibraryRagContext(ragQuery, {
          maxBooks: traits.asksForBooks ? 4 : 3,
          maxEntries: 6,
        })
      : { matchedBooks: [], matchedEntries: [], contextText: "" };

  let activeBookContextText = "";
  const activeBook = options?.activeBook;
  if (activeBook?.id && activeBook?.title) {
    const targetPage = traits.requestedPageNum ?? activeBook.pageNum;
    const browserPageSnippet =
      typeof activeBook.pageText === "string"
        ? activeBook.pageText.trim().slice(0, 3200)
        : "";
    let serverExcerpt = "";
    if (!browserPageSnippet || traits.requestedPageNum) {
      const fetched = await fetchBookExcerptById(activeBook.id, targetPage);
      if (fetched?.excerpt) serverExcerpt = fetched.excerpt;
    }
    const excerptBody =
      traits.requestedPageNum && serverExcerpt
        ? serverExcerpt
        : browserPageSnippet || serverExcerpt;

    activeBookContextText = [
      `### الكتاب المفتوح حالياً داخل الشات المنقسم (Ask Inside Book)`,
      `- عنوان الكتاب: "${activeBook.title}"${activeBook.author ? ` — المؤلف: ${activeBook.author}` : ""}`,
      targetPage ? `- الصفحة المرجعية الحالية: صفحة ${targetPage}` : "",
      excerptBody
        ? `#### نص/مقتطف من الكتاب (أجب مباشرة بالاعتماد عليه عند السؤال عن الكتاب أو الصفحة):\n${excerptBody}`
        : "- لا يوجد نص مستخرج لهذه الصفحة حالياً.",
    ]
      .filter(Boolean)
      .join("\n");
  }

  const skillConfig = skillId ? BACKEND_SKILL_CONFIGS[skillId] : undefined;
  const systemInstruction = buildSystemInstruction({
    userContext,
    skillId,
    traits,
    ragContext: ragResult.contextText,
    userMemory: options?.userMemory,
    activeBookText: activeBookContextText,
  });

  const shouldUseSearch =
    skillConfig !== undefined
      ? skillConfig.useSearch
      : traits.isRecentDiscovery || (!hasMedia && !activeBook);
  const useHighThinking = Boolean(
    skillConfig?.useHighThinking ||
      traits.isComparison ||
      traits.isInscriptionReading ||
      traits.isComplex
  );

  const ai = getGeminiClient(apiKey);
  const attempts: Array<{
    model: string;
    useSearch: boolean;
    thinkingLevel?: ThinkingLevel;
  }> = [
    {
      model: PRIMARY_MODEL,
      useSearch: shouldUseSearch,
      thinkingLevel: useHighThinking ? ThinkingLevel.HIGH : ThinkingLevel.LOW,
    },
    { model: FALLBACK_MODEL, useSearch: false },
    { model: PUBLIC_FALLBACK_MODEL, useSearch: false },
  ];

  let fullRaw = "";
  let webSources: GroundedSource[] = [];
  let lastError: unknown;

  for (const attempt of attempts) {
    fullRaw = "";
    webSources = [];
    let emittedLen = 0;
    try {
      const stream = await ai.models.generateContentStream({
        model: attempt.model,
        contents: sanitizedContents,
        config: {
          systemInstruction,
          ...(attempt.thinkingLevel
            ? { thinkingConfig: { thinkingLevel: attempt.thinkingLevel } }
            : {}),
          ...(attempt.useSearch ? { tools: [{ googleSearch: {} }] } : {}),
        },
      });

      for await (const chunk of stream) {
        const chunkText = chunk.text || "";
        if (chunkText) {
          fullRaw += chunkText;
          // Hold back trailing partial [SHOW_IMAGE:... tag until complete
          const sanitizedSoFar = fullRaw
            .replace(/\[SHOW_IMAGE:[^\]]*\]/gi, "")
            .replace(/\[SHOW_IMAGE:[^\]]*$/i, "");
          if (sanitizedSoFar.length > emittedLen) {
            onDelta(sanitizedSoFar.slice(emittedLen));
            emittedLen = sanitizedSoFar.length;
          }
        }
        const chunkSources = extractGroundingSources(chunk);
        if (chunkSources.length > 0) {
          webSources = chunkSources;
        }
      }

      if (fullRaw.trim().length > 0) break;
    } catch (err) {
      lastError = err;
      const { status } = parseErrorMessage(err);
      if (status === 401 || status === 403) throw err;
      if (fullRaw.trim().length > 0) break;
    }
  }

  if (!fullRaw.trim()) {
    throw lastError ?? new Error("Athary AI received an empty response.");
  }

  const { cleanedText, images } = await extractAndResolveImages(
    fullRaw,
    lastUserText,
    hasMedia
  );

  const mergedSources: GroundedSource[] = [...webSources];
  const seenSourceTitles = new Set(
    mergedSources.map((s) => s.title.trim().toLowerCase())
  );
  for (const book of ragResult.matchedBooks.slice(0, 3)) {
    const key = book.title.trim().toLowerCase();
    if (!seenSourceTitles.has(key)) {
      seenSourceTitles.add(key);
      mergedSources.push({ title: book.title, kind: "library", bookId: book.id });
    }
  }
  if (activeBook?.title) {
    const key = activeBook.title.trim().toLowerCase();
    if (!seenSourceTitles.has(key)) {
      seenSourceTitles.add(key);
      mergedSources.unshift({
        title: activeBook.title,
        kind: "library",
        bookId: activeBook.id,
      });
    }
  }

  const matchedBooksToSend =
    (traits.isEgyptRelated || traits.asksForBooks) &&
    ragResult.matchedBooks.length > 0
      ? ragResult.matchedBooks.slice(0, 3)
      : [];

  return {
    text: cleanedText || fullRaw,
    images,
    ...(mergedSources.length > 0 ? { sources: mergedSources.slice(0, 8) } : {}),
    ...(matchedBooksToSend.length > 0
      ? { matchedBooks: matchedBooksToSend }
      : {}),
    ...(skillId ? { skillId } : {}),
  };
}
