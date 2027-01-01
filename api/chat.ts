import type { IncomingMessage, ServerResponse } from "http";
import { parseErrorMessage, runAtharyChat } from "../server/chatEngine.ts";
import { parseMediaMode, parseSkillId } from "../server/skills.ts";
import {
  applyCorsHeaders,
  getHeaderValue,
  readJsonBody,
  sendJson,
} from "../server/vercelHttp.ts";

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  applyCorsHeaders(res);

  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== "POST") {
    sendJson(res, 405, {
      error: `Method ${req.method || "UNKNOWN"} not allowed. Use POST /api/chat.`,
    });
    return;
  }

  try {
    const rawEmail = getHeaderValue(req, "x-user-email").trim();
    const rawName = getHeaderValue(req, "x-user-name").trim();
    let authEmail = rawEmail;
    let authName = rawName;
    try {
      authEmail = decodeURIComponent(rawEmail);
      authName = decodeURIComponent(rawName);
    } catch {
      // Keep raw header values if malformed URI sequence
    }

    if (!authEmail || !authName) {
      sendJson(res, 401, {
        error: "لازم تسجل دخول الأول قبل ما تسأل أثري AI.",
      });
      return;
    }

    let body: {
      contents?: unknown;
      skillId?: unknown;
      mediaMode?: unknown;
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
    try {
      body = await readJsonBody<typeof body>(req);
    } catch (parseErr) {
      const msg =
        parseErr instanceof Error ? parseErr.message : "Invalid JSON body";
      sendJson(res, 400, { error: `Invalid request JSON: ${msg}` });
      return;
    }

    if (!Array.isArray(body?.contents) || body.contents.length === 0) {
      sendJson(res, 400, { error: "Conversation contents are required." });
      return;
    }

    const safeMemory =
      body.userMemory && typeof body.userMemory === "object"
        ? {
            depth:
              body.userMemory.depth === "simple" ||
              body.userMemory.depth === "academic"
                ? (body.userMemory.depth as "simple" | "academic")
                : ("balanced" as const),
            recentTopics: Array.isArray(body.userMemory.recentTopics)
              ? body.userMemory.recentTopics
                  .filter((t): t is string => typeof t === "string")
                  .slice(0, 8)
              : [],
            preferredLang:
              body.userMemory.preferredLang === "ar" ||
              body.userMemory.preferredLang === "en" ||
              body.userMemory.preferredLang === "fr"
                ? (body.userMemory.preferredLang as "ar" | "en" | "fr")
                : undefined,
            userRole:
              body.userMemory.userRole === "guide" ||
              body.userMemory.userRole === "student" ||
              body.userMemory.userRole === "researcher"
                ? (body.userMemory.userRole as "guide" | "student" | "researcher")
                : undefined,
          }
        : undefined;

    const safeActiveBook =
      body.activeBook &&
      typeof body.activeBook.id === "string" &&
      typeof body.activeBook.title === "string"
        ? {
            id: body.activeBook.id.slice(0, 80),
            title: body.activeBook.title.slice(0, 200),
            author:
              typeof body.activeBook.author === "string"
                ? body.activeBook.author.slice(0, 120)
                : undefined,
            language:
              body.activeBook.language === "en" ||
              body.activeBook.language === "fr"
                ? (body.activeBook.language as "en" | "fr")
                : ("ar" as const),
            pageNum:
              typeof body.activeBook.pageNum === "number" &&
              Number.isFinite(body.activeBook.pageNum)
                ? Math.max(1, Math.floor(body.activeBook.pageNum))
                : undefined,
            pageText:
              typeof body.activeBook.pageText === "string"
                ? body.activeBook.pageText.slice(0, 4000)
                : undefined,
          }
        : undefined;

    const result = await runAtharyChat(
      body.contents,
      {
        name: authName,
        email: authEmail,
      },
      {
        skillId: parseSkillId(body.skillId),
        mediaMode: parseMediaMode(body.mediaMode),
        userMemory: safeMemory,
        activeBook: safeActiveBook,
      }
    );
    sendJson(res, 200, result);
  } catch (error: unknown) {
    const { status, message } = parseErrorMessage(error);
    console.error("[Athary AI Vercel /api/chat error]", status, message);
    sendJson(res, status >= 400 && status < 600 ? status : 500, {
      error: message,
    });
  }
}
