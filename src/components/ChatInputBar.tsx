import React, { useEffect, useRef, useState } from "react";
import { ArrowUp, FileText, Folder, Image as ImageIcon, Plus, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ChatAttachment } from "../types/chat";

interface ChatInputBarProps {
  onSend: (text: string, attachments: ChatAttachment[]) => void;
  disabled?: boolean;
}

function compressImageDataUrl(
  dataUrl: string,
  mimeType: string
): Promise<{ dataUrl: string; mimeType: string; base64Data: string }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1400;
      let { width, height } = img;
      if (width <= maxDim && height <= maxDim && dataUrl.length < 1_400_000) {
        const base64Data = dataUrl.includes(",") ? dataUrl.split(",")[1] : "";
        resolve({ dataUrl, mimeType, base64Data });
        return;
      }

      if (width > height && width > maxDim) {
        height = Math.round((height * maxDim) / width);
        width = maxDim;
      } else if (height > maxDim) {
        width = Math.round((width * maxDim) / height);
        height = maxDim;
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        const base64Data = dataUrl.includes(",") ? dataUrl.split(",")[1] : "";
        resolve({ dataUrl, mimeType, base64Data });
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      const outMime = "image/jpeg";
      const compressed = canvas.toDataURL(outMime, 0.86);
      const base64Data = compressed.includes(",")
        ? compressed.split(",")[1]
        : "";
      resolve({ dataUrl: compressed, mimeType: outMime, base64Data });
    };
    img.onerror = () => {
      const base64Data = dataUrl.includes(",") ? dataUrl.split(",")[1] : "";
      resolve({ dataUrl, mimeType, base64Data });
    };
    img.src = dataUrl;
  });
}

function readFileAsAttachment(
  file: File,
  kind: "image" | "file"
): Promise<ChatAttachment> {
  return new Promise((resolve, reject) => {
    const isImageFile =
      kind === "image" ||
      file.type.startsWith("image/") ||
      /\.(jpe?g|png|webp|gif|bmp)$/i.test(file.name);

    const isTextLike =
      !isImageFile &&
      (file.type.startsWith("text/") ||
        /\.(txt|md|csv|json|js|ts|tsx|jsx|py|html|css|xml|yaml|yml|log)$/i.test(
          file.name
        ));

    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.onload = async () => {
      if (isTextLike && typeof reader.result === "string") {
        const textContent = reader.result;
        const base64Data = btoa(unescape(encodeURIComponent(textContent)));
        resolve({
          id: crypto.randomUUID(),
          name: file.name,
          mimeType: file.type || "text/plain",
          kind: "file",
          dataUrl: "",
          base64Data,
          textContent,
          sizeBytes: file.size,
        });
        return;
      }

      const rawDataUrl =
        typeof reader.result === "string" ? reader.result : "";
      const detectedMime =
        file.type || (isImageFile ? "image/jpeg" : "application/pdf");

      if (isImageFile && rawDataUrl) {
        const optimized = await compressImageDataUrl(rawDataUrl, detectedMime);
        resolve({
          id: crypto.randomUUID(),
          name: file.name,
          mimeType: optimized.mimeType,
          kind: "image",
          dataUrl: optimized.dataUrl,
          base64Data: optimized.base64Data,
          sizeBytes: file.size,
        });
        return;
      }

      const base64Data = rawDataUrl.includes(",")
        ? rawDataUrl.split(",")[1]
        : "";
      resolve({
        id: crypto.randomUUID(),
        name: file.name,
        mimeType: detectedMime,
        kind: "file",
        dataUrl: rawDataUrl,
        base64Data,
        sizeBytes: file.size,
      });
    };

    if (isTextLike) {
      reader.readAsText(file);
    } else {
      reader.readAsDataURL(file);
    }
  });
}

export const ChatInputBar: React.FC<ChatInputBarProps> = ({
  onSend,
  disabled = false,
}) => {
  const [text, setText] = useState("");
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        menuOpen &&
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [menuOpen]);

  const adjustTextareaHeight = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  };

  const handleFilesSelected = async (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: "image" | "file"
  ) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    try {
      const loaded = await Promise.all(
        Array.from(fileList).map((f) => readFileAsAttachment(f, kind))
      );
      setAttachments((prev) => [...prev, ...loaded]);
    } catch {
      // Ignore unreadable files
    } finally {
      setMenuOpen(false);
      e.target.value = "";
      textareaRef.current?.focus();
    }
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((item) => item.id !== id));
  };

  const canSend =
    !disabled && (text.trim().length > 0 || attachments.length > 0);

  const submitMessage = () => {
    if (!canSend) return;
    onSend(text.trim(), attachments);
    setText("");
    setAttachments([]);
    setMenuOpen(false);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submitMessage();
    }
  };

  return (
    <div
      ref={containerRef}
      className="fixed bottom-0 left-0 right-0 z-30 pointer-events-none px-4 pb-6 pt-4 bg-gradient-to-t from-[#020014] via-[#020014]/70 to-transparent"
    >
      <div className="max-w-2xl mx-auto relative pointer-events-auto">
        {/* Popup menu anchored right above the + button */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.96 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              role="menu"
              aria-label="Upload options"
              className="absolute right-0 bottom-full mb-3 w-52 bg-[#1c1c1e] rounded-[22px] p-1.5 shadow-[0_18px_45px_rgba(0,0,0,0.85)] border border-white/[0.06] space-y-1"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => photoInputRef.current?.click()}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-2xl text-sm font-medium text-white hover:bg-white/[0.08] flex items-center justify-between transition-colors cursor-pointer"
              >
                <span>Upload photos</span>
                <ImageIcon className="w-5 h-5 text-white/90" />
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => fileInputRef.current?.click()}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-2xl text-sm font-medium text-white hover:bg-white/[0.08] flex items-center justify-between transition-colors cursor-pointer"
              >
                <span>Upload file</span>
                <Folder className="w-5 h-5 text-white/90 fill-white/90" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hidden File Inputs */}
        <input
          ref={photoInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => handleFilesSelected(e, "image")}
          className="hidden"
        />
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,.md,.csv,.json,.js,.ts,.py,.html,.css,.xml,.pdf,image/*"
          multiple
          onChange={(e) => handleFilesSelected(e, "file")}
          className="hidden"
        />

        {/* Floating Dark Pill Container */}
        <div
          className={`bg-[#1c1c1e] shadow-[0_14px_45px_rgba(0,0,0,0.8)] border border-white/[0.05] transition-all ${
            attachments.length > 0 ? "rounded-[28px] p-2.5" : "rounded-full p-2"
          }`}
        >
          {/* Attachment Preview Strip */}
          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 px-2 pb-2.5">
              {attachments.map((att) => (
                <div
                  key={att.id}
                  className="relative group flex items-center gap-2 bg-[#27272b] rounded-2xl p-1.5 pr-7 border border-white/10"
                >
                  {att.kind === "image" && att.dataUrl ? (
                    <img
                      src={att.dataUrl}
                      alt={att.name}
                      className="w-11 h-11 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-xl bg-[#1400cc]/40 flex items-center justify-center">
                      <FileText className="w-4 h-4 text-[#f4d35e]" />
                    </div>
                  )}
                  <span className="text-xs text-white/85 max-w-[120px] truncate">
                    {att.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeAttachment(att.id)}
                    aria-label={`Remove ${att.name}`}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-black/50 hover:bg-black/80 text-white/80 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Input Row: Left Blue Send Arrow | Middle Textarea | Right + Button */}
          <div className="flex items-end gap-2.5">
            <button
              type="button"
              onClick={submitMessage}
              disabled={!canSend}
              aria-label="Send message"
              className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                canSend
                  ? "bg-[#1400cc] hover:bg-[#1c00f5] active:scale-95 text-white shadow-[0_4px_16px_rgba(20,0,204,0.55)]"
                  : "bg-[#1400cc]/75 text-white/75 cursor-not-allowed"
              }`}
            >
              <ArrowUp className="w-5 h-5 stroke-[2.5]" />
            </button>

            <textarea
              ref={textareaRef}
              rows={1}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                adjustTextareaHeight();
              }}
              onKeyDown={handleKeyDown}
              placeholder="Ask Athary AI anything..."
              aria-label="Ask Athary AI"
              className="flex-1 bg-transparent text-white placeholder-white/40 text-[15px] leading-6 py-2.5 px-1 resize-none outline-none max-h-[140px] athary-scroll"
            />

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Open upload menu"
              aria-expanded={menuOpen}
              className="w-11 h-11 rounded-full text-white/90 hover:text-white hover:bg-white/[0.08] active:scale-95 flex items-center justify-center shrink-0 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
            >
              <Plus
                className={`w-6 h-6 transition-transform duration-150 ${
                  menuOpen ? "rotate-45" : ""
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
