import React, { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  Camera,
  Check,
  FileText,
  Film,
  Folder,
  Image as ImageIcon,
  Plus,
  Square,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ATHARY_SKILLS, getSkillById } from "../config/skills";
import type { ChatAttachment, SkillId, VisualMediaMode } from "../types/chat";
import { SkillIcon } from "./SkillIcons";

interface ChatInputBarProps {
  onSend: (text: string, attachments: ChatAttachment[]) => void;
  onStop?: () => void;
  isGenerating?: boolean;
  disabled?: boolean;
  activeSkillId?: SkillId | null;
  visualMediaMode?: VisualMediaMode;
  onSelectSkill?: (skillId: SkillId | null) => void;
  onChangeMediaMode?: (mode: VisualMediaMode) => void;
  onOpenSkills?: () => void;
  isSplitView?: boolean;
  splitBookTitle?: string;
  splitBookPage?: number;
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
      const base64Data = compressed.includes(",") ? compressed.split(",")[1] : "";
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

      const rawDataUrl = typeof reader.result === "string" ? reader.result : "";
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

      const base64Data = rawDataUrl.includes(",") ? rawDataUrl.split(",")[1] : "";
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

    if (isTextLike) reader.readAsText(file);
    else reader.readAsDataURL(file);
  });
}

export const ChatInputBar: React.FC<ChatInputBarProps> = ({
  onSend,
  onStop,
  isGenerating = false,
  disabled = false,
  activeSkillId = null,
  visualMediaMode = "video",
  onSelectSkill,
  onChangeMediaMode,
  onOpenSkills,
  isSplitView = false,
  splitBookTitle,
  splitBookPage,
}) => {
  const [text, setText] = useState("");
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeSkill = getSkillById(activeSkillId);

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
      // ignore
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
    !disabled && !isGenerating && (text.trim().length > 0 || attachments.length > 0);

  const submitMessage = () => {
    if (!canSend) return;
    onSend(text.trim(), attachments);
    setText("");
    setAttachments([]);
    setMenuOpen(false);
    if (textareaRef.current) textareaRef.current.style.height = "auto";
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
      className={`shrink-0 z-30 px-2.5 sm:px-4 ${
        isSplitView
          ? "pb-[max(0.65rem,env(safe-area-inset-bottom))] pt-1.5"
          : "pb-[max(0.9rem,env(safe-area-inset-bottom))] pt-1.5"
      }`}
    >
      <div className="max-w-3xl mx-auto relative">
        {/* All actions neatly consolidated inside the + menu */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.96 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              role="menu"
              aria-label="Actions menu"
              className="absolute right-0 bottom-full mb-3 w-52 bg-[#050505] rounded-2xl p-1.5 shadow-[0_18px_45px_rgba(0,0,0,0.88)] border border-white/15 space-y-1 z-40"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => photoInputRef.current?.click()}
                className="w-full h-10 px-3.5 rounded-xl text-[13.5px] font-medium text-white hover:bg-[#161616] flex items-center justify-between transition-colors cursor-pointer"
              >
                <span>Upload photos</span>
                <ImageIcon className="w-4 h-4 text-blue-400" />
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-10 px-3.5 rounded-xl text-[13.5px] font-medium text-white hover:bg-[#161616] flex items-center justify-between transition-colors cursor-pointer"
              >
                <span>Upload file</span>
                <Folder className="w-4 h-4 text-blue-400" />
              </button>

              <div className="my-1 border-t border-white/10" />

              {ATHARY_SKILLS.map((skill) => {
                const isSelected = activeSkillId === skill.id;
                return (
                  <button
                    key={skill.id}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onSelectSkill?.(isSelected ? null : skill.id);
                      setMenuOpen(false);
                      textareaRef.current?.focus();
                    }}
                    className={`w-full h-10 px-3 rounded-xl text-[13.5px] font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-blue-600/20 text-blue-200 border border-blue-500/40"
                        : "text-white hover:bg-[#161616] border border-transparent"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <span className="w-5 h-5 rounded-md bg-white/95 flex items-center justify-center shrink-0">
                        <SkillIcon skillId={skill.id} size={14} />
                      </span>
                      <span className="truncate">{skill.nameAr}</span>
                    </span>
                    {isSelected && (
                      <Check className="w-3.5 h-3.5 text-blue-300 shrink-0" />
                    )}
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hidden file inputs */}
        <input
          ref={photoInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => handleFilesSelected(e, "image")}
          className="hidden"
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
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

        {/* Minimal Pure-Black Composer Card */}
        <div
          className={`bg-[#050505] shadow-[0_14px_42px_rgba(0,0,0,0.78)] border border-white/16 transition-all focus-within:border-white/40 ${
            attachments.length > 0 || activeSkill || splitBookTitle
              ? "rounded-[26px] p-2.5"
              : "rounded-[28px] p-2"
          }`}
        >
          {/* Minimal Ask-Inside-Book indicator (visible only when Split View is open) */}
          {splitBookTitle && (
            <div
              dir="auto"
              className="flex items-center gap-2 px-2 pb-1.5 mb-1.5 border-b border-white/10 text-[11px] text-blue-300/90"
            >
              <span className="truncate flex-1">
                {splitBookTitle}
              </span>
              {splitBookPage && (
                <span className="text-neutral-400 tabular-nums shrink-0">
                  p. {splitBookPage}
                </span>
              )}
            </div>
          )}
          {/* Active Skill Strip */}
          {activeSkill && (
            <div
              dir="rtl"
              className="flex flex-wrap items-center justify-between gap-2 px-2 pb-2 mb-1.5 border-b border-white/12"
            >
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-6 h-6 rounded-lg bg-white/95 flex items-center justify-center shrink-0">
                  <SkillIcon skillId={activeSkill.id} size={18} />
                </div>
                <span className="text-[12.5px] font-semibold truncate text-white">
                  {activeSkill.nameAr}
                </span>
                {onSelectSkill && (
                  <button
                    type="button"
                    onClick={() => onSelectSkill(null)}
                    aria-label="Clear active skill"
                    className="w-5 h-5 rounded-full bg-white/12 hover:bg-white/22 text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                {activeSkill.id === "visual_studio" && onChangeMediaMode && (
                  <div className="inline-flex items-center bg-[#121212] rounded-lg p-0.5 border border-white/12">
                    <button
                      type="button"
                      onClick={() => onChangeMediaMode("image")}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer ${
                        visualMediaMode === "image"
                          ? "bg-blue-600 text-white"
                          : "text-neutral-400 hover:text-white"
                      }`}
                    >
                      <ImageIcon className="w-3 h-3" />
                      <span>Image</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeMediaMode("video")}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer ${
                        visualMediaMode === "video"
                          ? "bg-blue-600 text-white"
                          : "text-neutral-400 hover:text-white"
                      }`}
                    >
                      <Film className="w-3 h-3" />
                      <span>Video</span>
                    </button>
                  </div>
                )}

                {activeSkill.id === "ancient_translator" && (
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-semibold cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Scan Script</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Attachments Preview */}
          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 px-2 pb-2">
              {attachments.map((att) => (
                <div
                  key={att.id}
                  className="relative flex items-center gap-2 bg-[#121212] rounded-xl p-1.5 pr-7 border border-white/12"
                >
                  {att.kind === "image" && att.dataUrl ? (
                    <img
                      src={att.dataUrl}
                      alt={att.name}
                      className="w-10 h-10 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-lg bg-blue-500/15 flex items-center justify-center">
                      <FileText className="w-4 h-4 text-blue-400" />
                    </div>
                  )}
                  <span className="text-xs text-white max-w-[120px] truncate">
                    {att.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeAttachment(att.id)}
                    aria-label={`Remove ${att.name}`}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Clean Main Row: Send | Textarea | + */}
          <div className="flex items-end gap-1.5 sm:gap-2">
            {isGenerating && onStop ? (
              <button
                type="button"
                onClick={onStop}
                title="Stop generating"
                aria-label="Stop generating"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center shrink-0 transition-all cursor-pointer"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
              </button>
            ) : (
              <button
                type="button"
                onClick={submitMessage}
                disabled={!canSend}
                aria-label="Send message"
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shrink-0 transition-all ${
                  canSend
                    ? "bg-blue-600 hover:bg-blue-500 active:scale-95 text-white shadow-[0_4px_14px_rgba(37,99,235,0.45)] cursor-pointer"
                    : "bg-blue-600/35 text-white/55 cursor-not-allowed"
                }`}
              >
                <ArrowUp className="w-4.5 h-4.5 sm:w-5 sm:h-5 stroke-[2.5]" />
              </button>
            )}

            <textarea
              ref={textareaRef}
              rows={1}
              value={text}
              dir={activeSkill ? "rtl" : "auto"}
              onChange={(e) => {
                setText(e.target.value);
                adjustTextareaHeight();
              }}
              onKeyDown={handleKeyDown}
              placeholder={activeSkill?.placeholderEn || "Ask Athary AI..."}
              aria-label="Ask Athary AI"
              className="athary-ancient-font flex-1 min-w-0 bg-transparent placeholder-neutral-500 text-[16px] sm:text-[15px] leading-6 py-1.5 sm:py-2 px-1.5 resize-none outline-none max-h-[130px] athary-scroll text-white"
            />

            {/* Single + Button holding Photos, Files & Skills */}
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Open actions menu"
              aria-expanded={menuOpen}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full text-neutral-300 hover:text-white hover:bg-[#1a1a1a] flex items-center justify-center shrink-0 transition-all cursor-pointer"
            >
              <Plus
                className={`w-5 h-5 transition-transform duration-150 ${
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
