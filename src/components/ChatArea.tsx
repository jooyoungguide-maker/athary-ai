import React, { useEffect, useRef, useState } from "react";
import { Check, Copy, FileText, ImageOff } from "lucide-react";
import { motion } from "motion/react";
import { AiImagePayload, ChatMessage } from "../types/chat";
import { AtharyEmblem } from "./BrandAssets";

interface ChatAreaProps {
  messages: ChatMessage[];
  isLoading: boolean;
}

/**
 * Renders inline bold (**text**), inline code (`code`), markdown links ([label](url)),
 * and bare https:// URLs safely as React nodes.
 */
function renderInlineFormatting(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const tokenRegex =
    /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s<>()]+)/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let keyCounter = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push(text.slice(lastIdx, match.index));
    }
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
          className="px-1.5 py-0.5 rounded bg-white/10 text-[#f4d35e] text-[13px]"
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
            className="text-[#f4d35e] underline underline-offset-4 hover:text-white transition-colors break-all"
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
          className="text-[#f4d35e] underline underline-offset-4 hover:text-white transition-colors break-all"
        >
          {token}
        </a>
      );
    }
    lastIdx = tokenRegex.lastIndex;
  }

  if (lastIdx < text.length) {
    parts.push(text.slice(lastIdx));
  }

  return parts;
}

/**
 * Clean, safe Markdown-like renderer supporting headings, lists, paragraphs, and fenced code blocks.
 */
const FormattedMessageText: React.FC<{ text: string }> = ({ text }) => {
  if (!text) return null;

  const lines = text.split("\n");
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];
  let listType: "ul" | "ol" | null = null;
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
          className="list-disc ps-5 space-y-1.5 text-[15px] leading-relaxed text-white/90"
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
          className="list-decimal ps-5 space-y-1.5 text-[15px] leading-relaxed text-white/90"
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

  const flushCode = () => {
    if (codeLines.length === 0) return;
    blocks.push(
      <div
        key={blockKey++}
        dir="ltr"
        className="rounded-2xl bg-[#111114] border border-white/[0.08] overflow-hidden my-2"
      >
        {codeLang && (
          <div className="px-3.5 py-1.5 text-[11px] uppercase tracking-wider text-white/50 border-b border-white/[0.06] bg-white/[0.02]">
            {codeLang}
          </div>
        )}
        <pre className="p-3.5 overflow-x-auto text-[13px] leading-relaxed text-[#e6e6ff] font-mono">
          <code>{codeLines.join("\n")}</code>
        </pre>
      </div>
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
        inCodeBlock = true;
        codeLang = trimmed.slice(3).trim();
      }
      continue;
    }

    if (inCodeBlock) {
      codeLines.push(rawLine);
      continue;
    }

    const line = trimmed;

    if (!line) {
      flushList();
      continue;
    }

    if (line.startsWith("### ") || line.startsWith("## ") || line.startsWith("# ")) {
      flushList();
      const headingText = line.replace(/^#{1,3}\s+/, "");
      blocks.push(
        <h3
          key={blockKey++}
          dir="auto"
          className="text-[15px] sm:text-base font-semibold text-[#f4d35e] pt-1"
        >
          {renderInlineFormatting(headingText)}
        </h3>
      );
      continue;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.+)$/);
    if (bulletMatch) {
      if (listType === "ol") flushList();
      listType = "ul";
      listItems.push(bulletMatch[1]);
      continue;
    }

    const orderedMatch = line.match(/^\d+\.\s+(.+)$/);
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
        className="text-[15px] leading-relaxed text-white/90 break-words"
      >
        {renderInlineFormatting(line)}
      </p>
    );
  }

  flushCode();
  flushList();

  return <div className="space-y-2.5">{blocks}</div>;
};

/**
 * Resilient AI Image frame with automatic styled fallback if an external URL fails to load.
 */
const AiImageCard: React.FC<{ img: AiImagePayload }> = ({ img }) => {
  const [failed, setFailed] = useState(false);

  return (
    <figure className="mt-3 overflow-hidden rounded-2xl bg-[#121215] border border-white/[0.08]">
      {failed ? (
        <div className="flex flex-col items-center justify-center gap-2 py-8 px-4 bg-gradient-to-br from-[#0e044d] via-[#171721] to-[#111114] text-center">
          <ImageOff className="w-6 h-6 text-[#f4d35e]/80" />
          <p className="text-xs font-medium text-white/80">
            {img.caption || "Visual preview unavailable"}
          </p>
          <span className="text-[11px] text-white/45 break-all max-w-xs">
            {img.imageUrl}
          </span>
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
        <figcaption className="px-3.5 py-2 text-xs text-white/75 border-t border-white/[0.06]">
          {img.caption}
        </figcaption>
      )}
    </figure>
  );
};

const CopyMessageButton: React.FC<{ text: string }> = ({ text }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title="Copy answer"
      aria-label="Copy answer"
      className="mt-2.5 inline-flex items-center gap-1.5 text-xs text-white/45 hover:text-white/85 transition-colors cursor-pointer"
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
  );
};

export const ChatArea: React.FC<ChatAreaProps> = ({ messages, isLoading }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center px-6 pb-24">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-center justify-center gap-5 sm:gap-7 max-w-lg"
        >
          <AtharyEmblem
            variant="hero"
            size={112}
            className="w-24 h-24 sm:w-28 sm:h-28"
          />
          <h1 className="text-2xl sm:text-[32px] font-medium text-white leading-snug text-center text-balance">
            Where do we start?
          </h1>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto athary-scroll px-4 sm:px-6 pt-3 pb-36">
      <div className="max-w-3xl mx-auto space-y-5">
        {messages.map((msg) => {
          const isUser = msg.role === "user";

          if (isUser) {
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="flex justify-end"
              >
                <div className="max-w-[85%] sm:max-w-[75%] bg-[#1700a8]/80 text-white rounded-3xl px-5 py-3.5 shadow-[0_10px_28px_rgba(0,0,0,0.4)] border border-white/10 space-y-2.5">
                  {msg.attachments && msg.attachments.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {msg.attachments.map((att) =>
                        att.kind === "image" && att.dataUrl ? (
                          <img
                            key={att.id}
                            src={att.dataUrl}
                            alt={att.name}
                            referrerPolicy="no-referrer"
                            className="max-h-52 rounded-2xl object-cover border border-white/15"
                          />
                        ) : (
                          <div
                            key={att.id}
                            className="flex items-center gap-2 bg-black/30 rounded-xl px-3 py-2 text-xs text-white/90"
                          >
                            <FileText className="w-4 h-4 text-[#f4d35e] shrink-0" />
                            <span className="truncate max-w-[180px]">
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
                      className="text-[15px] leading-relaxed whitespace-pre-wrap break-words"
                    >
                      {msg.text}
                    </p>
                  )}
                </div>
              </motion.div>
            );
          }

          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
              className="flex items-start gap-3"
            >
              <AtharyEmblem
                variant="badge"
                size={34}
                className="mt-1 hidden sm:block"
              />
              <div
                className={`max-w-[92%] sm:max-w-[82%] rounded-3xl px-5 py-4 shadow-[0_12px_34px_rgba(0,0,0,0.5)] border ${
                  msg.isError
                    ? "bg-[#2a181c] border-red-400/25 text-red-100"
                    : "bg-[#1c1c1e] border-white/[0.06] text-white/95"
                }`}
              >
                <FormattedMessageText text={msg.text} />

                {msg.images && msg.images.length > 0 && (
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

                {!msg.isError && msg.text && (
                  <CopyMessageButton text={msg.text} />
                )}
              </div>
            </motion.div>
          );
        })}

        {isLoading && (
          <div className="flex items-start gap-3">
            <AtharyEmblem
              variant="badge"
              size={34}
              className="mt-1 hidden sm:block"
            />
            <div className="bg-[#1c1c1e] border border-white/[0.06] rounded-3xl px-5 py-3.5 shadow-[0_12px_34px_rgba(0,0,0,0.5)] flex items-center gap-2.5 text-sm text-white/75">
              <span>Athary AI is thinking</span>
              <span className="inline-flex gap-1" aria-hidden="true">
                <span className="w-1.5 h-1.5 rounded-full bg-[#f4d35e] animate-bounce [animation-delay:-0.2s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#f4d35e] animate-bounce [animation-delay:-0.1s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#f4d35e] animate-bounce" />
              </span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
};
