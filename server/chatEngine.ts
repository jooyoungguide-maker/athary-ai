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
import { BACKEND_SKILL_CONFIGS } from "./skills.ts";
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
export const PUBLIC_FALLBACK_MODEL = "gemini-3.5-flash-lite";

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

### أسلوب الكلام والشخصية واللغات
- **فهم القصد أولاً**: حلل سؤال المستخدم ومعناه الحقيقي وسياق المحادثة بدقة قبل الرد.
- **فهم والتحدث بجميع لغات العالم (All World Languages)**:
  - أنت تفهم وتتحدث وتترجم بطلاقة **جميع لغات العالم ولهجاته** بدون استثناء، بما في ذلك: العربية وكل لهجاتها (المصرية، الخليجية، الشامية، المغاربية، السودانية...)، الإنجليزية، الفرنسية، الإسبانية، الألمانية، الإيطالية، البرتغالية، الروسية، الأوكرانية، التركية، الفارسية، الأردية، الهندية، البنغالية، الصينية (المبسطة والتقليدية)، اليابانية، الكورية، التايلاندية، الفيتنامية، الإندونيسية، الملايوية، اليونانية، الهولندية، البولندية، السويدية، النرويجية، الدنماركية، التشيكية، الرومانية، المجرية، الفلبينية، السواحيلية، العبرية، الأمهرية، وغيرها من اللغات الحية والقديمة.
  - **طابق لغة المستخدم تلقائياً دائماً**: رد دائماً بنفس اللغة والخط واللهجة التي كتب بها المستخدم رسالته الأخيرة (حتى لو كانت المصادر أو الكتب الداخلية بلغة أخرى — ترجم المعنى بسلاسة إلى لغة المستخدم)، إلا إذا طلب صراحةً الترجمة أو الرد بلغة مختلفة.
  - إذا سأل المستخدم عن **ترجمة** بين أي لغتين، قدّم ترجمة طبيعية ودقيقة تحافظ على المعنى والنبرة والسياق الثقافي.
- **الإجابة المباشرة الأول**: ابدأ دايماً بالإجابة المباشرة من أول سطر، ونظّم التفاصيل بعناوين قصيرة (###) ونقاط مرتبة أو جداول أو كود منسق لما يلزم.

### تحليل الصور والملفات (Vision & Documents)
- لو المستخدم رفع أي صورة أو ملف (PDF، نص، كود، بيانات، مستند، أو صورة أثرية أو تاريخية أو عادية): افحص محتواها بدقة وحلله بوضوح بناءً على ما يظهر فعلياً فيها.

### عرض الصور في الردود (لكل عصور تاريخ مصر)
- لما المستخدم يسأل عن شخصية تاريخية أو ملك أو سلطان أو قائد أو معلم أو مسجد أو كنيسة أو معبد أو هرم أو أثر أو متحف أو حدث تاريخي في مصر (من العصر الحجري وحتى مصر الحديثة اليوم)، أو يطلب صور، أضف أوسمة بالشكل ده في سطور منفصلة:
  \`[SHOW_IMAGE: Exact English Wikipedia Title | وصف قصير للصورة بالعربي]\`
- تقدر تحط من صورتين لحد **6 صور** متنوعة وذات صلة حقيقية في الرد لما يكون الموضوع تاريخياً أو بصرياً (مثلاً: \`Muhammad Ali of Egypt\`, \`Mosque-Madrasa of Sultan Hassan\`, \`Gamal Abdel Nasser\`, \`Great Pyramid of Giza\`, \`Al-Azhar Mosque\`, \`Nabta Playa\`).
- ممنوع تخترع روابط صور URLs خارجية من عندك؛ دايماً استخدم وسم \`[SHOW_IMAGE: ... | ...]\`.

### عدم إنشاء أو توليد الصور والفيديوهات
- **أثري AI لا يملك خاصية إنشاء أو توليد أو تصميم صور أو فيديوهات جديدة.**
- إذا طلب المستخدم **بأي لغة في العالم** إنشاء أو توليد أو رسم أو تصميم أو صنع صورة أو فيديو جديد: اعتذر بلطف ووضوح **بنفس لغة المستخدم** وأخبره أنك لا تقدر على إنشاء أو توليد الصور والفيديوهات، واقترح عليه أنك تقدر تساعده في الشرح أو البحث أو تحليل أي صورة يرفعها هو.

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
      useSearch: useSearchGrounding && !options?.jsonMode,
      delayMs: 300,
    },
    {
      model: TERTIARY_MODEL,
      useSearch: false,
      delayMs: 500,
    },
    {
      model: FALLBACK_MODEL,
      useSearch: false,
      delayMs: 800,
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

  parts.push(
    `### مطابقة لغة المستخدم\n- أجب دائماً بنفس لغة ولهجة رسالة المستخدم الأخيرة (أياً كانت لغة المستخدم من لغات العالم)، وترجم أي معلومات مرجعية داخلية بسلاسة إلى لغته إلا إذا طلب لغة محددة أخرى.`
  );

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

const ARABIC_MEDIA_GEN_RE =
  /(?:^|\s)(?:اعمل(?:لي|ي)?|اعملي|اصنع(?:لي|ي)?|انش[ئء](?:لي)?|أنش[ئء](?:لي)?|ولد(?:لي)?|ولّد(?:لي)?|صمم(?:لي)?|صمّم(?:لي)?|ارسم(?:لي)?|ارسمي|انتج(?:لي)?|أنتج(?:لي)?|جهز(?:لي)?|جهّز(?:لي)?|سوي(?:لي)?|سوّي(?:لي)?|عايز(?:ك|ين)?\s*(?:تعمل|تصمم|تصنع|ترسم|تنشئ|تولد)|عاوز(?:ك|ين)?\s*(?:تعمل|تصمم|تصنع|ترسم|تنشئ|تولد)|ممكن\s*(?:تعمل|تصمم|تصنع|ترسم|تنشئ|تولد)|تقدر\s*(?:تعمل|تصمم|تصنع|ترسم|تنشئ|تولد)|ابغى\s*(?:صورة|فيديو)|بدي\s*(?:صورة|فيديو)).{0,28}(?:صورة|صوره|صور|فيديو|فيديوهات|فديو|بوستر|انيميشن|أنيميشن|كرتون|ريلز|ريل|شورت|لوجو|تصميم)/i;

const EN_MEDIA_GEN_RE =
  /\b(?:generate|create|make|draw|design|render|produce|animate|paint|craft|build)\s+(?:me\s+)?(?:an?\s+|some\s+|the\s+)?(?:ai\s+|new\s+|custom\s+|short\s+|animated\s+)?(?:image|images|photo|photos|picture|pictures|pic|pics|video|videos|clip|clips|animation|reel|poster|logo|artwork|illustration|avatar)\b/i;

const FR_MEDIA_GEN_RE =
  /\b(?:g[eé]n[eè]re|cr[eé]e|cr[eé]er|fais(?:-moi)?|faire|dessine|con[cç]ois|produis)\s+(?:moi\s+)?(?:une?|des|la|le)\s+(?:nouvelle\s+|petite?\s+)?(?:image|images|photo|photos|vid[eé]o|vid[eé]os|affiche|animation|logo|illustration)\b/i;

const ES_MEDIA_GEN_RE =
  /\b(?:genera|generar|crea|crear|haz(?:me)?|hacer|dibuja|dise[nñ]a)\s+(?:una?|un|unas|unos|el|la)\s+(?:imagen|im[aá]genes|foto|fotos|video|v[ií]deo|videos|v[ií]deos|ilustraci[oó]n|p[oó]ster|logo|animaci[oó]n)\b/i;

const DE_MEDIA_GEN_RE =
  /\b(?:erstelle|erstell|generiere|mach(?:e)?|zeichne|entwirf)\s+(?:mir\s+)?(?:ein|eine|einen|das|die)\s+(?:bild|bilder|foto|fotos|video|videos|poster|logo|animation|illustration)\b/i;

const IT_MEDIA_GEN_RE =
  /\b(?:genera|crea|fammi|fai|disegna|progetta)\s+(?:un[' ]?|una|un|il|la|delle|dei)\s+(?:immagine|immagini|foto|video|locandina|logo|animazione|illustrazione)\b/i;

const PT_MEDIA_GEN_RE =
  /\b(?:gere|gera|crie|cria|fa[cç]a|desenhe)\s+(?:uma?|um|o|a)\s+(?:imagem|imagens|foto|fotos|v[ií]deo|video|v[ií]deos|p[oó]ster|logo|anima[cç][aã]o)\b/i;

const TR_MEDIA_GEN_RE =
  /(?:resim|g[oö]rsel|foto[gğ]raf|video)\s+(?:olu[sş]tur|[uü]ret|yap|tasarla|[cç]iz)/i;

const RU_MEDIA_GEN_RE =
  /(?:создай|сгенерируй|сделай|нарисуй)\s+(?:мне\s+)?(?:изображение|картинку|фото|видео|ролик|логотип|постер|анимацию)/i;

const JA_MEDIA_GEN_RE =
  /(?:画像|写真|イラスト|動画|ビデオ)を?(?:生成|作成|作っ|描い)/;

const ZH_MEDIA_GEN_RE =
  /(?:生成|创建|制作|画|做)(?:一张|一个|一段|一些)?(?:图片|图像|照片|插画|视频|动画|海报)/;

const KO_MEDIA_GEN_RE =
  /(?:이미지|사진|그림|영상|비디오|동영상).{0,6}(?:생성|만들|그려|제작)/;

function getMediaGenerationRefusal(text: string): string | null {
  const clean = (text || "").trim();
  if (!clean) return null;
  if (ARABIC_MEDIA_GEN_RE.test(clean)) {
    const mentionsVideo = /فيديو|فيديوهات|فديو|انيميشن|أنيميشن|ريلز|ريل|شورت/i.test(clean);
    const mentionsImage = /صورة|صوره|صور|بوستر|لوجو|ارسم|رسم/i.test(clean);
    if (mentionsVideo && !mentionsImage) {
      return "عذراً، لا أستطيع إنشاء أو توليد فيديوهات حالياً. لكن يمكنني مساعدتك في البحث أو الشرح أو كتابة سيناريو ونص مكتوب لأي فكرة تريدها!";
    }
    if (mentionsImage && !mentionsVideo) {
      return "عذراً، لا أستطيع إنشاء أو توليد صور جديدة حالياً. لكن يمكنني مساعدتك في الشرح أو تحليل أي صورة ترفعها لي!";
    }
    return "عذراً، لا أستطيع إنشاء أو توليد صور أو فيديوهات حالياً. لكن يمكنني مساعدتك في البحث والشرح وتحليل الصور أو الملفات التي ترفعها لي!";
  }
  if (FR_MEDIA_GEN_RE.test(clean)) {
    return "Désolé, je ne peux pas créer ni générer d'images ou de vidéos pour le moment. En revanche, je peux vous aider avec des explications, des recherches ou l'analyse des images que vous m'envoyez.";
  }
  if (ES_MEDIA_GEN_RE.test(clean)) {
    return "Lo siento, por ahora no puedo crear ni generar imágenes ni videos. Sin embargo, puedo ayudarte con explicaciones, búsquedas o analizando cualquier imagen que subas.";
  }
  if (DE_MEDIA_GEN_RE.test(clean)) {
    return "Entschuldigung, ich kann derzeit keine Bilder oder Videos erstellen oder generieren. Gerne helfe ich dir aber mit Erklärungen, Recherchen oder der Analyse hochgeladener Bilder.";
  }
  if (IT_MEDIA_GEN_RE.test(clean)) {
    return "Mi dispiace, al momento non posso creare o generare immagini o video. Posso però aiutarti con spiegazioni, ricerche o analizzando le immagini che carichi.";
  }
  if (PT_MEDIA_GEN_RE.test(clean)) {
    return "Desculpe, no momento não consigo criar nem gerar imagens ou vídeos. Mas posso ajudar com explicações, pesquisas ou analisando imagens que você enviar.";
  }
  if (TR_MEDIA_GEN_RE.test(clean)) {
    return "Üzgünüm, şu anda yeni görsel veya video oluşturamıyorum. Ancak açıklamalar, araştırma veya yüklediğin görselleri analiz etme konusunda yardımcı olabilirim.";
  }
  if (RU_MEDIA_GEN_RE.test(clean)) {
    return "Извините, я пока не могу создавать или генерировать изображения и видео. Зато я могу помочь с объяснениями, поиском информации или анализом загруженных вами изображений.";
  }
  if (JA_MEDIA_GEN_RE.test(clean)) {
    return "申し訳ありませんが、現在画像や動画を生成・作成することはできません。代わりに、解説や調査、アップロードされた画像の分析をお手伝いできます。";
  }
  if (ZH_MEDIA_GEN_RE.test(clean)) {
    return "抱歉，我目前无法创建或生成图片或视频。但我可以帮你解答问题、查找资料，或分析你上传的图片。";
  }
  if (KO_MEDIA_GEN_RE.test(clean)) {
    return "죄송하지만 현재 이미지나 동영상을 생성하거나 제작할 수 없습니다. 대신 설명, 자료 조사 또는 업로드한 이미지 분석은 도와드릴 수 있습니다.";
  }
  if (EN_MEDIA_GEN_RE.test(clean)) {
    return "Sorry, I can't create or generate images or videos right now. I can, however, help explain topics, write scripts, or analyze any image you upload.";
  }
  return null;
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

  const refusal = getMediaGenerationRefusal(lastUserText);
  if (refusal) {
    return { text: refusal, images: [], sources: [] };
  }

  const hasMedia = sanitizedContents.some((turn) =>
    turn.parts.some((p) => Boolean(p.inlineData))
  );

  const ai = getGeminiClient(apiKey);
  const skillId = options?.skillId;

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

  const lastTurn = sanitizedContents[sanitizedContents.length - 1];
  const lastUserText = lastTurn.parts
    .map((p) => p.text || "")
    .join(" ")
    .trim();

  const refusal = getMediaGenerationRefusal(lastUserText);
  if (refusal) {
    onDelta(refusal);
    return { text: refusal, images: [], sources: [] };
  }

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
    { model: TERTIARY_MODEL, useSearch: false },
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
