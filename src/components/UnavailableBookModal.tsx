import React, { useEffect, useState } from "react";
import { Bookmark, BookOpen, Calendar, Globe, Sparkles, User, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

export interface PreviewBookData {
  id: string;
  title: string;
  author: string;
  year?: string;
  language: "ar" | "en" | "fr";
  kind?: "book" | "magazine" | "newspaper" | "comic";
  coverUrl: string;
  pdfUrl: string;
  downloadUrl: string;
  availabilityNote?: string;
}

interface UnavailableBookModalProps {
  book: PreviewBookData | null;
  resolvedCoverUrl: string;
  isSaved: boolean;
  onClose: () => void;
  onAskAboutBook: (book: PreviewBookData) => void;
  onToggleSave?: (book: PreviewBookData) => void;
}

const LANG_LABEL: Record<"ar" | "en" | "fr", string> = {
  ar: "العربية",
  en: "English",
  fr: "Français",
};

export const UnavailableBookModal: React.FC<UnavailableBookModalProps> = ({
  book,
  resolvedCoverUrl,
  isSaved,
  onClose,
  onAskAboutBook,
  onToggleSave,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [book?.id]);

  useEffect(() => {
    if (!book) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [book, onClose]);

  return (
    <AnimatePresence>
      {book && (
        <motion.div
          key="unavailable-book-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            key="unavailable-book-card"
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            dir={book.language === "ar" ? "rtl" : "ltr"}
            className="w-full max-w-lg rounded-2xl bg-[#0a0a0a] border border-white/15 shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 pt-4 pb-3 border-b border-white/10 flex items-center justify-between gap-3">
              <span
                dir="rtl"
                className="text-[12px] font-semibold text-neutral-300"
              >
                {book.availabilityNote || "غير متوفر للقراءة المباشرة"}
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="إغلاق المعاينة"
                className="w-8 h-8 rounded-full flex items-center justify-center text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 flex flex-col sm:flex-row gap-5 items-center sm:items-start">
              {/* Large Cover */}
              <div className="w-[140px] sm:w-[152px] aspect-[2/3] rounded-xl overflow-hidden bg-[#121212] border border-white/15 shrink-0 shadow-[0_12px_32px_rgba(0,0,0,0.65)] flex items-center justify-center">
                {!imgFailed && resolvedCoverUrl ? (
                  <img
                    src={resolvedCoverUrl}
                    alt={book.title}
                    decoding="async"
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <BookOpen className="w-10 h-10 text-neutral-500" />
                )}
              </div>

              {/* Book Details */}
              <div className="flex-1 min-w-0 w-full flex flex-col justify-between gap-4 text-center sm:text-start">
                <div className="space-y-3">
                  <h3 className="text-[17px] sm:text-[18px] font-bold text-white leading-[1.45]">
                    {book.title}
                  </h3>

                  <div className="space-y-2 text-[13px] text-neutral-300">
                    {book.author && (
                      <div className="flex items-center justify-center sm:justify-start gap-2">
                        <User className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                        <span className="truncate">{book.author}</span>
                      </div>
                    )}
                    {book.year && (
                      <div className="flex items-center justify-center sm:justify-start gap-2">
                        <Calendar className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                        <span className="tabular-nums">{book.year}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-center sm:justify-start gap-2">
                      <Globe className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                      <span>{LANG_LABEL[book.language] || book.language}</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => onAskAboutBook(book)}
                    className="flex-1 h-11 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span dir="rtl">اسأل أثري عن الكتاب</span>
                  </button>

                  {onToggleSave && (
                    <button
                      type="button"
                      onClick={() => onToggleSave(book)}
                      aria-label={isSaved ? "إزالة من المحفوظات" : "حفظ الكتاب"}
                      title={isSaved ? "محفوظ" : "حفظ"}
                      className={`h-11 px-3.5 rounded-xl border inline-flex items-center justify-center gap-1.5 text-[13px] font-medium transition-colors cursor-pointer shrink-0 ${
                        isSaved
                          ? "bg-blue-600/20 border-blue-400/50 text-blue-300"
                          : "bg-[#141414] border-white/15 text-neutral-300 hover:text-white hover:border-white/35"
                      }`}
                    >
                      <Bookmark
                        className={`w-4 h-4 ${isSaved ? "fill-current" : ""}`}
                      />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
