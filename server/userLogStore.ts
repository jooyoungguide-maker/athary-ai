import fs from "fs";
import os from "os";
import path from "path";
import * as XLSX from "xlsx";

export type ActivityEventType = "visit" | "register" | "login";

export interface ActivityLogEntry {
  id: string;
  eventType: ActivityEventType;
  name: string;
  email: string;
  userAgent: string;
  timestamp: number;
  dateFormatted: string;
}

export interface RegisteredUserSummary {
  name: string;
  email: string;
  registeredAt: number;
  lastSeenAt: number;
  loginCount: number;
}

const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "athary-data")
  : path.resolve(process.cwd(), "data");
const LOG_FILE = path.join(DATA_DIR, "athary-activity-log.json");

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readActivityLogs(): ActivityLogEntry[] {
  try {
    ensureDataDir();
    if (!fs.existsSync(LOG_FILE)) {
      return [];
    }
    const raw = fs.readFileSync(LOG_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeActivityLogs(logs: ActivityLogEntry[]): void {
  try {
    ensureDataDir();
    fs.writeFileSync(LOG_FILE, JSON.stringify(logs, null, 2), "utf8");
  } catch {
    // Ignore filesystem write errors in read-only serverless environments
  }
}

function formatEgyptDateTime(ts: number): string {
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

export function appendActivityLog(params: {
  eventType: ActivityEventType;
  name?: string;
  email?: string;
  userAgent?: string;
}): ActivityLogEntry {
  const now = Date.now();
  const entry: ActivityLogEntry = {
    id: `log-${now}-${Math.random().toString(36).slice(2, 8)}`,
    eventType: params.eventType,
    name: (params.name || "زائر").trim(),
    email: (params.email || "-").trim(),
    userAgent: (params.userAgent || "Unknown").slice(0, 140),
    timestamp: now,
    dateFormatted: formatEgyptDateTime(now),
  };

  const logs = readActivityLogs();
  const updated = [entry, ...logs].slice(0, 5000);
  writeActivityLogs(updated);
  return entry;
}

export function buildUsersSummary(
  logs: ActivityLogEntry[]
): RegisteredUserSummary[] {
  const byEmail = new Map<string, RegisteredUserSummary>();

  // Iterate oldest -> newest so first register timestamp is preserved
  const chronological = [...logs].sort((a, b) => a.timestamp - b.timestamp);

  for (const log of chronological) {
    if (log.eventType === "visit" || !log.email || log.email === "-") {
      continue;
    }
    const key = log.email.toLowerCase();
    const existing = byEmail.get(key);
    if (!existing) {
      byEmail.set(key, {
        name: log.name,
        email: log.email,
        registeredAt: log.timestamp,
        lastSeenAt: log.timestamp,
        loginCount: 1,
      });
    } else {
      existing.name = log.name || existing.name;
      existing.lastSeenAt = Math.max(existing.lastSeenAt, log.timestamp);
      existing.loginCount += 1;
    }
  }

  return Array.from(byEmail.values()).sort(
    (a, b) => b.lastSeenAt - a.lastSeenAt
  );
}

function eventLabelAr(eventType: ActivityEventType): string {
  switch (eventType) {
    case "register":
      return "تسجيل حساب جديد";
    case "login":
      return "تسجيل دخول";
    case "visit":
    default:
      return "دخول الموقع";
  }
}

export function buildExcelBuffer(logs: ActivityLogEntry[]): Buffer {
  const usersSummary = buildUsersSummary(logs);

  const summaryRows = usersSummary.map((u, idx) => ({
    "#": idx + 1,
    "الاسم": u.name,
    "البريد الإلكتروني": u.email,
    "تاريخ التسجيل": formatEgyptDateTime(u.registeredAt),
    "آخر ظهور": formatEgyptDateTime(u.lastSeenAt),
    "عدد مرات الدخول": u.loginCount,
  }));

  const detailRows = logs.map((log, idx) => ({
    "#": idx + 1,
    "النوع": eventLabelAr(log.eventType),
    "الاسم": log.name,
    "البريد الإلكتروني": log.email,
    "التاريخ والوقت (القاهرة)": log.dateFormatted,
    "الجهاز / المتصفح": log.userAgent,
  }));

  const workbook = XLSX.utils.book_new();
  const usersSheet = XLSX.utils.json_to_sheet(
    summaryRows.length > 0
      ? summaryRows
      : [{ "#": 1, "الاسم": "لا يوجد مسجلون بعد", "البريد الإلكتروني": "-" }]
  );
  const logSheet = XLSX.utils.json_to_sheet(
    detailRows.length > 0
      ? detailRows
      : [{ "#": 1, "النوع": "لا يوجد نشاط بعد", "الاسم": "-" }]
  );

  XLSX.utils.book_append_sheet(workbook, usersSheet, "الحسابات المسجلة");
  XLSX.utils.book_append_sheet(workbook, logSheet, "سجل الدخول والزيارات");

  const arrayOut = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
  return Buffer.from(arrayOut);
}

export function buildSheetValues(logs: ActivityLogEntry[]): {
  usersValues: string[][];
  logsValues: string[][];
} {
  const usersSummary = buildUsersSummary(logs);

  const usersValues: string[][] = [
    [
      "#",
      "الاسم",
      "البريد الإلكتروني",
      "تاريخ التسجيل",
      "آخر ظهور",
      "عدد مرات الدخول",
    ],
    ...usersSummary.map((u, idx) => [
      String(idx + 1),
      u.name,
      u.email,
      formatEgyptDateTime(u.registeredAt),
      formatEgyptDateTime(u.lastSeenAt),
      String(u.loginCount),
    ]),
  ];

  const logsValues: string[][] = [
    ["#", "النوع", "الاسم", "البريد الإلكتروني", "التاريخ والوقت", "الجهاز"],
    ...logs.map((log, idx) => [
      String(idx + 1),
      eventLabelAr(log.eventType),
      log.name,
      log.email,
      log.dateFormatted,
      log.userAgent,
    ]),
  ];

  return { usersValues, logsValues };
}
