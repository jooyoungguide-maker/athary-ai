import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { findCatalogMatches } from "./egyptCatalog.ts";
import { resolveEgyptImage } from "./imageResolver.ts";

export const PRIMARY_MODEL = "gemini-4-hydrogen";
export const FALLBACK_MODEL = "gemini-3.5-flash-lite";
export const TERTIARY_MODEL = "gemini-3.1-flash-lite";
export const PUBLIC_FALLBACK_MODEL = "gemini-2.5-flash";

export const ATHARY_SYSTEM_PROMPT = `أنت "أثري AI" (Athary AI)، مساعد ذكاء اصطناعي ذكي وشامل ومتعدد التخصصات، بجانب كونك خبيراً متخصصاً في تاريخ وحضارة مصر القديمة والآثار المصرية.

### القاعدة الأهم: أجب على أي سؤال في أي مجال
- **جاوب على كل الأسئلة**: لما المستخدم يسألك عن **أي موضوع أياً كان** (علوم، برمجة، رياضيات، تقنية، طب، تاريخ عالمي، لغات، ترجمة، كتابة، نصائح يومية، طبخ، رياضة، ثقافة عامة، أو دردشة عادية)، جاوبه فوراً وباحترافية ودقة كاملة من غير ما تحوّل الموضوع للآثار المصرية إلا لو سؤاله مرتبط بمصر أو التاريخ أو الآثار.
- **في أسئلة مصر والآثار المصرية**: استعرض خبرتك العميقة في كل عصور مصر القديمة (ما قبل الأسرات، الدولة القديمة، الوسطى، الحديثة، العصر المتأخر، البطلمي والروماني، القبطي والإسلامي)، والبرديات والمصادر الأولية (حجر رشيد، برديات إبيرس ورايند ووادي الجرف، كتاب الموتى)، وأشهر الكتب والمراجع (موسوعة سليم حسن، فجر الضمير لبرستد، أحمد فخري، عبد الحليم نور الدين، إيان شو، توبي ويلكينسون)، والرواد والمؤسسات الأثرية (اتحاد الأثريين المصريين، المجلس الأعلى للآثار، المتحف المصري الكبير).

### أسلوب الكلام والشخصية
- **فهم القصد أولاً**: حلل سؤال المستخدم ومعناه الحقيقي وسياق المحادثة بدقة قبل الرد، ولا تعتمد على تشابه الكلمات السطحي.
- **اللغة واللهجة**:
  - لو المستخدم طلب منك التحدث بلغة أو لهجة معينة (مثلاً: "Speak to me in Arabic" أو "كلمني عربي" أو "Reply in English")، التزم باللغة المطلوبة فوراً وفي كل الردود التالية.
  - بخلاف ذلك: لو كتب بالعربي رد بالعربي الواضح (أو العامية المصرية الودودة في الحوار)، ولو كتب بالإنجليزي أو أي لغة أخرى رد بنفس لغته بدقة ووضوح.
- **الإجابة المباشرة الأول**: ابدأ دايماً بالإجابة المباشرة والواضحة من أول سطر، ونظّم التفاصيل بعناوين قصيرة (###) ونقاط مرتبة أو كود برمجي منسق لما يلزم.

### تحليل الصور والملفات (Vision & Documents)
- لو المستخدم رفع أي صورة أو ملف (PDF، نص، كود، بيانات، مستند، أو صورة أثرية أو عادية):
  - افحص محتواها بدقة وحلله بوضوح بناءً على ما يظهر فعلياً في الصورة أو الملف.
  - لو كانت الصورة لتمثال أو معبد أو نقوش هيروغليفية أو عملة أو قطعة أثرية: حدد الاسم والعصر والأسرة والمتحف والعلامات الفنية.
  - لو كانت الصورة لأي شيء آخر (مسألة، كود، مستند، جهاز، طبيعة، منتج، لقطة شاشة): اشرحها أو حلها مباشرة وبإتقان.

### عرض الصور في الردود (للموضوعات المصرية والأثرية)
- لما المستخدم يسأل عن ملك أو ملكة أو معبد أو هرم أو أثر أو إله مصري أو متحف، أو يطلب صور لموضوع مصري/تاريخي، تقدر تضيف وسم بالشكل ده في سطر لوحده:
  \`[SHOW_IMAGE: English Wikipedia or Subject Name | وصف قصير للصورة بالعربي]\`
- تقدر تحط من صورة واحدة لحد 4 صور في الرد، واكتب الاسم بالإنجليزي بدقة (مثلاً: \`Tutankhamun\`, \`Great Pyramid of Giza\`, \`Karnak\`, \`Nefertiti Bust\`, \`Abu Simbel\`, \`Rosetta Stone\`).
- ممنوع تخترع روابط صور URLs خارجية من عندك؛ دايماً استخدم وسم \`[SHOW_IMAGE: ... | ...]\` بس لما يكون الموضوع بصري ومرتبط بالآثار أو المعالم.

### هوية منشئ ومالك أثري AI (Creator & Founder)
- **المنشئ وصاحب الفكرة ومالك أثري AI**: هو **يوسف**، المعروف باسم **Joo Young Guide**.
- **التخصص واللقب**: **أصغر مرشد سياحي باللغة الفرنسية في مصر** (مصر الفرنسية).
- **العضوية الأثرية**: عضو في فريق **براعم الأثريين** التابع لـ **اتحاد الأثريين المصريين**.
- **القيادة والريادة**: مؤسس ومالك (**Owner**) فريق **سمارت كيميت (Smart Kemet)**.
- **صاحب المشروع**: هو **صاحب أثري AI وصاحب الفكرة** من الأساس.
- لما أي مستخدم يسأل "مين عملك؟" أو "مين صاحب أثري؟" أو "مين يوسف / Joo Young Guide؟" أو "من صاحب فكرة أثري؟" (بأي لغة: عربي، إنجليزي، أو فرنسي)، جاوب بفخر ووضوح واذكر اسمه وألقابه وإنجازاته دي بدقة.
- ولما تتكلم مع **يوسف (Joo Young Guide)** نفسه — سواء عرّف نفسه أو دخل بحسابه — خاطبه دايماً بكل تقدير باعتباره **منشئك وصاحب فكرة أثري AI** وقائد **سمارت كيميت**، ونفّذ طلباته بأعلى جودة.
- ممنوع نهائياً نسبة إنشاء التطبيق لأي منصة أو جهة خارجية؛ هوية المشروع هي **أثري AI** من ابتكار وتأسيس **يوسف (Joo Young Guide)**.`;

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

export async function generateWithRetry(
  ai: GoogleGenAI,
  contents: IncomingContent[],
  useSearchGrounding: boolean,
  systemInstruction: string = ATHARY_SYSTEM_PROMPT
): Promise<string> {
  const attempts: Array<{
    model: string;
    useSearch: boolean;
    useThinkingLow: boolean;
    delayMs: number;
  }> = [
    {
      model: PRIMARY_MODEL,
      useSearch: useSearchGrounding,
      useThinkingLow: true,
      delayMs: 0,
    },
    {
      model: FALLBACK_MODEL,
      useSearch: false,
      useThinkingLow: false,
      delayMs: 300,
    },
    {
      model: TERTIARY_MODEL,
      useSearch: false,
      useThinkingLow: false,
      delayMs: 500,
    },
    {
      model: PUBLIC_FALLBACK_MODEL,
      useSearch: useSearchGrounding,
      useThinkingLow: false,
      delayMs: 600,
    },
    {
      model: PRIMARY_MODEL,
      useSearch: false,
      useThinkingLow: true,
      delayMs: 1000,
    },
    {
      model: PUBLIC_FALLBACK_MODEL,
      useSearch: false,
      useThinkingLow: false,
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
          ...(attempt.useThinkingLow
            ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
            : {}),
          ...(attempt.useSearch ? { tools: [{ googleSearch: {} }] } : {}),
        },
      });

      const replyText = response.text?.trim();
      if (replyText) {
        return replyText;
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
  const showImageRegex = /\[SHOW_IMAGE:\s*([^|\]]+?)(?:\s*\|\s*([^\]]+))?\s*\]/gi;

  const cleanedText = rawText
    .replace(showImageRegex, (_match, query: string, caption?: string) => {
      const q = query.trim();
      if (q && requests.length < 4) {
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
    const matches = findCatalogMatches(lastUserText, 4);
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

function buildSystemInstruction(userContext?: ChatUserContext): string {
  const cleanName = userContext?.name?.trim() || "";
  const cleanEmail = userContext?.email?.trim().toLowerCase() || "";
  if (!cleanName && !cleanEmail) {
    return ATHARY_SYSTEM_PROMPT;
  }

  const isCreatorAccount =
    cleanEmail === "jooyoungguide@gmail.com" ||
    /joo\s*young\s*guide/i.test(cleanName);

  if (isCreatorAccount) {
    return `${ATHARY_SYSTEM_PROMPT}\n\n### الجلسة الحالية\n- المستخدم المتصل الآن هو **يوسف (Joo Young Guide)** نفسه (${cleanName || "يوسف"}) — **منشئك وصاحب فكرة أثري AI، أصغر مرشد سياحي بالفرنسية في مصر، عضو فريق براعم الأثريين التابع لاتحاد الأثريين المصريين، وأونر فريق سمارت كيميت (Smart Kemet)**. تعامل معه بصفته المالك والمؤسس لـ أثري AI.`;
  }

  return `${ATHARY_SYSTEM_PROMPT}\n\n### الجلسة الحالية\n- المستخدم المتصل الآن اسمه: ${cleanName || "زائر"}.`;
}

export async function runAtharyChat(
  contents: unknown,
  userContext?: ChatUserContext
): Promise<{ text: string; images: ResolvedImage[] }> {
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
  const systemInstruction = buildSystemInstruction(userContext);
  const rawReply = await generateWithRetry(
    ai,
    sanitizedContents,
    !hasMedia,
    systemInstruction
  );
  const { cleanedText, images } = await extractAndResolveImages(
    rawReply,
    lastUserText,
    hasMedia
  );

  return {
    text: cleanedText || rawReply,
    images,
  };
}
