import "dotenv/config";
import express, { type Request, type Response } from "express";
import fs from "fs";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import zlib from "zlib";
import {
  parseErrorMessage,
  runAtharyChat,
  runAtharyChatStream,
} from "./server/chatEngine.ts";
import { parseMediaMode, parseSkillId } from "./server/skills.ts";
import { handleBookFileRequest } from "./server/bookProxy.ts";
import { normalizeEgyptianText } from "./server/egyptNormalizer.ts";
import {
  MAX_UPLOAD_BYTES,
  getPublicationCounts,
  normalizeBookLanguage,
  normalizePublicationKind,
  queryPublicBooks,
  queryPublicBooksWithLive,
  saveUserBook,
  toPublicBookFromUser,
} from "./server/userBooksStore.ts";
import {
  type CatalogCategory,
  CATALOG_CATEGORY_COUNTS,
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


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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
      "Content-Type, Authorization, x-user-email, x-user-name, x-book-title, x-book-author, x-book-year, x-book-lang, x-book-kind, x-book-filename"
    );
    if (req.method === "OPTIONS") {
      res.status(204).end();
      return;
    }
    next();
  });

  // Expanded Egyptology Visual Library & Free Books endpoint
  app.get("/api/catalog", async (req: Request, res: Response) => {
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const lang =
      typeof req.query.lang === "string" ? req.query.lang.trim() : "all";
    const category =
      typeof req.query.category === "string"
        ? (req.query.category.trim() as
            | CatalogCategory
            | "all"
            | "places"
            | "books"
            | "magazines"
            | "newspapers"
            | "comics")
        : "all";
    const offset = Math.max(0, Number(req.query.offset) || 0);
    const limit = Math.min(120, Math.max(1, Number(req.query.limit) || 60));

    const pubCounts = getPublicationCounts();
    const counts = {
      ...CATALOG_CATEGORY_COUNTS,
      places:
        (CATALOG_CATEGORY_COUNTS.site || 0) +
        (CATALOG_CATEGORY_COUNTS.temple || 0) +
        (CATALOG_CATEGORY_COUNTS.tomb || 0),
      ...pubCounts,
      total: EGYPT_VISUAL_CATALOG.length,
    };

    const kindMap = {
      books: "book",
      magazines: "magazine",
      newspapers: "newspaper",
      comics: "comic",
    } as const;

    if (category in kindMap) {
      const targetKind = kindMap[category as keyof typeof kindMap];
      const books =
        targetKind === "book" && q.length >= 2
          ? await queryPublicBooksWithLive(q, lang, targetKind)
          : queryPublicBooks(q, lang, targetKind);
      res.setHeader("Cache-Control", q ? "public, max-age=60" : "public, max-age=120");
      res.json({
        total: EGYPT_VISUAL_CATALOG.length,
        filteredTotal: books.length,
        counts,
        items: [],
        books: books.slice(offset, offset + limit),
      });
      return;
    }

    let items = EGYPT_VISUAL_CATALOG;
    if (category === "places") {
      items = items.filter(
        (item) =>
          item.category === "site" ||
          item.category === "temple" ||
          item.category === "tomb"
      );
    } else if (category !== "all") {
      items = items.filter((item) => item.category === category);
    }
    if (q) {
      const qLower = q.toLowerCase();
      const qNorm = normalizeEgyptianText(q);
      const matchedIds = new Set(
        findCatalogMatches(q, EGYPT_VISUAL_CATALOG.length).map((m) => m.id)
      );
      items = items.filter(
        (item) =>
          matchedIds.has(item.id) ||
          item.ar.includes(q) ||
          (qNorm.length >= 2 && normalizeEgyptianText(item.ar).includes(qNorm)) ||
          item.en.toLowerCase().includes(qLower) ||
          (qNorm.length >= 2 && normalizeEgyptianText(item.en).includes(qNorm)) ||
          (item.era && item.era.includes(q))
      );
    }

    res.json({
      total: EGYPT_VISUAL_CATALOG.length,
      filteredTotal: items.length,
      counts,
      items: items.slice(offset, offset + limit),
    });
  });

  // In-app Athary Book Reader, cover proxy & PDF Range streaming (zero source leaks)
  app.get("/api/book-file", async (req: Request, res: Response) => {
    const id = typeof req.query.id === "string" ? req.query.id : "";
    const mode = typeof req.query.mode === "string" ? req.query.mode : "meta";
    const isDownload = req.query.download === "1";
    if (!id) {
      res.status(400).json({ error: "Missing required query parameter: id" });
      return;
    }
    try {
      await handleBookFileRequest(req, res, id, mode, isDownload);
    } catch (err) {
      console.error("[Athary /api/book-file error]", err);
      if (!res.headersSent && !res.writableEnded) {
        res.status(502).json({ error: "Could not load publication right now." });
      } else if (!res.writableEnded && !res.destroyed) {
        res.end();
      }
    }
  });

  // Upload a user-contributed PDF book directly into Athary AI Library
  app.post("/api/books/upload", async (req: Request, res: Response) => {
    const decodeHeader = (name: string): string => {
      const raw = req.header(name) || "";
      try {
        return decodeURIComponent(raw).trim();
      } catch {
        return raw.trim();
      }
    };

    try {
      const title = decodeHeader("x-book-title");
      const author = decodeHeader("x-book-author");
      const year = decodeHeader("x-book-year");
      const language = normalizeBookLanguage(decodeHeader("x-book-lang"));
      const kind = normalizePublicationKind(decodeHeader("x-book-kind"));
      const fileName = decodeHeader("x-book-filename") || "book.pdf";

      const chunks: Buffer[] = [];
      let totalBytes = 0;
      for await (const chunk of req) {
        const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        totalBytes += buf.length;
        if (totalBytes > MAX_UPLOAD_BYTES) {
          res.status(413).json({ error: "PDF file exceeds the 45 MB limit." });
          return;
        }
        chunks.push(buf);
      }
      const pdfBuffer = Buffer.concat(chunks);
      const saved = saveUserBook({
        title,
        author,
        year,
        language,
        kind,
        fileName,
        pdfBuffer,
      });

      res.status(201).json({
        ok: true,
        book: toPublicBookFromUser(saved),
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to upload book.";
      res.status(400).json({ error: message });
    }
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
        "vercel.json",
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

      collectDir("api", new Set());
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

      const { contents, skillId, mediaMode, userMemory, activeBook, stream } =
        req.body as {
          contents?: unknown;
          skillId?: unknown;
          mediaMode?: unknown;
          stream?: unknown;
          userMemory?: {
            depth?: unknown;
            recentTopics?: unknown;
            preferredLang?: unknown;
            userRole?: unknown;
          };
          activeBook?: {
            id?: unknown;
            title?: unknown;
            author?: unknown;
            language?: unknown;
            pageNum?: unknown;
            pageText?: unknown;
          };
        };
      if (!Array.isArray(contents) || contents.length === 0) {
        res.status(400).json({ error: "Conversation contents are required." });
        return;
      }

      const safeMemory =
        userMemory && typeof userMemory === "object"
          ? {
              depth:
                userMemory.depth === "simple" || userMemory.depth === "academic"
                  ? (userMemory.depth as "simple" | "academic")
                  : ("balanced" as const),
              recentTopics: Array.isArray(userMemory.recentTopics)
                ? userMemory.recentTopics
                    .filter((t): t is string => typeof t === "string")
                    .slice(0, 8)
                : [],
              preferredLang:
                userMemory.preferredLang === "ar" ||
                userMemory.preferredLang === "en" ||
                userMemory.preferredLang === "fr"
                  ? (userMemory.preferredLang as "ar" | "en" | "fr")
                  : undefined,
              userRole:
                userMemory.userRole === "guide" ||
                userMemory.userRole === "student" ||
                userMemory.userRole === "researcher"
                  ? (userMemory.userRole as "guide" | "student" | "researcher")
                  : undefined,
            }
          : undefined;

      const safeActiveBook =
        activeBook &&
        typeof activeBook.id === "string" &&
        typeof activeBook.title === "string"
          ? {
              id: activeBook.id.slice(0, 80),
              title: activeBook.title.slice(0, 200),
              author:
                typeof activeBook.author === "string"
                  ? activeBook.author.slice(0, 120)
                  : undefined,
              language:
                activeBook.language === "en" || activeBook.language === "fr"
                  ? (activeBook.language as "en" | "fr")
                  : ("ar" as const),
              pageNum:
                typeof activeBook.pageNum === "number" &&
                Number.isFinite(activeBook.pageNum)
                  ? Math.max(1, Math.floor(activeBook.pageNum))
                  : undefined,
              pageText:
                typeof activeBook.pageText === "string"
                  ? activeBook.pageText.slice(0, 4000)
                  : undefined,
            }
          : undefined;

      const parsedSkill = parseSkillId(skillId);
      const chatOpts = {
        skillId: parsedSkill,
        mediaMode: parseMediaMode(mediaMode),
        userMemory: safeMemory,
        activeBook: safeActiveBook,
      };

      if (stream === true && parsedSkill !== "visual_studio") {
        res.status(200);
        res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
        res.setHeader("Cache-Control", "no-cache, no-transform");
        res.setHeader("Connection", "keep-alive");
        res.setHeader("X-Accel-Buffering", "no");
        res.flushHeaders?.();

        let clientGone = false;
        const onClose = () => {
          if (!res.writableEnded) clientGone = true;
        };
        res.on("close", onClose);

        try {
          const result = await runAtharyChatStream(
            contents,
            { name: authName, email: authEmail },
            chatOpts,
            (delta) => {
              if (!clientGone && !res.writableEnded && !res.destroyed) {
                res.write(
                  `data: ${JSON.stringify({ type: "delta", text: delta })}\n\n`
                );
              }
            }
          );
          if (!clientGone && !res.writableEnded && !res.destroyed) {
            res.write(
              `data: ${JSON.stringify({ type: "done", payload: result })}\n\n`
            );
            res.end();
          }
        } catch (streamErr) {
          const { message } = parseErrorMessage(streamErr);
          if (!clientGone && !res.writableEnded && !res.destroyed) {
            res.write(
              `data: ${JSON.stringify({ type: "error", error: message })}\n\n`
            );
            res.end();
          }
        } finally {
          res.off("close", onClose);
        }
        return;
      }

      const result = await runAtharyChat(
        contents,
        {
          name: authName,
          email: authEmail,
        },
        chatOpts
      );
      res.json(result);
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
