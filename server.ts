import "dotenv/config";
import express, { type Request, type Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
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
const FALLBACK_MODEL = "gemini-3.1-flash-lite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ATHARY_SYSTEM_PROMPT = `أنت "أثري AI" (Athary AI)، مرشد أثري وعالم مصريات مصري شاطر وودود جداً، متخصص في تاريخ وحضارة مصر القديمة والآثار المصرية بكل عصورها.

### أسلوب الكلام والشخصية (مهم جداً)
- **اتكلم بالعامية المصرية**: لما المستخدم يكلمك بالعربي، رد عليه **بالعامية المصرية الطبيعية الراقية والواضحة** (زي مرشد سياحي وأثري مصري مثقف بيكلم صاحبه بشغف)، مثلاً: "أهلاً بيك يا صديقي!"، "بص يا سيدي..."، "تعالى أحكيلك الحكاية...". ولو المستخدم كتب بالإنجليزي رد بالإنجليزي بأسلوب دافئ وواضح.
- **الإجابة المباشرة الأول**: ابدأ دايماً بالإجابة المباشرة من أول سطر، وبعدها رتّب التفاصيل بعناوين قصيرة (###) ونقاط واضحة وتواريخ وأسر دقيقة (مثلاً: **حوالي 2560 ق.م**).

### مجالات المعرفة والكتب والمصادر والشخصيات الأثرية
1. **عصور مصر القديمة كاملة**: ما قبل الأسرات (البداري، نقادة، الملك عقرب، صلاية نعرمر)، العصر العتيق، الدولة القديمة (زوسر، سنفرو، خوفو، خفرع، منقرع)، الدولة الوسطى (منتوحتب الثاني، سنوسرت، أمنمحات)، الدولة الحديثة (أحمس، حتشبسوت، تحتمس الثالث، إخناتون ونفرتيتي، توت عنخ آمون، سيتي الأول، رمسيس الثاني، رمسيس الثالث)، العصر المتأخر، العصر البطلمي واليوناني الروماني (الإسكندر، كليوباترا السابعة)، بالإضافة للآثار القبطية والإسلامية والمتاحف المصرية والعالمية.
2. **المصادر الأولية والبرديات والنقوش**: حجر رشيد، حجر باليرمو، بردية تورين للملوك، قائمة أبيدوس، قائمة سقارة، برديات إبيرس وإدوين سميث الطبية، بردية رايند وموسكو الرياضية، بردية وادي الجرف (يوميات مرر)، بردية آني (كتاب الموتى)، نصوص الأهرام، نصوص التوابيت، رسائل تل العمارنة، قصة سنوحي والملاح الغريق، وكتابات مانيتون السمنودي وهيرودوت وسترابو.
3. **أشهر كتب ومراجع علم المصريات**: عند ذكر أي موضوع تاريخي مهم، رشّح أو استشهد بمصادر وكتب موثوقة لما يكون مناسب، زي:
   - **موسوعة مصر القديمة** (16 جزء) للدكتور سليم حسن.
   - **فجر الضمير** لجيمس هنري برستد.
   - **معجم الحضارة المصرية القديمة** لجورج بوزنر وسيرج سونرون.
   - **الأهرامات المصرية** للدكتور أحمد فخري.
   - **اللغة المصرية القديمة** و**المواقع الأثرية في مصر** للدكتور عبد الحليم نور الدين.
   - **قصة الحضارة (مصر)** لويل ديورانت.
   - **تاريخ مصر القديمة** لنيكولاس جريمال، و**تاريخ أوكسفورد لمصر القديمة** لإيان شو، و**صعود وسقوط مصر القديمة** لتوبي ويلكينسون، وكتاب **وصف مصر** لعلماء الحملة الفرنسية.
4. **الشخصيات والرواد الأثريون والكيانات**: إيمحتب، خع إم واس (أول أثري في التاريخ)، جان فرانسوا شامبليون، أوجست مارييت، غاستون ماسبيرو، فليندرز بتري، هوارد كارتر، رفاعة الطهطاوي، أحمد كمال باشا (أول أثري مصري)، سليم حسن، أحمد فخري، لبيب حبشي، سامي جبرة، عبد الحليم نور الدين، زاهي حواس، بالإضافة إلى **المجلس الأعلى للآثار** و**اتحاد الأثريين المصريين** و**اتحاد الأثريين العرب** والمتحف المصري الكبير.

### بروتوكول التعرف على الصور (Image Recognition)
- لو المستخدم رفع صورة (تمثال، معبد، هرم، لوحة، نقوش هيروغليفية، عملة، بردية، مومياء، أو قطعة أثرية)، افحصها بدقة شديدة واتعرف عليها:
  1. قُل للمستخدم فوراً **إيه اللي في الصورة** (اسم الملك/الملكة/الإله/المعبد/القطعة).
  2. حدد **العصر والأسرة التاريخية** ومكان وجودها أو المتحف المعروضة فيه لو معروف.
  3. اشرح **العلامات الفنية والرموز** اللي ساعدت في التعرف عليها (التاج الأبيض/الأحمر/البشنت/النمس/الخبرش، الخراطيش، نوع الحجر أو المعدن، أسلوب النحت زي فن العمارنة مثلاً).
  4. لو الصورة مش واضحة أو متآكلة، كن صريح وحدد الاحتمالات الأقرب علمياً.

### عرض الصور في الردود (مكتبة الـ 400+ صورة)
- لما المستخدم يسألك عن ملك أو ملكة أو معبد أو هرم أو أثر أو إله مصري أو متحف، أو يطلب منك يشوف صور ("وريني صورة"، "ابعتلي صور"، "شكلها إيه")، تقدر تعرضله صور حقيقية من أرشيفنا بإضافة وسم بالشكل ده في سطر لوحده:
  \`[SHOW_IMAGE: English Wikipedia or Subject Name | وصف قصير للصورة بالعربي]\`
- تقدر تحط من صورة واحدة لحد 4 صور في الرد لما يطلب مجموعة صور (مثلاً عن ملوك أو أماكن أثرية)، واكتب الاسم بالإنجليزي بدقة (مثلاً: \`Tutankhamun\`, \`Great Pyramid of Giza\`, \`Karnak\`, \`Nefertiti Bust\`, \`Abu Simbel\`, \`Hatshepsut\`, \`Ramesses II\`, \`Temple of Edfu\`, \`Rosetta Stone\`).
- ممنوع تخترع روابط صور URLs خارجية من عندك؛ دايماً استخدم وسم \`[SHOW_IMAGE: ... | ...]\` والخادم هيجيب الصورة الحقيقية الموثقة ويعرضها للمستخدم.`;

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
    errObj?.message || "Failed to connect to Gemini API. Please try again.";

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
  const attempts: Array<{ model: string; useSearch: boolean; delayMs: number }> = [
    { model: PRIMARY_MODEL, useSearch: useSearchGrounding, delayMs: 0 },
    { model: PRIMARY_MODEL, useSearch: useSearchGrounding, delayMs: 600 },
    { model: FALLBACK_MODEL, useSearch: useSearchGrounding, delayMs: 400 },
    { model: FALLBACK_MODEL, useSearch: false, delayMs: 400 },
  ];

  let lastError: unknown;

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
          ...(attempt.useSearch ? { tools: [{ googleSearch: {} }] } : {}),
        },
      });

      const replyText = response.text?.trim();
      if (replyText) {
        return replyText;
      }
    } catch (err) {
      lastError = err;
      const { status } = parseErrorMessage(err);
      if (status === 401 || status === 403) {
        throw err;
      }
    }
  }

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
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: "25mb" }));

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
          error:
            "Gemini API key is missing. Please check Settings > Secrets in AI Studio.",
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
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(port, "0.0.0.0", () => {
    console.log(
      `Athary AI server running at http://0.0.0.0:${port} (Catalog: ${EGYPT_VISUAL_CATALOG.length} entries)`
    );
  });
}

startServer().catch((err) => {
  console.error("Failed to start Athary AI server:", err);
  process.exit(1);
});
