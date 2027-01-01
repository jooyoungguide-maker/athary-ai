import React, { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  FileDown,
  FileText,
  ImageOff,
  Pencil,
  RefreshCw,
  Share2,
} from "lucide-react";
import { motion } from "motion/react";
import { getSkillById } from "../config/skills";
import type {
  AiImagePayload,
  ChatMessage,
  MatchedLibraryBook,
  SkillId,
} from "../types/chat";
import { exportMessageToPdf } from "../utils/exportPdf";
import { AtharyEmblem } from "./BrandAssets";
import { SkillIcon } from "./SkillIcons";
import { VisualStudioCard } from "./VisualStudioCard";

interface ChatAreaProps {
  messages: ChatMessage[];
  isLoading: boolean;
  streamingMessageId?: string | null;
  activeSkillId?: SkillId | null;
  onRegenerate?: (assistantMessageId: string) => void;
  onEditUserMessage?: (userMessageId: string, newText: string) => void;
  onOpenLibraryBook?: (book: MatchedLibraryBook) => void;
}

function renderInlineFormatting(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const tokenRegex =
    /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s<>()]+)/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let keyCounter = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIdx) parts.push(text.slice(lastIdx, match.index));
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={keyCounter++} className="font-semibold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      parts.push(
        <code
          key={keyCounter++}
          className="px-1.5 py-0.5 rounded-md bg-white/10 text-blue-200 text-[13px] font-mono"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("[")) {
      const linkMatch = token.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
      if (linkMatch) {
        parts.push(
          <a
            key={keyCounter++}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-300 underline underline-offset-4 hover:text-white transition-colors break-all"
          >
            {linkMatch[1]}
          </a>
        );
      } else {
        parts.push(token);
      }
    } else if (token.startsWith("http://") || token.startsWith("https://")) {
      parts.push(
        <a
          key={keyCounter++}
          href={token}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-300 underline underline-offset-4 hover:text-white transition-colors break-all"
        >
          {token}
        </a>
      );
    }
    lastIdx = tokenRegex.lastIndex;
  }

  if (lastIdx < text.length) parts.push(text.slice(lastIdx));
  return parts;
}

const CodeBlock: React.FC<{ code: string; lang: string }> = ({ code, lang }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <div
      dir="ltr"
      className="rounded-2xl bg-[#050505] text-slate-100 border border-white/15 overflow-hidden my-3 shadow-[0_12px_32px_rgba(0,0,0,0.55)]"
    >
      <div className="px-3.5 py-2 text-[11.5px] font-medium text-neutral-400 border-b border-white/12 bg-[#0c0c0c] flex items-center justify-between">
        <span className="uppercase tracking-wider">{lang || "code"}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 text-[11.5px] text-slate-300 hover:text-white cursor-pointer transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-3.5 sm:p-4 overflow-x-auto athary-scroll text-[12.5px] sm:text-[13px] leading-[1.65] font-mono text-blue-100">
        <code>{code}</code>
      </pre>
    </div>
  );
};

const FormattedMessageText: React.FC<{ text: string; isStreaming?: boolean }> = ({
  text,
  isStreaming = false,
}) => {
  if (!text) return null;

  const lines = text.split("\n");
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];
  let listType: "ul" | "ol" | null = null;
  let tableRows: string[][] = [];
  let inCodeBlock = false;
  let codeLines: string[] = [];
  let codeLang = "";
  let blockKey = 0;

  const flushList = () => {
    if (listItems.length === 0 || !listType) return;
    if (listType === "ul") {
      blocks.push(
        <ul
          key={blockKey++}
          dir="auto"
          className="list-disc ps-5 space-y-1.5 text-[15px] sm:text-[15.5px] leading-[1.8] text-white/92"
        >
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInlineFormatting(item)}</li>
          ))}
        </ul>
      );
    } else {
      blocks.push(
        <ol
          key={blockKey++}
          dir="auto"
          className="list-decimal ps-5 space-y-1.5 text-[15px] sm:text-[15.5px] leading-[1.8] text-white/92"
        >
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInlineFormatting(item)}</li>
          ))}
        </ol>
      );
    }
    listItems = [];
    listType = null;
  };

  const flushTable = () => {
    if (tableRows.length === 0) return;
    const [headerRow, ...restRows] = tableRows;
    const bodyRows = restRows.filter(
      (r) => !r.every((cell) => /^:?-{2,}:?$/.test(cell.trim()))
    );
    blocks.push(
      <div
        key={blockKey++}
        className="my-3 overflow-x-auto athary-scroll rounded-2xl border border-white/18 bg-[#050505] shadow-[0_14px_34px_rgba(0,0,0,0.62)]"
      >
        <table dir="auto" className="w-full text-start text-[12.5px] sm:text-[13.5px] border-collapse">
          <thead className="bg-[#101010]">
            <tr>
              {headerRow.map((cell, ci) => (
                <th
                  key={ci}
                  className={`px-3.5 py-2.5 font-semibold text-blue-100 border-b border-white/15 whitespace-nowrap ${
                    ci === 0 ? "sticky start-0 bg-[#101010] z-10" : ""
                  }`}
                >
                  {renderInlineFormatting(cell.trim())}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {bodyRows.map((row, ri) => (
              <tr
                key={ri}
                className={`border-b last:border-b-0 border-white/[0.08] hover:bg-blue-500/[0.08] transition-colors ${
                  ri % 2 === 1 ? "bg-white/[0.025]" : ""
                }`}
              >
                {row.map((cell, ci) => (
                  <td
                    key={ci}
                    className={`px-3.5 py-2.5 leading-relaxed ${
                      ci === 0
                        ? "font-medium text-white sticky start-0 bg-[#080808] border-e border-white/[0.08] whitespace-nowrap"
                        : "text-white/90"
                    }`}
                  >
                    {renderInlineFormatting(cell.trim())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
    tableRows = [];
  };

  const flushCode = () => {
    if (codeLines.length === 0) return;
    blocks.push(
      <CodeBlock
        key={blockKey++}
        code={codeLines.join("\n")}
        lang={codeLang}
      />
    );
    codeLines = [];
    codeLang = "";
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();

    if (trimmed.startsWith("```")) {
      if (inCodeBlock) {
        flushCode();
        inCodeBlock = false;
      } else {
        flushList();
        flushTable();
        inCodeBlock = true;
        codeLang = trimmed.slice(3).trim();
      }
      continue;
    }

    if (inCodeBlock) {
      codeLines.push(rawLine);
      continue;
    }

    if (trimmed.startsWith("|") && trimmed.endsWith("|") && trimmed.includes("|")) {
      flushList();
      const cells = trimmed.slice(1, -1).split("|");
      tableRows.push(cells);
      continue;
    } else if (tableRows.length > 0) {
      flushTable();
    }

    if (!trimmed) {
      flushList();
      continue;
    }

    if (trimmed.startsWith("> ")) {
      flushList();
      blocks.push(
        <blockquote
          key={blockKey++}
          dir="auto"
          className="border-s-4 border-blue-400/70 ps-4 py-1 italic text-[14.5px] leading-relaxed text-white/75"
        >
          {renderInlineFormatting(trimmed.slice(2))}
        </blockquote>
      );
      continue;
    }

    if (trimmed.startsWith("### ") || trimmed.startsWith("## ") || trimmed.startsWith("# ")) {
      flushList();
      const headingText = trimmed.replace(/^#{1,3}\s+/, "");
      blocks.push(
        <h3
          key={blockKey++}
          dir="auto"
          className="text-[16.5px] sm:text-[17.5px] font-semibold text-white pt-2"
        >
          {renderInlineFormatting(headingText)}
        </h3>
      );
      continue;
    }

    const bulletMatch = trimmed.match(/^[-*•]\s+(.+)$/);
    if (bulletMatch) {
      if (listType === "ol") flushList();
      listType = "ul";
      listItems.push(bulletMatch[1]);
      continue;
    }

    const orderedMatch = trimmed.match(/^\d+\.\s+(.+)$/);
    if (orderedMatch) {
      if (listType === "ul") flushList();
      listType = "ol";
      listItems.push(orderedMatch[1]);
      continue;
    }

    flushList();
    blocks.push(
      <p
        key={blockKey++}
        dir="auto"
        className="text-[15px] sm:text-[15.5px] leading-[1.82] text-white/95 break-words"
      >
        {renderInlineFormatting(trimmed)}
      </p>
    );
  }

  flushCode();
  flushTable();
  flushList();

  return (
    <div className="space-y-3 athary-text-shadow athary-ancient-font">
      {blocks}
      {isStreaming && <span className="athary-caret" aria-hidden="true" />}
    </div>
  );
};

const AiImageCard: React.FC<{ img: AiImagePayload }> = ({ img }) => {
  const [failed, setFailed] = useState(false);

  return (
    <figure className="mt-3 overflow-hidden rounded-2xl bg-[#050505] border border-white/15 shadow-[0_14px_34px_rgba(0,0,0,0.55)]">
      {failed ? (
        <div className="flex flex-col items-center justify-center gap-2 py-8 px-4 text-center">
          <ImageOff className="w-6 h-6 text-neutral-400" />
          <p className="text-xs font-medium text-white/80">
            {img.caption || "Image unavailable"}
          </p>
        </div>
      ) : (
        <img
          src={img.imageUrl}
          alt={img.caption || "Athary AI visual"}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full max-h-80 object-cover block"
        />
      )}
      {img.caption && !failed && (
        <figcaption className="px-3.5 py-2 text-xs text-neutral-300 bg-[#0a0a0a] border-t border-white/10">
          {img.caption}
        </figcaption>
      )}
    </figure>
  );
};

/**
 * Minimal Gemini-style action bar directly beneath the open AI response:
 * Copy, Retry, Share (no Listen, no Like/Dislike).
 */
const MessageActionBar: React.FC<{
  message: ChatMessage;
  onRegenerate?: (id: string) => void;
}> = ({ message, onRegenerate }) => {
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: "Athary AI", text: message.text });
      } else {
        await navigator.clipboard.writeText(message.text);
      }
      setShared(true);
      setTimeout(() => setShared(false), 1500);
    } catch {
      // ignore
    }
  };

  const btnCls =
    "h-8 px-2.5 rounded-full inline-flex items-center gap-1.5 text-[12px] text-white/75 athary-text-shadow hover:text-white hover:bg-black/45 transition-colors cursor-pointer";

  return (
    <div dir="ltr" className="mt-2.5 flex flex-wrap items-center gap-1">
      <button type="button" onClick={handleCopy} className={btnCls} title="Copy">
        {copied ? (
          <Check className="w-3.5 h-3.5 text-emerald-400" />
        ) : (
          <Copy className="w-3.5 h-3.5" />
        )}
        <span>{copied ? "Copied" : "Copy"}</span>
      </button>

      {onRegenerate && (
        <button
          type="button"
          onClick={() => onRegenerate(message.id)}
          className={btnCls}
          title="Regenerate"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry</span>
        </button>
      )}

      <button
        type="button"
        onClick={() => exportMessageToPdf(message)}
        className={btnCls}
        title="Export PDF"
      >
        <FileDown className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">PDF</span>
      </button>

      <button type="button" onClick={handleShare} className={btnCls} title="Share">
        {shared ? (
          <Check className="w-3.5 h-3.5 text-emerald-400" />
        ) : (
          <Share2 className="w-3.5 h-3.5" />
        )}
        <span className="hidden sm:inline">{shared ? "Shared" : "Share"}</span>
      </button>
    </div>
  );
};

const SKILL_LOADING_LABELS: Record<SkillId, string> = {
  deep_research: "DeepDive is researching sources...",
  academic_research: "Scholar is structuring the paper...",
  code_generator: "CodeForge is writing code...",
  visual_studio: "VisionCraft is designing scenes...",
  ancient_translator: "Rosetta is reading the inscription...",
};

export const ChatArea: React.FC<ChatAreaProps> = ({
  messages,
  isLoading,
  streamingMessageId = null,
  activeSkillId = null,
  onRegenerate,
  onEditUserMessage,
  onOpenLibraryBook,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState("");

  // Smooth auto-scroll on new messages and keep user near bottom during word-by-word reveal
  const streamingTextLen =
    streamingMessageId
      ? messages.find((m) => m.id === streamingMessageId)?.text.length ?? 0
      : 0;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isLoading]);

  useEffect(() => {
    if (!streamingMessageId) return;
    const el = scrollContainerRef.current;
    if (!el) return;
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (distFromBottom < 180) {
      el.scrollTop = el.scrollHeight;
    }
  }, [streamingMessageId, streamingTextLen]);

  // Clean minimal home welcome screen
  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center px-5 sm:px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-7 max-w-lg text-center"
        >
          <AtharyEmblem
            variant="hero"
            size={108}
            className="w-20 h-20 sm:w-28 sm:h-28 athary-emblem-shadow"
          />
          <h1 className="text-[22px] sm:text-[32px] font-semibold leading-snug text-white text-balance athary-title-shadow">
            Where do we start?
          </h1>
        </motion.div>
      </div>
    );
  }

  return (
    <div
      ref={scrollContainerRef}
      className="flex-1 overflow-y-auto athary-scroll px-3.5 sm:px-6 pt-3 sm:pt-4 pb-6"
    >
      <div className="max-w-3xl mx-auto space-y-6 sm:space-y-8">
        {messages.map((msg) => {
          const isUser = msg.role === "user";

          if (isUser) {
            const isEditing = editingMsgId === msg.id;
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18 }}
                className="group flex flex-col items-end gap-1.5"
              >
                {isEditing ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const cleaned = editDraft.trim();
                      if (cleaned && onEditUserMessage) {
                        onEditUserMessage(msg.id, cleaned);
                      }
                      setEditingMsgId(null);
                    }}
                    className="w-full max-w-[92%] sm:max-w-[82%] bg-[#050505] border border-white/35 rounded-2xl p-3 space-y-2.5 shadow-[0_14px_34px_rgba(0,0,0,0.65)]"
                  >
                    <textarea
                      dir="auto"
                      rows={3}
                      value={editDraft}
                      onChange={(e) => setEditDraft(e.target.value)}
                      autoFocus
                      className="athary-ancient-font w-full bg-transparent text-[15px] text-white leading-relaxed outline-none resize-none"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingMsgId(null)}
                        className="h-8 px-3 rounded-lg bg-[#161616] hover:bg-[#222222] text-xs font-medium text-white cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="h-8 px-3.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer"
                      >
                        Save & Resend
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="max-w-[88%] sm:max-w-[76%] bg-blue-600 border border-blue-400/40 text-white rounded-3xl rounded-tr-lg px-4 sm:px-5 py-3 shadow-[0_10px_28px_rgba(37,99,235,0.4)] space-y-2.5">
                    {msg.attachments && msg.attachments.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {msg.attachments.map((att) =>
                          att.kind === "image" && att.dataUrl ? (
                            <img
                              key={att.id}
                              src={att.dataUrl}
                              alt={att.name}
                              className="max-h-48 sm:max-h-52 rounded-2xl object-cover border border-white/20"
                            />
                          ) : (
                            <div
                              key={att.id}
                              className="flex items-center gap-2 bg-[#141414] border border-white/12 rounded-xl px-3 py-2 text-xs text-white"
                            >
                              <FileText className="w-4 h-4 shrink-0" />
                              <span className="truncate max-w-[160px] sm:max-w-[200px]">
                                {att.name}
                              </span>
                            </div>
                          )
                        )}
                      </div>
                    )}
                    {msg.text && (
                      <p
                        dir="auto"
                        className="athary-ancient-font text-[15px] leading-relaxed whitespace-pre-wrap break-words"
                      >
                        {msg.text}
                      </p>
                    )}
                  </div>
                )}

                {!isEditing && onEditUserMessage && msg.text && !isLoading && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingMsgId(msg.id);
                      setEditDraft(msg.text);
                    }}
                    className="inline-flex items-center gap-1 text-[11.5px] text-white/55 hover:text-white opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity px-2 cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                )}
              </motion.div>
            );
          }

          const msgSkill = getSkillById(msg.skillId);
          const isStreaming = streamingMessageId === msg.id;
          const isMediaOnly = Boolean(msg.visualStudio && !msg.text && !isStreaming);

          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
              className="flex items-start gap-2.5 sm:gap-3.5"
            >
              <AtharyEmblem
                variant="badge"
                size={30}
                className="mt-1 shrink-0 w-7 h-7 sm:w-[32px] sm:h-[32px] athary-emblem-shadow"
              />

              <div
                className={`min-w-0 ${
                  isMediaOnly
                    ? "flex-1"
                    : msg.isError
                      ? "flex-1 rounded-2xl px-4 py-3 bg-red-500/15 border border-red-400/35 text-red-200"
                      : "max-w-[92%] sm:max-w-[86%] rounded-3xl rounded-tl-lg px-4 sm:px-5 py-3.5 bg-[#050505] border border-white/15 shadow-[0_12px_34px_rgba(0,0,0,0.72)]"
                }`}
              >
                {msgSkill && !msg.isError && !isMediaOnly && (
                  <div className="inline-flex items-center gap-2 mb-2.5 px-2.5 py-1 rounded-full bg-white/[0.08] border border-white/12">
                    <span className="w-4.5 h-4.5 rounded-full bg-white/95 flex items-center justify-center shrink-0">
                      <SkillIcon skillId={msgSkill.id} size={13} />
                    </span>
                    <span className="text-[11.5px] font-semibold text-blue-200">
                      {msgSkill.nameAr}
                    </span>
                  </div>
                )}

                {msg.text && (
                  <FormattedMessageText text={msg.text} isStreaming={isStreaming} />
                )}

                {msg.visualStudio && !isStreaming && (
                  <VisualStudioCard payload={msg.visualStudio} />
                )}

                {msg.images &&
                  msg.images.length > 0 &&
                  !msg.visualStudio &&
                  !isStreaming && (
                    <div
                      className={`grid gap-3 ${
                        msg.images.length > 1
                          ? "grid-cols-1 sm:grid-cols-2"
                          : "grid-cols-1"
                      }`}
                    >
                      {msg.images.map((img, i) => (
                        <AiImageCard key={`${msg.id}-img-${i}`} img={img} />
                      ))}
                    </div>
                  )}

                {msg.matchedBooks &&
                  msg.matchedBooks.length > 0 &&
                  !isStreaming && (
                    <div className="mt-4 pt-3 border-t border-white/[0.12] space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-white/55">
                        From Athary Library
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {msg.matchedBooks.map((book) => (
                          <button
                            key={`${msg.id}-bk-${book.id}`}
                            type="button"
                            onClick={() => onOpenLibraryBook?.(book)}
                            className="p-2.5 rounded-xl bg-[#0e0e0e] hover:bg-[#171717] border border-white/12 hover:border-blue-400/50 flex items-center gap-2.5 text-start transition-colors cursor-pointer"
                          >
                            <div className="w-8 h-10 rounded-md bg-[#161616] border border-white/12 flex items-center justify-center shrink-0">
                              <BookOpen className="w-3.5 h-3.5 text-blue-300" />
                            </div>
                            <span
                              dir={book.language === "ar" ? "rtl" : "ltr"}
                              className="text-[11.5px] font-medium text-white leading-snug line-clamp-2 flex-1"
                            >
                              {book.title.length > 52
                                ? `${book.title.slice(0, 50)}…`
                                : book.title}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                {msg.sources && msg.sources.length > 0 && !isStreaming && (
                  <div className="mt-3.5 pt-3 border-t border-white/[0.12] space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-white/55">
                      Sources
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {msg.sources.map((src, idx) => {
                        if (src.kind === "library" && src.bookId) {
                          const linkedBook = msg.matchedBooks?.find(
                            (b) => b.id === src.bookId
                          );
                          if (!linkedBook) return null;
                          return (
                            <button
                              key={`${msg.id}-src-${idx}`}
                              type="button"
                              onClick={() => onOpenLibraryBook?.(linkedBook)}
                              className="inline-flex items-center gap-1.5 text-[11.5px] text-neutral-200 bg-white/[0.07] hover:bg-white/[0.14] border border-white/[0.12] rounded-full px-3 py-1 transition-colors max-w-full cursor-pointer"
                            >
                              <BookOpen className="w-3 h-3 shrink-0 text-blue-300" />
                              <span className="truncate max-w-[180px] sm:max-w-[230px]">
                                {src.title}
                              </span>
                            </button>
                          );
                        }
                        if (!src.url) return null;
                        return (
                          <a
                            key={`${msg.id}-src-${idx}`}
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-[11.5px] text-blue-200 bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.12] rounded-full px-3 py-1 transition-colors max-w-full"
                          >
                            <ExternalLink className="w-3 h-3 shrink-0" />
                            <span className="truncate max-w-[180px] sm:max-w-[230px]">
                              {src.title}
                            </span>
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}

                {!msg.isError && msg.text && !isStreaming && (
                  <MessageActionBar message={msg} onRegenerate={onRegenerate} />
                )}
              </div>
            </motion.div>
          );
        })}

        {/* Open Gemini-style shimmer loading (no card box) */}
        {isLoading && !streamingMessageId && (
          <div className="flex items-start gap-2.5 sm:gap-3.5">
            <AtharyEmblem
              variant="badge"
              size={30}
              className="mt-1 shrink-0 w-7 h-7 sm:w-[32px] sm:h-[32px] animate-pulse athary-emblem-shadow"
            />
            <div className="flex-1 max-w-xl pt-1.5 space-y-2.5">
              <p className="text-[13px] font-medium text-white athary-text-shadow">
                {activeSkillId ? SKILL_LOADING_LABELS[activeSkillId] : "Thinking..."}
              </p>
              <div className="space-y-2">
                <div className="h-3 w-[88%] rounded-full athary-skeleton" />
                <div className="h-3 w-[70%] rounded-full athary-skeleton" />
                <div className="h-3 w-[48%] rounded-full athary-skeleton" />
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
};
