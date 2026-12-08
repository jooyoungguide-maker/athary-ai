import React, { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FolderUp,
  LogOut,
  RefreshCw,
  Users,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  connectGoogleWorkspace,
  disconnectGoogleWorkspace,
  getWorkspaceAccessToken,
  getWorkspaceUser,
  initWorkspaceAuth,
} from "../utils/googleWorkspace";
import {
  buildLocalActivitySnapshot,
  downloadLocalExcelWorkbook,
  isStandaloneFileMode,
} from "../utils/standaloneOffline";
import { GoogleLogo } from "./BrandAssets";

interface ActivityStats {
  totalVisits: number;
  totalRegistrations: number;
  totalLogins: number;
  uniqueRegisteredUsers: number;
  totalEvents: number;
}

interface RegisteredUserSummary {
  name: string;
  email: string;
  registeredAt: number;
  lastSeenAt: number;
  loginCount: number;
}

interface ActivityLogEntry {
  id: string;
  eventType: "visit" | "register" | "login";
  name: string;
  email: string;
  userAgent: string;
  timestamp: number;
  dateFormatted: string;
}

interface ActivityExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SHEET_ID_STORAGE_KEY = "athary_workspace_sheet_id";
const DRIVE_FILE_ID_STORAGE_KEY = "athary_workspace_drive_file_id";

function formatCairoTime(ts: number): string {
  try {
    return new Date(ts).toLocaleString("en-GB", {
      timeZone: "Africa/Cairo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  } catch {
    return new Date(ts).toLocaleString();
  }
}

function getEventLabel(type: ActivityLogEntry["eventType"]): {
  label: string;
  badgeClass: string;
} {
  if (type === "register") {
    return {
      label: "تسجيل حساب جديد",
      badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-400/25",
    };
  }
  if (type === "login") {
    return {
      label: "تسجيل دخول",
      badgeClass: "bg-indigo-500/20 text-indigo-200 border-indigo-400/30",
    };
  }
  return {
    label: "زيارة للموقع",
    badgeClass: "bg-amber-500/15 text-amber-200 border-amber-400/25",
  };
}

export const ActivityExportModal: React.FC<ActivityExportModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<"users" | "logs">("users");
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<ActivityStats>({
    totalVisits: 0,
    totalRegistrations: 0,
    totalLogins: 0,
    uniqueRegisteredUsers: 0,
    totalEvents: 0,
  });
  const [usersSummary, setUsersSummary] = useState<RegisteredUserSummary[]>([]);
  const [logs, setLogs] = useState<ActivityLogEntry[]>([]);

  // Workspace Auth state (token kept strictly in-memory inside googleWorkspace.ts)
  const [workspaceConnected, setWorkspaceConnected] = useState(false);
  const [workspaceEmail, setWorkspaceEmail] = useState<string>("");
  const [connectingGoogle, setConnectingGoogle] = useState(false);

  // Sync / Export states
  const [downloadingExcel, setDownloadingExcel] = useState(false);
  const [downloadingHtml, setDownloadingHtml] = useState(false);
  const [syncingAction, setSyncingAction] = useState<"sheets" | "drive" | null>(
    null
  );
  const [pendingConfirm, setPendingConfirm] = useState<
    "sheets" | "drive" | null
  >(null);
  const [sheetUrl, setSheetUrl] = useState<string>("");
  const [driveUrl, setDriveUrl] = useState<string>("");
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const standaloneMode = isStandaloneFileMode();

  const fetchActivity = useCallback(async () => {
    if (standaloneMode) {
      const local = buildLocalActivitySnapshot();
      setStats(local.stats);
      setUsersSummary(local.usersSummary);
      setLogs(local.logs);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/activity");
      if (!res.ok) throw new Error("تعذر تحميل سجل الزوار.");
      const data = (await res.json()) as {
        stats?: ActivityStats;
        usersSummary?: RegisteredUserSummary[];
        logs?: ActivityLogEntry[];
      };
      if (data.stats) setStats(data.stats);
      setUsersSummary(Array.isArray(data.usersSummary) ? data.usersSummary : []);
      setLogs(Array.isArray(data.logs) ? data.logs : []);
    } catch {
      const local = buildLocalActivitySnapshot();
      setStats(local.stats);
      setUsersSummary(local.usersSummary);
      setLogs(local.logs);
    } finally {
      setLoading(false);
    }
  }, [standaloneMode]);

  useEffect(() => {
    const unsubscribe = initWorkspaceAuth(
      (user) => {
        setWorkspaceConnected(true);
        setWorkspaceEmail(user.email || user.displayName || "Google Account");
      },
      () => {
        setWorkspaceConnected(false);
        setWorkspaceEmail("");
      }
    );
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    void fetchActivity();
    const currentUser = getWorkspaceUser();
    if (currentUser) {
      setWorkspaceConnected(true);
      setWorkspaceEmail(
        currentUser.email || currentUser.displayName || "Google Account"
      );
    } else {
      setWorkspaceConnected(false);
      setWorkspaceEmail("");
    }
    setPendingConfirm(null);
    setStatusMessage(null);

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (pendingConfirm) {
          setPendingConfirm(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, fetchActivity, onClose, pendingConfirm]);

  const handleDownloadExcel = async () => {
    setDownloadingExcel(true);
    setStatusMessage(null);
    try {
      if (standaloneMode) {
        downloadLocalExcelWorkbook();
        setStatusMessage({
          type: "success",
          text: "تم تنزيل ملف Excel (Athary_AI_Users_Log.xlsx) بنجاح من النسخة المستقلة.",
        });
        return;
      }

      const res = await fetch("/api/activity/export.xlsx");
      if (!res.ok) {
        throw new Error("فشل تجهيز ملف الإكسل.");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "Athary_AI_Users_Log.xlsx";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setStatusMessage({
        type: "success",
        text: "تم تنزيل ملف Excel (Athary_AI_Users_Log.xlsx) بنجاح.",
      });
    } catch {
      downloadLocalExcelWorkbook();
      setStatusMessage({
        type: "success",
        text: "تم تنزيل ملف Excel (Athary_AI_Users_Log.xlsx) بنجاح.",
      });
    } finally {
      setDownloadingExcel(false);
    }
  };

  const handleDownloadStandaloneHtml = async () => {
    setDownloadingHtml(true);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/export/standalone.html");
      if (!res.ok) {
        throw new Error("فشل تجهيز ملف index.html المستقل.");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "index.html";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setStatusMessage({
        type: "success",
        text: "تم تنزيل ملف index.html الكامل والمستقل بنجاح. تقدر تفتحه في أي متصفح بدون سيرفر!",
      });
    } catch (err: unknown) {
      setStatusMessage({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "تعذر تنزيل ملف index.html المستقل.",
      });
    } finally {
      setDownloadingHtml(false);
    }
  };

  const handleConnectGoogle = async () => {
    setConnectingGoogle(true);
    setStatusMessage(null);
    try {
      const { user } = await connectGoogleWorkspace();
      setWorkspaceConnected(true);
      setWorkspaceEmail(user.email || user.displayName || "Google Account");
      setStatusMessage({
        type: "success",
        text: "تم ربط حساب Google Drive و Google Sheets بنجاح.",
      });
    } catch (err: unknown) {
      setStatusMessage({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "لم يكتمل تسجيل الدخول بحساب Google.",
      });
    } finally {
      setConnectingGoogle(false);
    }
  };

  const handleDisconnectGoogle = async () => {
    await disconnectGoogleWorkspace();
    setWorkspaceConnected(false);
    setWorkspaceEmail("");
    setSheetUrl("");
    setDriveUrl("");
    setStatusMessage(null);
  };

  const executeConfirmedWorkspaceSync = async () => {
    const action = pendingConfirm;
    if (!action) return;
    setPendingConfirm(null);
    setSyncingAction(action);
    setStatusMessage(null);

    try {
      const token = await getWorkspaceAccessToken();
      if (!token) {
        setWorkspaceConnected(false);
        setWorkspaceEmail("");
        throw new Error(
          "انتهت صلاحية جلسة Google المؤقتة. اضغط على Sign in with Google لإعادة الربط."
        );
      }

      if (action === "sheets") {
        const existingSheetId = localStorage.getItem(SHEET_ID_STORAGE_KEY);
        const res = await fetch("/api/workspace/sync-sheet", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            spreadsheetId: existingSheetId || undefined,
          }),
        });

        const data = (await res.json()) as {
          ok?: boolean;
          spreadsheetId?: string;
          spreadsheetUrl?: string;
          syncedUsers?: number;
          syncedEvents?: number;
          error?: string;
        };

        if (res.status === 401) {
          setWorkspaceConnected(false);
          throw new Error(
            "انتهت صلاحية الجلسة مع Google. سجل الدخول بحساب Google مرة أخرى."
          );
        }
        if (!res.ok || !data.spreadsheetUrl) {
          throw new Error(data.error || "فشل الحفظ في Google Sheets.");
        }

        if (data.spreadsheetId) {
          localStorage.setItem(SHEET_ID_STORAGE_KEY, data.spreadsheetId);
        }
        setSheetUrl(data.spreadsheetUrl);
        setStatusMessage({
          type: "success",
          text: `تم حفظ وتحديث Google Sheets بنجاح (${data.syncedUsers ?? 0} حساب مسجل، ${data.syncedEvents ?? 0} سجل حركة).`,
        });
      } else {
        const existingDriveId = localStorage.getItem(DRIVE_FILE_ID_STORAGE_KEY);
        const res = await fetch("/api/workspace/upload-excel", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            driveFileId: existingDriveId || undefined,
          }),
        });

        const data = (await res.json()) as {
          ok?: boolean;
          driveFileId?: string;
          webViewLink?: string;
          error?: string;
        };

        if (res.status === 401) {
          setWorkspaceConnected(false);
          throw new Error(
            "انتهت صلاحية الجلسة مع Google. سجل الدخول بحساب Google مرة أخرى."
          );
        }
        if (!res.ok || !data.webViewLink) {
          throw new Error(data.error || "فشل رفع ملف Excel إلى Google Drive.");
        }

        if (data.driveFileId) {
          localStorage.setItem(DRIVE_FILE_ID_STORAGE_KEY, data.driveFileId);
        }
        setDriveUrl(data.webViewLink);
        setStatusMessage({
          type: "success",
          text: "تم رفع/تحديث ملف Athary_AI_Users_Log.xlsx على Google Drive بنجاح.",
        });
      }
    } catch (err: unknown) {
      setStatusMessage({
        type: "error",
        text: err instanceof Error ? err.message : "فشلت المزامنة مع Google.",
      });
    } finally {
      setSyncingAction(null);
    }
  };

  const hasSavedSheet =
    typeof window !== "undefined" &&
    Boolean(localStorage.getItem(SHEET_ID_STORAGE_KEY));
  const hasSavedDriveFile =
    typeof window !== "undefined" &&
    Boolean(localStorage.getItem(DRIVE_FILE_ID_STORAGE_KEY));

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          dir="rtl"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            aria-hidden="true"
          />

          {/* Main Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="سجل الزوار والتصدير"
            className="athary-library relative z-10 w-full max-w-4xl max-h-[88vh] bg-[#1c1c1e] rounded-[28px] border border-white/[0.08] shadow-[0_24px_80px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 sm:px-6 py-4 border-b border-white/[0.07] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-[#1400cc]/40 border border-white/[0.08] flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5 text-[#f4d35e]" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg sm:text-xl font-bold text-[#f4d35e] truncate">
                    سجل الزوار والمسجلين — Excel & Google Drive
                  </h2>
                  <p className="text-xs text-white/60 truncate">
                    متابعة كل من دخل الموقع وسجل حساب، مع تصدير فوري لـ Excel أو
                    Google Sheets و Drive
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void fetchActivity()}
                  disabled={loading}
                  title="تحديث السجل"
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white/65 hover:text-white hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw
                    className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
                  />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="إغلاق"
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white/65 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Summary Stats */}
            <div className="px-5 sm:px-6 pt-4 pb-3 grid grid-cols-3 gap-2.5 sm:gap-3">
              <div className="bg-[#232329] border border-white/[0.06] rounded-2xl px-3.5 py-2.5">
                <p className="text-[11px] text-white/55">الحسابات المسجلة</p>
                <p className="text-lg sm:text-xl font-bold text-[#f4d35e] tabular-nums mt-0.5">
                  {stats.uniqueRegisteredUsers}
                </p>
              </div>
              <div className="bg-[#232329] border border-white/[0.06] rounded-2xl px-3.5 py-2.5">
                <p className="text-[11px] text-white/55">إجمالي الزيارات</p>
                <p className="text-lg sm:text-xl font-bold text-white tabular-nums mt-0.5">
                  {stats.totalVisits}
                </p>
              </div>
              <div className="bg-[#232329] border border-white/[0.06] rounded-2xl px-3.5 py-2.5">
                <p className="text-[11px] text-white/55">مرات تسجيل الدخول</p>
                <p className="text-lg sm:text-xl font-bold text-indigo-300 tabular-nums mt-0.5">
                  {stats.totalLogins}
                </p>
              </div>
            </div>

            {/* Export & Google Drive / Sheets Controls */}
            <div className="px-5 sm:px-6 pb-4 border-b border-white/[0.07] space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                {/* Direct Excel Download */}
                <button
                  type="button"
                  onClick={() => void handleDownloadExcel()}
                  disabled={downloadingExcel}
                  className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] text-white text-sm font-medium flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                >
                  <FileSpreadsheet className="w-4 h-4 shrink-0" />
                  <span>
                    {downloadingExcel
                      ? "جاري تجهيز Excel..."
                      : "تنزيل ملف Excel (.xlsx)"}
                  </span>
                </button>

                {/* Single Self-Contained Offline HTML Download (when hosted on server) */}
                {!standaloneMode && (
                  <button
                    type="button"
                    onClick={() => void handleDownloadStandaloneHtml()}
                    disabled={downloadingHtml}
                    className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#272730] hover:bg-[#32323d] border border-[#f4d35e]/30 text-[#f4d35e] text-sm font-medium flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span>
                      {downloadingHtml
                        ? "جاري تجهيز index.html..."
                        : "تنزيل الموقع كملف (index.html)"}
                    </span>
                  </button>
                )}

                {/* Google Drive & Sheets Connection (requires http/https origin) */}
                {standaloneMode ? (
                  <p className="text-xs text-white/55">
                    أنت تستخدم نسخة الملف المستقل (index.html) بدون سيرفر —
                    تصدير Excel والمكتبة يعملان محلياً بالكامل.
                  </p>
                ) : !workspaceConnected ? (
                  <button
                    type="button"
                    onClick={() => void handleConnectGoogle()}
                    disabled={connectingGoogle}
                    className="min-h-[44px] px-5 py-2.5 rounded-full bg-white hover:bg-neutral-100 active:scale-[0.99] text-[#1c1c1e] text-sm font-semibold flex items-center justify-center gap-3 shadow-sm transition-all cursor-pointer disabled:opacity-60"
                  >
                    <GoogleLogo size={20} />
                    <span dir="ltr">
                      {connectingGoogle
                        ? "Connecting..."
                        : "Sign in with Google"}
                    </span>
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 flex-1">
                    <button
                      type="button"
                      onClick={() => setPendingConfirm("sheets")}
                      disabled={syncingAction !== null}
                      className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#1400cc] hover:bg-[#1f0ce0] text-white text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <FileSpreadsheet className="w-4 h-4 shrink-0" />
                      <span>
                        {syncingAction === "sheets"
                          ? "جاري الحفظ في Sheets..."
                          : "حفظ في Google Sheets"}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPendingConfirm("drive")}
                      disabled={syncingAction !== null}
                      className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#26262d] hover:bg-[#31313a] border border-white/10 text-white text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <FolderUp className="w-4 h-4 text-[#f4d35e] shrink-0" />
                      <span>
                        {syncingAction === "drive"
                          ? "جاري الرفع لـ Drive..."
                          : "رفع Excel لـ Google Drive"}
                      </span>
                    </button>

                    <div className="flex items-center gap-2 mr-auto bg-[#232329] border border-white/[0.06] rounded-full px-3 py-1.5">
                      <span
                        dir="ltr"
                        className="text-xs text-white/75 truncate max-w-[160px]"
                      >
                        {workspaceEmail}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleDisconnectGoogle()}
                        title="فصل حساب Google"
                        className="text-white/45 hover:text-red-300 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Status Banner & Links */}
              {statusMessage && (
                <div
                  className={`rounded-2xl px-4 py-2.5 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-2 border ${
                    statusMessage.type === "success"
                      ? "bg-emerald-500/10 border-emerald-400/25 text-emerald-200"
                      : "bg-red-500/10 border-red-400/25 text-red-200"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {statusMessage.type === "success" ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" />
                    )}
                    <span>{statusMessage.text}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {sheetUrl && (
                      <a
                        href={sheetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition-colors"
                      >
                        <span>فتح Google Sheet</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {driveUrl && (
                      <a
                        href={driveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition-colors"
                      >
                        <span>فتح على Google Drive</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Tabs */}
            <div className="px-5 sm:px-6 pt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab("users")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  activeTab === "users"
                    ? "bg-[#1400cc] text-white"
                    : "bg-[#25252b] text-white/70 hover:text-white"
                }`}
              >
                الحسابات المسجلة ({usersSummary.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("logs")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  activeTab === "logs"
                    ? "bg-[#1400cc] text-white"
                    : "bg-[#25252b] text-white/70 hover:text-white"
                }`}
              >
                سجل الدخول والزيارات ({logs.length})
              </button>
            </div>

            {/* Data Table */}
            <div className="flex-1 overflow-y-auto athary-scroll p-5 sm:p-6 pt-3">
              {loading && logs.length === 0 ? (
                <div className="py-12 text-center text-sm text-white/50">
                  جاري تحميل بيانات الزوار والمسجلين...
                </div>
              ) : activeTab === "users" ? (
                usersSummary.length === 0 ? (
                  <div className="py-12 text-center text-sm text-white/50">
                    لا توجد حسابات مسجلة حتى الآن.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-2xl border border-white/[0.07]">
                    <table className="w-full text-right text-xs sm:text-sm">
                      <thead className="bg-[#25252b] text-white/70">
                        <tr>
                          <th className="py-3 px-4 font-medium">الاسم</th>
                          <th className="py-3 px-4 font-medium">
                            البريد الإلكتروني
                          </th>
                          <th className="py-3 px-4 font-medium">مرات الدخول</th>
                          <th className="py-3 px-4 font-medium">أول تسجيل</th>
                          <th className="py-3 px-4 font-medium">آخر ظهور</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06] bg-[#202026]">
                        {usersSummary.map((u) => (
                          <tr
                            key={u.email}
                            className="hover:bg-white/[0.03] transition-colors"
                          >
                            <td className="py-3 px-4 font-medium text-white">
                              {u.name}
                            </td>
                            <td
                              dir="ltr"
                              className="py-3 px-4 text-white/80 text-right"
                            >
                              {u.email}
                            </td>
                            <td className="py-3 px-4 tabular-nums text-[#f4d35e] font-semibold">
                              {u.loginCount}
                            </td>
                            <td
                              dir="ltr"
                              className="py-3 px-4 text-white/60 tabular-nums text-right"
                            >
                              {formatCairoTime(u.registeredAt)}
                            </td>
                            <td
                              dir="ltr"
                              className="py-3 px-4 text-white/60 tabular-nums text-right"
                            >
                              {formatCairoTime(u.lastSeenAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )
              ) : logs.length === 0 ? (
                <div className="py-12 text-center text-sm text-white/50">
                  لا توجد أحداث زيارة أو دخول مسجلة حتى الآن.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-white/[0.07]">
                  <table className="w-full text-right text-xs sm:text-sm">
                    <thead className="bg-[#25252b] text-white/70">
                      <tr>
                        <th className="py-3 px-4 font-medium">نوع الحركة</th>
                        <th className="py-3 px-4 font-medium">الاسم</th>
                        <th className="py-3 px-4 font-medium">
                          البريد الإلكتروني
                        </th>
                        <th className="py-3 px-4 font-medium">
                          التاريخ والوقت (القاهرة)
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] bg-[#202026]">
                      {logs.map((entry) => {
                        const badge = getEventLabel(entry.eventType);
                        return (
                          <tr
                            key={entry.id}
                            className="hover:bg-white/[0.03] transition-colors"
                          >
                            <td className="py-2.5 px-4">
                              <span
                                className={`inline-block px-2.5 py-0.5 rounded-lg text-[11px] border ${badge.badgeClass}`}
                              >
                                {badge.label}
                              </span>
                            </td>
                            <td className="py-2.5 px-4 text-white">
                              {entry.name}
                            </td>
                            <td
                              dir="ltr"
                              className="py-2.5 px-4 text-white/75 text-right"
                            >
                              {entry.email}
                            </td>
                            <td
                              dir="ltr"
                              className="py-2.5 px-4 text-white/60 tabular-nums text-right"
                            >
                              {entry.dateFormatted}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Mandatory Explicit User Confirmation Overlay before Mutating Google Drive / Sheets */}
            {pendingConfirm && (
              <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/75 p-4">
                <div className="w-full max-w-md bg-[#222228] border border-white/15 rounded-3xl p-6 shadow-2xl space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center shrink-0">
                      <AlertTriangle className="w-5 h-5 text-amber-300" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">
                        {pendingConfirm === "sheets"
                          ? "تأكيد الحفظ والتحديث في Google Sheets"
                          : "تأكيد رفع ملف Excel إلى Google Drive"}
                      </h3>
                      <p className="text-xs sm:text-sm text-white/75 mt-1.5 leading-relaxed">
                        {pendingConfirm === "sheets"
                          ? hasSavedSheet
                            ? `سيتم مسح وتحديث بيانات جدول "Athary AI - سجل الزوار والمسجلين" المربوط بحسابك (${workspaceEmail}) ليشمل ${usersSummary.length} حساب مسجل و ${logs.length} سجل حركة.`
                            : `سيتم إنشاء جدول جديد باسم "Athary AI - سجل الزوار والمسجلين" على حسابك (${workspaceEmail}) وكتابة ${usersSummary.length} حساب مسجل و ${logs.length} سجل حركة.`
                          : hasSavedDriveFile
                            ? `سيتم استبدال وتحديث ملف "Athary_AI_Users_Log.xlsx" الموجود على Google Drive الخاص بك (${workspaceEmail}) بأحدث ${usersSummary.length} حساب و ${logs.length} سجل.`
                            : `سيتم رفع ملف جديد باسم "Athary_AI_Users_Log.xlsx" على Google Drive الخاص بك (${workspaceEmail}) يحتوي على ${usersSummary.length} حساب مسجل و ${logs.length} سجل.`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setPendingConfirm(null)}
                      className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-medium transition-colors cursor-pointer"
                    >
                      إلغاء
                    </button>
                    <button
                      type="button"
                      onClick={() => void executeConfirmedWorkspaceSync()}
                      className="px-5 py-2 rounded-xl bg-[#1400cc] hover:bg-[#1f0ce0] text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      تأكيد التنفيذ
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
