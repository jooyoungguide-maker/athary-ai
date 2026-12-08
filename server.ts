import "dotenv/config";
import express, { type Request, type Response } from "express";
import fs from "fs";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import zlib from "zlib";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import {
  type CatalogCategory,
  EGYPT_VISUAL_CATALOG,
  findCatalogMatches,
} from "./server/egyptCatalog.ts";
import {
  isAllowedWikimediaUrl,
  resolveEgyptImage,
} from "./server/imageResolver.ts";
import {
  type ActivityEventType,
  appendActivityLog,
  buildExcelBuffer,
  buildSheetValues,
  buildUsersSummary,
  readActivityLogs,
} from "./server/userLogStore.ts";

const PRIMARY_MODEL = "gemini-4-hydrogen";
const FALLBACK_MODEL = "gemini-3.5-flash-lite";
const TERTIARY_MODEL = "gemini-3.1-flash-lite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ATHARY_SYSTEM_PROMPT = `أنت "أثري AI" (Athary AI)، مساعد ذكاء اصطناعي ذكي وشامل ومتعدد التخصصات، بجانب كونك خبيراً متخصصاً في تاريخ وحضارة مصر القديمة والآثار المصرية.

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
- ممنوع تخترع روابط صور URLs خارجية من عندك؛ دايماً استخدم وسم \`[SHOW_IMAGE: ... | ...]\` بس لما يكون الموضوع بصري ومرتبط بالآثار أو المعالم.`;

interface IncomingPart {
  text?: string;
  inlineData?: {
    mimeType: string;
    data: string;
  };
}

interface IncomingContent {
  role: "user" | "model";
  parts: IncomingPart[];
}

interface ResolvedImage {
  imageUrl: string;
  caption?: string;
}

function getGeminiClient(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseErrorMessage(error: unknown): { status: number; message: string } {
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

async function generateWithRetry(
  ai: GoogleGenAI,
  contents: IncomingContent[],
  useSearchGrounding: boolean
) {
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
      model: PRIMARY_MODEL,
      useSearch: false,
      useThinkingLow: true,
      delayMs: 800,
    },
    {
      model: FALLBACK_MODEL,
      useSearch: false,
      useThinkingLow: false,
      delayMs: 1400,
    },
    {
      model: TERTIARY_MODEL,
      useSearch: false,
      useThinkingLow: false,
      delayMs: 1800,
    },
    {
      model: FALLBACK_MODEL,
      useSearch: false,
      useThinkingLow: false,
      delayMs: 2200,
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
          systemInstruction: ATHARY_SYSTEM_PROMPT,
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
      attemptErrors.push(`${attempt.model}(search=${attempt.useSearch}): ${status} ${message}`);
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

async function extractAndResolveImages(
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

  // If the user explicitly asked for photos and Gemini didn't emit tags, match from our 400+ catalog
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

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: "25mb" }));

  // Allow downloaded standalone HTML (file:// with Origin: null) or external web origins to call /api/*
  app.use("/api", (req: Request, res: Response, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization, x-user-email, x-user-name"
    );
    if (req.method === "OPTIONS") {
      res.status(204).end();
      return;
    }
    next();
  });

  // Curated 400+ Egyptology Visual Atlas endpoint
  app.get("/api/catalog", (req: Request, res: Response) => {
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const category =
      typeof req.query.category === "string"
        ? (req.query.category.trim() as CatalogCategory | "all")
        : "all";
    const offset = Math.max(0, Number(req.query.offset) || 0);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 40));

    let items = EGYPT_VISUAL_CATALOG;
    if (category !== "all") {
      items = items.filter((item) => item.category === category);
    }
    if (q) {
      const matchedIds = new Set(
        findCatalogMatches(q, EGYPT_VISUAL_CATALOG.length).map((m) => m.id)
      );
      items = items.filter(
        (item) =>
          matchedIds.has(item.id) ||
          item.ar.includes(q) ||
          item.en.toLowerCase().includes(q.toLowerCase()) ||
          (item.era && item.era.includes(q))
      );
    }

    res.json({
      total: EGYPT_VISUAL_CATALOG.length,
      filteredTotal: items.length,
      items: items.slice(offset, offset + limit),
    });
  });

  // Resolve a single topic name to a verified Wikipedia/Wikimedia image URL
  app.get("/api/egypt-image", async (req: Request, res: Response) => {
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    if (!q) {
      res.status(400).json({ error: "Query parameter q is required." });
      return;
    }
    const imageUrl = await resolveEgyptImage(q);
    if (!imageUrl) {
      res.status(404).json({ error: "No image found for this topic." });
      return;
    }
    res.json({ imageUrl });
  });

  // Secure image proxy strictly whitelisted to Wikimedia domains
  app.get("/api/image-proxy", async (req: Request, res: Response) => {
    const targetUrl =
      typeof req.query.url === "string" ? req.query.url.trim() : "";
    if (!targetUrl || !isAllowedWikimediaUrl(targetUrl)) {
      res.status(400).send("Invalid image URL.");
      return;
    }

    try {
      const upstream = await fetch(targetUrl, {
        headers: {
          "User-Agent": "AtharyAI/1.0 (Egyptology Educational App)",
        },
      });
      if (!upstream.ok) {
        res.status(upstream.status).send("Upstream image unavailable.");
        return;
      }
      const contentType = upstream.headers.get("content-type") || "image/jpeg";
      const arrayBuf = await upstream.arrayBuffer();
      res.setHeader("Content-Type", contentType);
      res.setHeader("Cache-Control", "public, max-age=86400");
      res.send(Buffer.from(arrayBuf));
    } catch {
      res.status(502).send("Failed to fetch image.");
    }
  });

  // Log visitor entry, sign-up, or sign-in centrally
  app.post("/api/activity/log", (req: Request, res: Response) => {
    const body = req.body as {
      eventType?: string;
      name?: string;
      email?: string;
    };
    const eventType: ActivityEventType =
      body.eventType === "register" || body.eventType === "login"
        ? body.eventType
        : "visit";

    const entry = appendActivityLog({
      eventType,
      name: body.name,
      email: body.email,
      userAgent: req.header("user-agent") || "Unknown",
    });

    res.json({ ok: true, entry });
  });

  // Retrieve registered users & visitor activity logs
  app.get("/api/activity", (_req: Request, res: Response) => {
    const logs = readActivityLogs();
    const usersSummary = buildUsersSummary(logs);
    const totalVisits = logs.filter((l) => l.eventType === "visit").length;
    const totalLogins = logs.filter((l) => l.eventType === "login").length;
    const totalRegistrations = logs.filter(
      (l) => l.eventType === "register"
    ).length;

    res.json({
      stats: {
        totalVisits,
        totalRegistrations,
        totalLogins,
        uniqueRegisteredUsers: usersSummary.length,
        totalEvents: logs.length,
      },
      usersSummary,
      logs: logs.slice(0, 200),
    });
  });

  // Download real Excel (.xlsx) workbook of all visitors & registered accounts
  app.get("/api/activity/export.xlsx", (_req: Request, res: Response) => {
    const logs = readActivityLogs();
    const buffer = buildExcelBuffer(logs);
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="Athary_AI_Users_Log.xlsx"'
    );
    res.send(buffer);
  });

  // Download single self-contained index.html bundle (all CSS, JS, assets inline)
  app.get(
    "/api/export/standalone.html",
    async (req: Request, res: Response) => {
      try {
        const singleHtmlPath = path.resolve(__dirname, "dist", "index.html");
        if (!fs.existsSync(singleHtmlPath)) {
          const { build } = await import("vite");
          await build();
        }
        if (!fs.existsSync(singleHtmlPath)) {
          res
            .status(404)
            .json({ error: "Standalone index.html bundle is unavailable." });
          return;
        }
        let htmlContent = fs.readFileSync(singleHtmlPath, "utf8");
        const forwardedProto = req.header("x-forwarded-proto") || req.protocol;
        const forwardedHost = req.header("x-forwarded-host") || req.get("host");
        const forwardedBase =
          forwardedHost &&
          !forwardedHost.includes("127.0.0.1") &&
          !forwardedHost.includes("localhost")
            ? `${forwardedProto || "https"}://${forwardedHost}`
            : "";
        const envAppUrl =
          process.env.APP_URL && process.env.APP_URL !== "MY_APP_URL"
            ? process.env.APP_URL.replace(/\/+$/, "")
            : "";
        const apiBase = forwardedBase || envAppUrl;
        const fallbackBase = apiBase.includes("://ais-dev-")
          ? apiBase.replace("://ais-dev-", "://ais-pre-")
          : envAppUrl && envAppUrl !== apiBase
            ? envAppUrl
            : "";

        const metaTags: string[] = [];
        if (apiBase) {
          metaTags.push(
            `<meta name="athary-api-base" content="${apiBase.replace(/"/g, "&quot;")}" />`
          );
        }
        if (fallbackBase && fallbackBase !== apiBase) {
          metaTags.push(
            `<meta name="athary-api-fallback" content="${fallbackBase.replace(/"/g, "&quot;")}" />`
          );
        }
        if (metaTags.length > 0) {
          htmlContent = htmlContent.replace(
            "</head>",
            `  ${metaTags.join("\n  ")}\n  </head>`
          );
        }

        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.setHeader("Cache-Control", "no-store");
        res.setHeader(
          "Content-Disposition",
          'attachment; filename="Athary-AI.html"'
        );
        res.send(htmlContent);
      } catch (err: unknown) {
        const msg =
          err instanceof Error
            ? err.message
            : "Failed to build standalone index.html.";
        res.status(500).json({ error: msg });
      }
    }
  );

  // Download full project source code as a standard .zip archive (excluding secrets/node_modules/dist)
  app.get("/api/export/source.zip", (_req: Request, res: Response) => {
    try {
      const rootFiles = [
        "index.html",
        "package.json",
        "tsconfig.json",
        "vite.config.ts",
        ".env.example",
        "server.ts",
      ];
      const filesToPack: Array<{ name: string; data: Buffer }> = [];

      for (const rel of rootFiles) {
        const full = path.resolve(__dirname, rel);
        if (fs.existsSync(full) && fs.statSync(full).isFile()) {
          filesToPack.push({ name: rel, data: fs.readFileSync(full) });
        }
      }

      const collectDir = (relDir: string, skipDirs: Set<string>) => {
        const fullDir = path.resolve(__dirname, relDir);
        if (!fs.existsSync(fullDir)) return;
        for (const entry of fs.readdirSync(fullDir, { withFileTypes: true })) {
          const entryRel = path.posix.join(relDir, entry.name);
          if (entry.isDirectory()) {
            if (!skipDirs.has(entry.name)) {
              collectDir(entryRel, skipDirs);
            }
          } else if (entry.isFile()) {
            filesToPack.push({
              name: entryRel,
              data: fs.readFileSync(path.resolve(__dirname, entryRel)),
            });
          }
        }
      };

      collectDir("src", new Set());
      collectDir("server", new Set());
      collectDir("public", new Set(["assets"]));

      // Compute standard IEEE 802.3 CRC32
      const crc32 = (buf: Buffer): number => {
        let crc = 0xffffffff;
        for (let i = 0; i < buf.length; i++) {
          crc ^= buf[i];
          for (let j = 0; j < 8; j++) {
            crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
          }
        }
        return (crc ^ 0xffffffff) >>> 0;
      };

      const localParts: Buffer[] = [];
      const centralParts: Buffer[] = [];
      let offset = 0;

      for (const file of filesToPack) {
        const nameBuf = Buffer.from(file.name, "utf8");
        const compressed = zlib.deflateRawSync(file.data);
        const crc = crc32(file.data);

        const localHeader = Buffer.alloc(30);
        localHeader.writeUInt32LE(0x04034b50, 0);
        localHeader.writeUInt16LE(20, 4); // version needed
        localHeader.writeUInt16LE(0x0800, 6); // UTF-8 flag
        localHeader.writeUInt16LE(8, 8); // deflate
        localHeader.writeUInt16LE(0, 10);
        localHeader.writeUInt16LE(0, 12);
        localHeader.writeUInt32LE(crc, 14);
        localHeader.writeUInt32LE(compressed.length, 18);
        localHeader.writeUInt32LE(file.data.length, 22);
        localHeader.writeUInt16LE(nameBuf.length, 26);
        localHeader.writeUInt16LE(0, 28);

        localParts.push(localHeader, nameBuf, compressed);

        const centralHeader = Buffer.alloc(46);
        centralHeader.writeUInt32LE(0x02014b50, 0);
        centralHeader.writeUInt16LE(20, 4);
        centralHeader.writeUInt16LE(20, 6);
        centralHeader.writeUInt16LE(0x0800, 8); // UTF-8 flag
        centralHeader.writeUInt16LE(8, 10); // deflate
        centralHeader.writeUInt16LE(0, 12);
        centralHeader.writeUInt16LE(0, 14);
        centralHeader.writeUInt32LE(crc, 16);
        centralHeader.writeUInt32LE(compressed.length, 20);
        centralHeader.writeUInt32LE(file.data.length, 24);
        centralHeader.writeUInt16LE(nameBuf.length, 28);
        centralHeader.writeUInt16LE(0, 30);
        centralHeader.writeUInt16LE(0, 32);
        centralHeader.writeUInt16LE(0, 34);
        centralHeader.writeUInt16LE(0, 36);
        centralHeader.writeUInt32LE(0, 38);
        centralHeader.writeUInt32LE(offset, 42);

        centralParts.push(centralHeader, nameBuf);
        offset += localHeader.length + nameBuf.length + compressed.length;
      }

      const centralDir = Buffer.concat(centralParts);
      const endRecord = Buffer.alloc(22);
      endRecord.writeUInt32LE(0x06054b50, 0);
      endRecord.writeUInt16LE(0, 4);
      endRecord.writeUInt16LE(0, 6);
      endRecord.writeUInt16LE(filesToPack.length, 8);
      endRecord.writeUInt16LE(filesToPack.length, 10);
      endRecord.writeUInt32LE(centralDir.length, 12);
      endRecord.writeUInt32LE(offset, 16);
      endRecord.writeUInt16LE(0, 20);

      const zipBuffer = Buffer.concat([...localParts, centralDir, endRecord]);
      res.setHeader("Content-Type", "application/zip");
      res.setHeader("Cache-Control", "no-store");
      res.setHeader(
        "Content-Disposition",
        'attachment; filename="Athary-AI-Source.zip"'
      );
      res.send(zipBuffer);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to package source code archive.";
      res.status(500).json({ error: msg });
    }
  });

  // Sync logs to Google Sheets (creates or updates spreadsheet with Bearer token)
  app.post("/api/workspace/sync-sheet", async (req: Request, res: Response) => {
    const authHeader = req.header("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({ error: "Missing Google Workspace access token." });
      return;
    }

    const { spreadsheetId } = req.body as { spreadsheetId?: string };
    const logs = readActivityLogs();
    const { usersValues, logsValues } = buildSheetValues(logs);

    try {
      let targetId = spreadsheetId?.trim() || "";
      let sheetTitle1 = "الحسابات المسجلة";
      let sheetTitle2 = "سجل الدخول والزيارات";
      let spreadsheetUrl = "";

      if (targetId) {
        // Fetch metadata first to inspect actual tab names (avoid hardcoding Sheet1)
        const metaRes = await fetch(
          `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
            targetId
          )}?fields=spreadsheetUrl,sheets.properties.title`,
          { headers: { Authorization: authHeader } }
        );
        if (metaRes.ok) {
          const meta = (await metaRes.json()) as {
            spreadsheetUrl?: string;
            sheets?: Array<{ properties?: { title?: string } }>;
          };
          spreadsheetUrl =
            meta.spreadsheetUrl ||
            `https://docs.google.com/spreadsheets/d/${targetId}/edit`;
          const titles =
            meta.sheets
              ?.map((s) => s.properties?.title)
              .filter((t): t is string => Boolean(t)) ?? [];
          if (titles.length >= 1) sheetTitle1 = titles[0];
          if (titles.length >= 2) sheetTitle2 = titles[1];
        } else {
          // If spreadsheet was deleted/inaccessible, create a fresh one
          targetId = "";
        }
      }

      if (!targetId) {
        const createRes = await fetch(
          "https://sheets.googleapis.com/v4/spreadsheets",
          {
            method: "POST",
            headers: {
              Authorization: authHeader,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              properties: {
                title: "Athary AI - سجل الزوار والمسجلين",
              },
              sheets: [
                { properties: { title: sheetTitle1 } },
                { properties: { title: sheetTitle2 } },
              ],
            }),
          }
        );

        if (!createRes.ok) {
          const errText = await createRes.text();
          res.status(createRes.status).json({
            error: `Failed to create Google Sheet: ${errText}`,
          });
          return;
        }

        const created = (await createRes.json()) as {
          spreadsheetId: string;
          spreadsheetUrl: string;
          sheets?: Array<{ properties?: { title?: string } }>;
        };
        targetId = created.spreadsheetId;
        spreadsheetUrl = created.spreadsheetUrl;
        if (created.sheets?.[0]?.properties?.title) {
          sheetTitle1 = created.sheets[0].properties.title;
        }
        if (created.sheets?.[1]?.properties?.title) {
          sheetTitle2 = created.sheets[1].properties.title;
        }
      }

      // Clear & update both tabs cleanly via batchUpdate
      await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
          targetId
        )}/values:batchClear`,
        {
          method: "POST",
          headers: {
            Authorization: authHeader,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ranges: [`'${sheetTitle1}'!A:Z`, `'${sheetTitle2}'!A:Z`],
          }),
        }
      );

      const updateData = [
        {
          range: `'${sheetTitle1}'!A1`,
          values: usersValues,
        },
      ];
      if (sheetTitle2 !== sheetTitle1) {
        updateData.push({
          range: `'${sheetTitle2}'!A1`,
          values: logsValues,
        });
      }

      const updateRes = await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
          targetId
        )}/values:batchUpdate`,
        {
          method: "POST",
          headers: {
            Authorization: authHeader,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            valueInputOption: "USER_ENTERED",
            data: updateData,
          }),
        }
      );

      if (!updateRes.ok) {
        const errText = await updateRes.text();
        res.status(updateRes.status).json({
          error: `Failed to update Google Sheet: ${errText}`,
        });
        return;
      }

      res.json({
        ok: true,
        spreadsheetId: targetId,
        spreadsheetUrl,
        syncedUsers: Math.max(0, usersValues.length - 1),
        syncedEvents: Math.max(0, logsValues.length - 1),
      });
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to sync Google Sheet.";
      res.status(500).json({ error: msg });
    }
  });

  // Upload real Excel (.xlsx) file directly to Google Drive
  app.post(
    "/api/workspace/upload-excel",
    async (req: Request, res: Response) => {
      const authHeader = req.header("Authorization");
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        res.status(401).json({ error: "Missing Google Workspace access token." });
        return;
      }

      try {
        const { driveFileId } = req.body as { driveFileId?: string };
        const logs = readActivityLogs();
        const excelBuffer = buildExcelBuffer(logs);

        const boundary = `athary_xlsx_${Date.now()}`;
        const metadata = JSON.stringify({
          name: "Athary_AI_Users_Log.xlsx",
          mimeType:
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        });

        const part1 = Buffer.from(
          `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n--${boundary}\r\nContent-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet\r\n\r\n`,
          "utf8"
        );
        const part3 = Buffer.from(`\r\n--${boundary}--`, "utf8");
        const multipartBody = Buffer.concat([part1, excelBuffer, part3]);

        const uploadUrl = driveFileId?.trim()
          ? `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(
              driveFileId.trim()
            )}?uploadType=multipart&fields=id,name,webViewLink`
          : "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink";

        const uploadRes = await fetch(uploadUrl, {
          method: driveFileId?.trim() ? "PATCH" : "POST",
          headers: {
            Authorization: authHeader,
            "Content-Type": `multipart/related; boundary=${boundary}`,
          },
          body: multipartBody,
        });

        if (!uploadRes.ok) {
          const errText = await uploadRes.text();
          res.status(uploadRes.status).json({
            error: `Failed to upload Excel file to Google Drive: ${errText}`,
          });
          return;
        }

        const fileInfo = (await uploadRes.json()) as {
          id: string;
          name: string;
          webViewLink?: string;
        };

        res.json({
          ok: true,
          driveFileId: fileInfo.id,
          name: fileInfo.name,
          webViewLink:
            fileInfo.webViewLink ||
            `https://drive.google.com/file/d/${fileInfo.id}/view`,
        });
      } catch (err: unknown) {
        const msg =
          err instanceof Error
            ? err.message
            : "Failed to upload Excel to Google Drive.";
        res.status(500).json({ error: msg });
      }
    }
  );

  app.post("/api/chat", async (req: Request, res: Response) => {
    try {
      const rawEmail = req.header("x-user-email")?.trim() ?? "";
      const rawName = req.header("x-user-name")?.trim() ?? "";
      let authEmail = rawEmail;
      let authName = rawName;
      try {
        authEmail = decodeURIComponent(rawEmail);
        authName = decodeURIComponent(rawName);
      } catch {
        // Keep raw values if malformed URI sequence
      }
      if (!authEmail || !authName) {
        res.status(401).json({
          error: "لازم تسجل دخول أو تعمل حساب الأول قبل ما تسأل أثري AI.",
        });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error: "Athary AI service is temporarily unavailable. Please try again later.",
        });
        return;
      }

      const { contents } = req.body as { contents?: IncomingContent[] };
      if (!Array.isArray(contents) || contents.length === 0) {
        res.status(400).json({ error: "Conversation contents are required." });
        return;
      }

      const sanitizedContents: IncomingContent[] = contents
        .filter(
          (turn) =>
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

      if (sanitizedContents.length === 0) {
        res.status(400).json({ error: "Message cannot be empty." });
        return;
      }

      const lastTurn = sanitizedContents[sanitizedContents.length - 1];
      const lastUserText = lastTurn.parts
        .map((p) => p.text || "")
        .join(" ")
        .trim();
      const hasMedia = sanitizedContents.some((turn) =>
        turn.parts.some((p) => Boolean(p.inlineData))
      );

      const ai = getGeminiClient();
      const rawReply = await generateWithRetry(
        ai,
        sanitizedContents,
        !hasMedia
      );
      const { cleanedText, images } = await extractAndResolveImages(
        rawReply,
        lastUserText,
        hasMedia
      );

      res.json({
        text: cleanedText || rawReply,
        images,
      });
    } catch (error: unknown) {
      const { status, message } = parseErrorMessage(error);
      console.error("[Athary AI /api/chat error]", status, message);
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: message,
      });
    }
  });

  if (process.env.NODE_ENV === "production") {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*splat}", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server: httpServer },
        hmr: process.env.DISABLE_HMR === "true" ? false : true,
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  httpServer.listen(port, "0.0.0.0", () => {
    console.log(
      `Athary AI server running at http://0.0.0.0:${port} (Catalog: ${EGYPT_VISUAL_CATALOG.length} entries)`
    );
  });
}

startServer().catch((err) => {
  console.error("Failed to start Athary AI server:", err);
  process.exit(1);
});
