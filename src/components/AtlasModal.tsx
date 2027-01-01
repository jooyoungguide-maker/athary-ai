import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  BookText,
  Check,
  Columns2,
  Download,
  FileText,
  Info,
  Landmark,
  Loader2,
  MapPin,
  Minus,
  Newspaper,
  Plus,
  Search,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { ActiveSplitBook } from "../types/chat";
import {
  getLatestReadingProgress,
  getSavedBookPage,
  type LibraryUserState,
  type ReadingProgressRecord,
  type SavedLibraryBookRecord,
} from "../utils/libraryState";
import {
  getApiBase,
  isStandaloneFileMode,
  queryOfflineCatalog,
} from "../utils/standaloneOffline";
import { AtharyPdfReader } from "./AtharyPdfReader";
import { UnavailableBookModal } from "./UnavailableBookModal";

type TopSection = "books" | "magazines" | "newspapers" | "comics" | "saved" | "info";
type PublicationKind = "book" | "magazine" | "newspaper" | "comic";
type ReaderMode = "pages" | "text";
type ReaderTheme = "dark" | "light";

interface CatalogItem {
  id: string;
  ar: string;
  en: string;
  wikiTitle: string;
  category: string;
  era?: string;
}

interface AtharyBookItem {
  id: string;
  title: string;
  author: string;
  year?: string;
  language: "ar" | "en" | "fr";
  kind?: PublicationKind;
  coverUrl: string;
  pdfUrl: string;
  downloadUrl: string;
  available?: boolean;
  availabilityNote?: string;
  isUserUploaded?: boolean;
  sizeBytes?: number;
}

interface BookMetaResponse {
  id: string;
  title: string;
  author: string;
  year?: string;
  language: "ar" | "en" | "fr";
  description?: string;
  pdfAvailable: boolean;
  textAvailable: boolean;
  pdfUrl: string | null;
  downloadUrl: string | null;
  textUrl: string | null;
  coverUrl: string;
  isUserUploaded?: boolean;
}

interface CatalogCounts {
  total?: number;
  places?: number;
  site?: number;
  temple?: number;
  tomb?: number;
  king?: number;
  museum?: number;
  artifact?: number;
  deity?: number;
  books?: number;
  magazines?: number;
  newspapers?: number;
  comics?: number;
}

interface AtlasModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTopic: (promptText: string) => void;
  onOpenSplitView?: (book: ActiveSplitBook) => void;
  libraryState?: LibraryUserState;
  onToggleSaveBook?: (book: Omit<SavedLibraryBookRecord, "savedAt">) => void;
  onUpdateReadingProgress?: (record: Omit<ReadingProgressRecord, "updatedAt">) => void;
}

const PUB_PAGE_SIZE = 36;
const INFO_PAGE_SIZE = 48;

const TOP_TABS: Array<{
  id: TopSection;
  label: string;
  countKey?: keyof CatalogCounts;
  icon: "book" | "magazine" | "newspaper" | "comic" | "saved" | "info";
}> = [
  { id: "books", label: "Books", countKey: "books", icon: "book" },
  { id: "magazines", label: "Magazines", countKey: "magazines", icon: "magazine" },
  { id: "newspapers", label: "Newspapers", countKey: "newspapers", icon: "newspaper" },
  { id: "comics", label: "Comics", countKey: "comics", icon: "comic" },
  { id: "saved", label: "Saved", icon: "saved" },
  { id: "info", label: "Archive Info", countKey: "total", icon: "info" },
];

const INFO_CATEGORIES: Array<{
  id: string;
  label: string;
  countKey?: keyof CatalogCounts;
}> = [
  { id: "all", label: "All", countKey: "total" },
  { id: "places", label: "Sites & Places", countKey: "places" },
  { id: "king", label: "Kings & Queens", countKey: "king" },
  { id: "museum", label: "Museums & Scholars", countKey: "museum" },
  { id: "temple", label: "Temples", countKey: "temple" },
  { id: "tomb", label: "Pyramids & Tombs", countKey: "tomb" },
  { id: "artifact", label: "Artifacts & Papyri", countKey: "artifact" },
  { id: "deity", label: "Deities", countKey: "deity" },
];

const TEXT_SIZE_CLASSES = [
  "text-[14px] leading-[1.9]",
  "text-[16px] leading-[1.95]",
  "text-[18px] leading-[2]",
  "text-[20px] leading-[2.05]",
];

const TabIcon: React.FC<{ name: string }> = ({ name }) => {
  if (name === "newspaper") return <Newspaper className="w-4 h-4 shrink-0" />;
  if (name === "magazine") return <BookText className="w-4 h-4 shrink-0" />;
  if (name === "comic") return <FileText className="w-4 h-4 shrink-0" />;
  if (name === "saved") return <Bookmark className="w-4 h-4 shrink-0" />;
  if (name === "info") return <Info className="w-4 h-4 shrink-0" />;
  return <BookOpen className="w-4 h-4 shrink-0" />;
};

const BookCoverThumb: React.FC<{
  coverUrl: string;
  title: string;
  kind?: PublicationKind;
  onClick?: () => void;
}> = ({ coverUrl, title, kind = "book", onClick }) => {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const wrapperClass = `relative w-[46px] h-[64px] sm:w-[54px] sm:h-[74px] rounded-lg overflow-hidden bg-[#0a0a0a] border border-white/12 shrink-0 ${
    onClick ? "cursor-pointer" : ""
  }`;

  if (failed || !coverUrl) {
    return (
      <div
        onClick={onClick}
        className={`${wrapperClass} bg-gradient-to-b from-[#181818] to-[#080808] flex items-center justify-center p-1.5`}
      >
        {kind === "newspaper" ? (
          <Newspaper className="w-4 h-4 text-neutral-300" />
        ) : (
          <BookOpen className="w-4 h-4 text-neutral-300" />
        )}
      </div>
    );
  }

  return (
    <div onClick={onClick} className={wrapperClass}>
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 athary-skeleton"
        />
      )}
      <img
        src={coverUrl}
        alt={title}
        width={54}
        height={74}
        loading="lazy"
        decoding="async"
        fetchPriority="low"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover transition-opacity duration-200 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
};

function formatShortTitle(raw: string, author?: string): string {
  let t = (raw || "").replace(/\.pdf$/i, "").replace(/_/g, " ").trim();
  // Remove author name echoed inside title
  if (author && author.trim().length > 3) {
    const escaped = author.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    t = t.replace(new RegExp(`\\s*[-–—|•·:]?\\s*${escaped}\\s*$`, "i"), "").trim();
  }
  // Cut verbose subtitles after pipe/colon/dash
  t = t.split(/\s*(?:\||—|–|:\s+-\s+|\s+-\s+)\s*/)[0]?.trim() || t;
  // Remove parenthetical long notes & trailing brackets
  t = t.replace(/\s*\([^)]{10,}\)/g, "").replace(/\s*\[[^\]]*\]/g, "").trim();
  // Remove trailing volume clutter only when title is already long
  if (t.length > 38) {
    t = t.replace(/\s+(?:الجزء|مجلد|المجلد|طبعة|تأليف|تحقيق|ترجمة)\b.*$/i, "").trim();
  }
  t = t.replace(/\s{2,}/g, " ").trim();
  if (t.length > 44) {
    t = t.slice(0, 42).replace(/\s+\S*$/, "") + "…";
  }
  return t || raw;
}

function sectionToKind(section: TopSection): PublicationKind {
  if (section === "magazines") return "magazine";
  if (section === "newspapers") return "newspaper";
  if (section === "comics") return "comic";
  return "book";
}

const EMPTY_LIBRARY_STATE: LibraryUserState = {
  savedBooks: [],
  readingProgress: {},
};

export const AtlasModal: React.FC<AtlasModalProps> = ({
  isOpen,
  onClose,
  onSelectTopic,
  onOpenSplitView,
  libraryState = EMPTY_LIBRARY_STATE,
  onToggleSaveBook,
  onUpdateReadingProgress,
}) => {
  const [topSection, setTopSection] = useState<TopSection>("books");
  const [infoCategory, setInfoCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [books, setBooks] = useState<AtharyBookItem[]>([]);
  const [counts, setCounts] = useState<CatalogCounts>({});
  const [total, setTotal] = useState(0);
  const [filteredTotal, setFilteredTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  // Built-in Athary PDF Reader state
  const [activeBook, setActiveBook] = useState<AtharyBookItem | null>(null);
  const [previewBook, setPreviewBook] = useState<AtharyBookItem | null>(null);
  const [readerMode, setReaderMode] = useState<ReaderMode>("pages");
  const [readerTheme, setReaderTheme] = useState<ReaderTheme>("dark");
  const [textSizeIdx, setTextSizeIdx] = useState(1);
  const [bookMeta, setBookMeta] = useState<BookMetaResponse | null>(null);
  const [bookText, setBookText] = useState("");
  const [bookTextTruncated, setBookTextTruncated] = useState(false);
  const [textLoading, setTextLoading] = useState(false);
  const [textError, setTextError] = useState<string | null>(null);

  // Upload PDF form state
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadAuthor, setUploadAuthor] = useState("");
  const [uploadYear, setUploadYear] = useState("");
  const [uploadLang, setUploadLang] = useState<"ar" | "en" | "fr">("ar");
  const [uploadKind, setUploadKind] = useState<PublicationKind>("book");
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const apiBase = getApiBase();
  const isSavedSection = topSection === "saved";
  const isPubSection = topSection !== "info" && topSection !== "saved";
  const effectiveCategory = isPubSection ? topSection : infoCategory;
  const pageSize = isPubSection ? PUB_PAGE_SIZE : INFO_PAGE_SIZE;

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (showUploadForm) setShowUploadForm(false);
      else if (activeBook) setActiveBook(null);
      else onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose, activeBook, showUploadForm]);

  useEffect(() => {
    if (!isOpen) {
      setActiveBook(null);
      setPreviewBook(null);
      setShowUploadForm(false);
      setBookMeta(null);
      setBookText("");
      setTextError(null);
      setUploadError(null);
      setUploadSuccess(null);
    }
  }, [isOpen]);

  const fetchCatalogPage = (
    targetOffset: number,
    append: boolean,
    cancelledRef: { current: boolean },
    signal?: AbortSignal
  ) => {
    if (isStandaloneFileMode() && !apiBase) {
      if (isPubSection) {
        setBooks([]);
        setFilteredTotal(0);
        setLoading(false);
        setLoadingMore(false);
        return;
      }
      const offline = queryOfflineCatalog({
        q: query,
        category: effectiveCategory === "places" ? "site" : effectiveCategory,
        limit: pageSize,
      });
      setTotal(offline.total);
      setFilteredTotal(offline.filteredTotal);
      setItems(offline.items);
      setOffset(offline.items.length);
      setLoading(false);
      setLoadingMore(false);
      return;
    }

    if (append) setLoadingMore(true);
    else setLoading(true);

    const params = new URLSearchParams({
      q: query,
      category: effectiveCategory,
      offset: String(targetOffset),
      limit: String(pageSize),
    });

    fetch(`${apiBase}/api/catalog?${params.toString()}`, { signal })
      .then(async (res) => {
        const rawText = await res.text();
        if (!res.ok) throw new Error(`Catalog HTTP ${res.status}`);
        return JSON.parse(rawText) as {
          total?: number;
          filteredTotal?: number;
          counts?: CatalogCounts;
          items?: CatalogItem[];
          books?: AtharyBookItem[];
        };
      })
      .then((data) => {
        if (cancelledRef.current) return;
        setTotal(data.total ?? 0);
        setFilteredTotal(data.filteredTotal ?? 0);
        if (data.counts) setCounts(data.counts);

        if (isPubSection) {
          const nextBooks = Array.isArray(data.books) ? data.books : [];
          setBooks((prev) => (append ? [...prev, ...nextBooks] : nextBooks));
          setOffset(targetOffset + nextBooks.length);
        } else {
          const nextItems = Array.isArray(data.items) ? data.items : [];
          setItems((prev) => (append ? [...prev, ...nextItems] : nextItems));
          setOffset(targetOffset + nextItems.length);
        }
      })
      .catch((err: unknown) => {
        if (
          cancelledRef.current ||
          append ||
          (err instanceof DOMException && err.name === "AbortError")
        ) {
          return;
        }
        if (isPubSection) {
          setBooks([]);
          setFilteredTotal(0);
          return;
        }
        const offline = queryOfflineCatalog({
          q: query,
          category: effectiveCategory === "places" ? "site" : effectiveCategory,
          limit: pageSize,
        });
        setTotal(offline.total);
        setFilteredTotal(offline.filteredTotal);
        setItems(offline.items);
        setOffset(offline.items.length);
      })
      .finally(() => {
        if (!cancelledRef.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      });
  };

  useEffect(() => {
    if (!isOpen || activeBook || isSavedSection) return;
    const cancelledRef = { current: false };
    const abortController = new AbortController();
    const delayMs = query.trim().length > 0 ? 280 : 0;

    setOffset(0);
    if (delayMs > 0) setLoading(true);

    const timer = window.setTimeout(() => {
      if (!cancelledRef.current) {
        fetchCatalogPage(0, false, cancelledRef, abortController.signal);
      }
    }, delayMs);

    return () => {
      cancelledRef.current = true;
      window.clearTimeout(timer);
      abortController.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, query, effectiveCategory, activeBook, refreshTick, isSavedSection]);

  useEffect(() => {
    if (!activeBook) return;
    let cancelled = false;
    setReaderMode("pages");
    setBookMeta(null);
    setBookText("");
    setBookTextTruncated(false);
    setTextError(null);

    fetch(
      `${apiBase}/api/book-file?id=${encodeURIComponent(activeBook.id)}&mode=meta`
    )
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to load info");
        return (await res.json()) as BookMetaResponse;
      })
      .then((data) => {
        if (!cancelled) setBookMeta(data);
      })
      .catch(() => {
        if (!cancelled) setBookMeta(null);
      });

    return () => {
      cancelled = true;
    };
  }, [activeBook, apiBase]);

  useEffect(() => {
    if (!activeBook || readerMode !== "text" || bookText || textLoading) return;
    let cancelled = false;
    setTextLoading(true);
    setTextError(null);

    fetch(
      `${apiBase}/api/book-file?id=${encodeURIComponent(activeBook.id)}&mode=text`
    )
      .then(async (res) => {
        const body = (await res.json()) as {
          text?: string;
          truncated?: boolean;
          error?: string;
        };
        if (!res.ok) {
          throw new Error(
            body.error ||
              "Text view is not available for this item. Please use Pages view."
          );
        }
        return body;
      })
      .then((data) => {
        if (cancelled) return;
        setBookText(data.text || "");
        setBookTextTruncated(Boolean(data.truncated));
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const msg =
          err instanceof Error && err.message
            ? err.message
            : "Text view is not available.";
        setTextError(msg);
      })
      .finally(() => {
        if (!cancelled) setTextLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeBook, readerMode, bookText, textLoading, apiBase]);

  const handleLoadMore = () => {
    const cancelledRef = { current: false };
    fetchCatalogPage(offset, true, cancelledRef);
  };

  const handleSwitchSection = (section: TopSection) => {
    if (section === topSection) return;
    setActiveBook(null);
    setShowUploadForm(false);
    setQuery("");
    setTopSection(section);
    if (section !== "info" && section !== "saved") setUploadKind(sectionToKind(section));
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);
    setUploadSuccess(null);

    if (!uploadTitle.trim()) {
      setUploadError("Please enter a title · اكتب العنوان.");
      return;
    }
    if (!uploadFile) {
      setUploadError("Please select a PDF file · اختر ملف PDF.");
      return;
    }
    if (uploadFile.size > 45 * 1024 * 1024) {
      setUploadError("Maximum file size is 45 MB.");
      return;
    }

    setUploading(true);
    try {
      const arrayBuffer = await uploadFile.arrayBuffer();
      const res = await fetch(`${apiBase}/api/books/upload`, {
        method: "POST",
        headers: {
          "Content-Type": "application/pdf",
          "x-book-title": encodeURIComponent(uploadTitle.trim()),
          "x-book-author": encodeURIComponent(uploadAuthor.trim()),
          "x-book-year": encodeURIComponent(uploadYear.trim()),
          "x-book-lang": encodeURIComponent(uploadLang),
          "x-book-kind": encodeURIComponent(uploadKind),
          "x-book-filename": encodeURIComponent(uploadFile.name),
        },
        body: arrayBuffer,
      });

      const body = (await res.json()) as {
        ok?: boolean;
        book?: AtharyBookItem;
        error?: string;
      };
      if (!res.ok || !body.ok || !body.book) {
        throw new Error(body.error || "Upload failed. Please try again.");
      }

      const targetTab: TopSection =
        uploadKind === "magazine"
          ? "magazines"
          : uploadKind === "newspaper"
            ? "newspapers"
            : uploadKind === "comic"
              ? "comics"
              : "books";

      setUploadTitle("");
      setUploadAuthor("");
      setUploadYear("");
      setUploadFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setUploadSuccess("Added to Athary Library · تم الإضافة بنجاح");
      setShowUploadForm(false);
      setQuery("");
      setTopSection(targetTab);
      setRefreshTick((t) => t + 1);
    } catch (err: unknown) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : "Could not upload this file right now.";
      setUploadError(msg);
    } finally {
      setUploading(false);
    }
  };

  const savedIdSet = new Set(libraryState.savedBooks.map((b) => b.id));
  const filteredSavedBooks: AtharyBookItem[] = libraryState.savedBooks
    .filter((b) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        (b.author || "").toLowerCase().includes(q)
      );
    })
    .map((b) => ({
      id: b.id,
      title: b.title,
      author: b.author || "",
      year: b.year,
      language: b.language,
      kind: b.kind,
      coverUrl: b.coverUrl,
      pdfUrl: b.pdfUrl,
      downloadUrl: b.downloadUrl,
    }));

  const latestProgress = getLatestReadingProgress(libraryState);
  const displayedBooks = isSavedSection ? filteredSavedBooks : books;
  const shownCount = isPubSection
    ? books.length
    : isSavedSection
      ? filteredSavedBooks.length
      : items.length;
  const hasMore = !isSavedSection && shownCount < filteredTotal;
  const totalPublications =
    (counts.books ?? 0) +
    (counts.magazines ?? 0) +
    (counts.newspapers ?? 0) +
    (counts.comics ?? 0);

  const textThemeClasses =
    readerTheme === "light"
      ? "bg-[#f8fafc] text-[#0f172a]"
      : "bg-[#050505] text-[#f1f5f9]";

  const resolveUrl = (relUrl: string) =>
    !relUrl || /^https?:\/\//i.test(relUrl) ? relUrl : `${apiBase}${relUrl}`;

  const searchPlaceholder =
    topSection === "magazines"
      ? "Search archaeology & history magazines · ابحث في المجلات..."
      : topSection === "newspapers"
        ? "Search discovery newspapers & press · ابحث في الجرائد..."
        : topSection === "comics"
          ? "Search comics & illustrated stories · ابحث في القصص المصورة..."
          : topSection === "saved"
            ? "Search saved books · ابحث في المحفوظات..."
            : topSection === "info"
              ? "Search all Egyptian history: Prehistoric, Pharaonic, Coptic, Islamic, Modern..."
              : "Search books across all Egyptian history · ابحث عن كتاب...";

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 14 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          role="dialog"
          aria-modal="true"
          aria-label="Athary Library"
          className="athary-library fixed inset-0 z-50 w-full h-[100dvh] bg-[#050505] flex flex-col overflow-hidden"
        >
            {/* ===================== NATIVE ATHARY READER ===================== */}
            {activeBook ? (
              <>
                <div
                  dir="ltr"
                  className="px-3.5 sm:px-6 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 border-b border-white/12 flex flex-wrap items-center justify-between gap-2.5 bg-[#0a0a0a] shrink-0"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => setActiveBook(null)}
                      aria-label="Back to Library"
                      className="inline-flex items-center gap-1.5 h-10 px-3 rounded-xl bg-[#141414] hover:bg-[#202020] border border-white/15 text-white text-[13px] font-medium transition-colors cursor-pointer shrink-0"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span className="hidden sm:inline">Library</span>
                    </button>

                    <div className="min-w-0 flex-1">
                      <h2
                        dir={activeBook.language === "ar" ? "rtl" : "ltr"}
                        className={`text-[14.5px] sm:text-[16px] font-semibold text-white truncate ${
                          activeBook.language === "ar" ? "text-right" : "text-left"
                        }`}
                      >
                        {activeBook.title}
                      </h2>
                      {(activeBook.author || activeBook.year) && (
                        <p
                          dir="auto"
                          className="text-[11.5px] sm:text-[12px] text-neutral-400 truncate mt-0.5"
                        >
                          {[activeBook.author, activeBook.year]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-black border border-white/12">
                      <button
                        type="button"
                        onClick={() => setReaderMode("pages")}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12.5px] font-medium transition-colors cursor-pointer ${
                          readerMode === "pages"
                            ? "bg-blue-600 text-white"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Pages</span>
                      </button>
                      {bookMeta?.textAvailable && (
                        <button
                          type="button"
                          onClick={() => setReaderMode("text")}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12.5px] font-medium transition-colors cursor-pointer ${
                            readerMode === "text"
                              ? "bg-blue-600 text-white"
                              : "text-slate-400 hover:text-white"
                          }`}
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Text</span>
                        </button>
                      )}
                    </div>

                    {onToggleSaveBook && (
                      <button
                        type="button"
                        onClick={() =>
                          onToggleSaveBook({
                            id: activeBook.id,
                            title: activeBook.title,
                            author: activeBook.author,
                            year: activeBook.year,
                            language: activeBook.language,
                            kind: activeBook.kind,
                            coverUrl: activeBook.coverUrl,
                            pdfUrl: activeBook.pdfUrl,
                            downloadUrl: activeBook.downloadUrl,
                          })
                        }
                        aria-label={savedIdSet.has(activeBook.id) ? "Remove bookmark" : "Bookmark book"}
                        title={savedIdSet.has(activeBook.id) ? "Saved" : "Save to favorites"}
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                          savedIdSet.has(activeBook.id)
                            ? "bg-blue-600/25 border-blue-400/50 text-blue-300"
                            : "bg-[#141414] hover:bg-[#202020] border-white/15 text-neutral-300 hover:text-white"
                        }`}
                      >
                        <Bookmark
                          className={`w-4 h-4 ${
                            savedIdSet.has(activeBook.id) ? "fill-current" : ""
                          }`}
                        />
                      </button>
                    )}

                    {onOpenSplitView && (
                      <button
                        type="button"
                        onClick={() => {
                          onOpenSplitView({
                            id: activeBook.id,
                            title: activeBook.title,
                            author: activeBook.author,
                            year: activeBook.year,
                            language: activeBook.language,
                            pdfUrl: resolveUrl(activeBook.pdfUrl),
                            downloadUrl: resolveUrl(activeBook.downloadUrl),
                            initialPage: getSavedBookPage(libraryState, activeBook.id),
                          });
                          onClose();
                        }}
                        title="Read side-by-side with Athary AI chat"
                        className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/35 border border-blue-500/40 text-blue-200 text-[12.5px] font-medium transition-colors cursor-pointer"
                      >
                        <Columns2 className="w-3.5 h-3.5" />
                        <span>Split Chat</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        onSelectTopic(
                          `لخص لي أهم المعلومات والاكتشافات في "${activeBook.title}"${activeBook.author ? ` (${activeBook.author})` : ""}`
                        );
                        onClose();
                      }}
                      className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl bg-blue-600/15 hover:bg-blue-600/25 border border-blue-500/30 text-blue-300 text-[12.5px] font-medium transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Summarize</span>
                    </button>

                    <a
                      href={resolveUrl(activeBook.downloadUrl)}
                      download={`Athary-${activeBook.id}.pdf`}
                      className="athary-btn-download inline-flex items-center gap-1.5 h-10 px-3.5 sm:px-4 rounded-xl text-[12.5px] sm:text-[13px] font-semibold transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      <span className="hidden sm:inline">Download</span>
                    </a>

                    <button
                      type="button"
                      onClick={onClose}
                      aria-label="Close library"
                      className="w-9 h-9 rounded-full flex items-center justify-center text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {bookMeta?.textAvailable && (
                  <div
                    dir="ltr"
                    className="md:hidden px-3.5 py-2 border-b border-white/10 bg-[#0a0a0a] flex items-center gap-2 shrink-0"
                  >
                    <button
                      type="button"
                      onClick={() => setReaderMode("pages")}
                      className={`flex-1 h-9 rounded-lg text-[12.5px] font-medium inline-flex items-center justify-center gap-1.5 ${
                        readerMode === "pages"
                          ? "bg-white text-black"
                          : "bg-[#141414] text-neutral-300 border border-white/12"
                      }`}
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Pages</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setReaderMode("text")}
                      className={`flex-1 h-9 rounded-lg text-[12.5px] font-medium inline-flex items-center justify-center gap-1.5 ${
                        readerMode === "text"
                          ? "bg-white text-black"
                          : "bg-[#141414] text-neutral-300 border border-white/12"
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Text</span>
                    </button>
                  </div>
                )}

                <div className="flex-1 min-h-0 relative overflow-hidden">
                  {readerMode === "pages" ? (
                    <AtharyPdfReader
                      pdfUrl={resolveUrl(activeBook.pdfUrl)}
                      bookTitle={activeBook.title}
                      initialPage={getSavedBookPage(libraryState, activeBook.id)}
                      hasTextFallback={Boolean(bookMeta?.textAvailable)}
                      onSwitchToText={() => setReaderMode("text")}
                      onPageChange={(p, _txt, totalPages) => {
                        onUpdateReadingProgress?.({
                          bookId: activeBook.id,
                          title: activeBook.title,
                          author: activeBook.author,
                          year: activeBook.year,
                          language: activeBook.language,
                          kind: activeBook.kind,
                          coverUrl: activeBook.coverUrl,
                          pdfUrl: activeBook.pdfUrl,
                          downloadUrl: activeBook.downloadUrl,
                          pageNum: p,
                          numPages: totalPages,
                        });
                      }}
                    />
                  ) : (
                    <div className="flex flex-col h-full">
                      <div
                        dir="ltr"
                        className="px-4 sm:px-5 py-2.5 bg-[#0a0a0a] border-b border-white/12 flex items-center justify-between gap-3 shrink-0"
                      >
                        <div className="flex items-center gap-1 bg-black border border-white/12 p-1 rounded-lg">
                          {(["dark", "light"] as const).map((t) => (
                            <button
                              key={t}
                              type="button"
                              onClick={() => setReaderTheme(t)}
                              className={`px-3 py-1 rounded-md text-[12px] font-medium capitalize transition-colors cursor-pointer ${
                                readerTheme === t
                                  ? "bg-white text-black"
                                  : "text-neutral-400 hover:text-white"
                              }`}
                            >
                              {t}
                            </button>
                          ))}
                        </div>
                        <div className="flex items-center gap-1 bg-black border border-white/12 p-1 rounded-lg">
                          <button
                            type="button"
                            onClick={() => setTextSizeIdx((i) => Math.max(0, i - 1))}
                            disabled={textSizeIdx === 0}
                            aria-label="Smaller text"
                            className="w-7 h-7 rounded-md flex items-center justify-center text-slate-300 hover:bg-white/10 disabled:opacity-35 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-[11.5px] text-slate-400 px-1">A</span>
                          <button
                            type="button"
                            onClick={() =>
                              setTextSizeIdx((i) =>
                                Math.min(TEXT_SIZE_CLASSES.length - 1, i + 1)
                              )
                            }
                            disabled={textSizeIdx === TEXT_SIZE_CLASSES.length - 1}
                            aria-label="Larger text"
                            className="w-7 h-7 rounded-md flex items-center justify-center text-slate-300 hover:bg-white/10 disabled:opacity-35 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div
                        className={`flex-1 overflow-y-auto athary-scroll px-5 sm:px-10 py-8 ${textThemeClasses}`}
                      >
                        {textLoading ? (
                          <div className="flex flex-col items-center justify-center h-full gap-3 opacity-75">
                            <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                            <p className="text-sm">Loading text edition...</p>
                          </div>
                        ) : textError ? (
                          <div className="max-w-md mx-auto my-12 text-center space-y-4 p-6 rounded-2xl border border-current/15 bg-current/[0.04]">
                            <BookText className="w-8 h-8 mx-auto opacity-70" />
                            <p className="text-[14.5px] leading-relaxed">{textError}</p>
                            <button
                              type="button"
                              onClick={() => setReaderMode("pages")}
                              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors cursor-pointer"
                            >
                              Open Pages View
                            </button>
                          </div>
                        ) : (
                          <div className="max-w-3xl mx-auto space-y-6">
                            {bookMeta?.description && (
                              <p
                                dir="auto"
                                className="text-[13.5px] leading-relaxed opacity-70 pb-5 border-b border-current/15"
                              >
                                {bookMeta.description}
                              </p>
                            )}
                            <pre
                              dir={activeBook.language === "ar" ? "rtl" : "ltr"}
                              className={`whitespace-pre-wrap font-sans ${TEXT_SIZE_CLASSES[textSizeIdx]} break-words`}
                            >
                              {bookText}
                            </pre>
                            {bookTextTruncated && (
                              <div className="p-4 rounded-2xl border border-current/15 bg-current/[0.04] text-center space-y-3">
                                <p className="text-[13.5px] opacity-80">
                                  Showing preview chapter. Read every page in Pages view or download the full PDF.
                                </p>
                                <div className="flex items-center justify-center gap-2.5">
                                  <button
                                    type="button"
                                    onClick={() => setReaderMode("pages")}
                                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium cursor-pointer"
                                  >
                                    Pages View
                                  </button>
                                  <a
                                    href={resolveUrl(activeBook.downloadUrl)}
                                    download={`Athary-${activeBook.id}.pdf`}
                                    className="athary-btn-download px-4 py-2 rounded-xl text-xs font-semibold transition-colors"
                                  >
                                    Download Full PDF
                                  </a>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              /* ===================== MAIN LIBRARY PAGE ===================== */
              <>
                <div
                  dir="ltr"
                  className="px-4 sm:px-8 pt-[max(0.85rem,env(safe-area-inset-top))] pb-3.5 border-b border-white/12 bg-[#0a0a0a] flex items-center justify-between gap-3 shrink-0"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={onClose}
                      aria-label="Back to chat"
                      className="h-10 px-3 rounded-xl bg-[#141414] hover:bg-[#202020] border border-white/15 text-white text-[13px] font-medium inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span className="hidden sm:inline">Back</span>
                    </button>
                    <div className="min-w-0 space-y-0.5">
                      <h2 className="text-lg sm:text-xl font-semibold text-white tracking-tight truncate">
                        Athary Library
                      </h2>
                      <p className="text-[11.5px] sm:text-[12.5px] text-neutral-400 truncate tabular-nums">
                        {totalPublications > 0
                          ? `${totalPublications.toLocaleString("en-US")} Publications · ${(counts.total ?? total).toLocaleString("en-US")} Entries · Stone Age to Today`
                          : "Complete Egyptian History — Stone Age to Modern Egypt"}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close library"
                    className="w-9 h-9 rounded-full flex items-center justify-center text-neutral-400 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Top Tabs & Search */}
                <div
                  dir="ltr"
                  className="px-4 sm:px-8 py-3 sm:py-4 space-y-3 border-b border-white/12 bg-[#080808] shrink-0"
                >
                  <div className="max-w-7xl mx-auto space-y-3">
                    <div className="flex items-center gap-2 overflow-x-auto pb-0.5 athary-scroll">
                      {TOP_TABS.map((tab) => {
                        const cnt =
                          tab.id === "saved"
                            ? libraryState.savedBooks.length
                            : tab.countKey
                              ? counts[tab.countKey]
                              : undefined;
                        const active = topSection === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => handleSwitchSection(tab.id)}
                            className={`h-9 sm:h-10 px-3 sm:px-3.5 rounded-xl border flex items-center justify-center gap-1.5 sm:gap-2 text-[12.5px] sm:text-[13.5px] font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                              active
                                ? "bg-white border-white text-black"
                                : "bg-[#111111] border-white/12 text-neutral-300 hover:text-white hover:bg-[#1a1a1a]"
                            }`}
                          >
                            <TabIcon name={tab.icon} />
                            <span>{tab.label}</span>
                            {typeof cnt === "number" && cnt > 0 && (
                              <span
                                className={`text-[10.5px] sm:text-[11px] tabular-nums px-1.5 py-0.5 rounded-full ${
                                  active
                                    ? "bg-black/15 text-black"
                                    : "bg-white/10 text-neutral-400"
                                }`}
                              >
                                {cnt.toLocaleString("en-US")}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div className="relative flex items-center">
                      <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 pointer-events-none" />
                      <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        dir="auto"
                        placeholder={searchPlaceholder}
                        className="w-full h-11 bg-[#111111] text-white placeholder-neutral-500 rounded-xl pl-10 pr-10 text-[14px] outline-none border border-white/14 focus:border-white/45"
                      />
                      {query.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setQuery("")}
                          aria-label="مسح البحث"
                          title="مسح البحث"
                          className="w-7 h-7 rounded-full absolute right-2 flex items-center justify-center text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    {topSection === "info" && (
                      <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-0.5 athary-scroll">
                        {INFO_CATEGORIES.map((cat) => {
                          const cnt = cat.countKey ? counts[cat.countKey] : undefined;
                          const active = infoCategory === cat.id;
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => setInfoCategory(cat.id)}
                              className={`px-3 sm:px-3.5 py-1.5 rounded-lg text-[12px] sm:text-[12.5px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer inline-flex items-center gap-2 border ${
                                active
                                  ? "bg-white text-black border-white"
                                  : "bg-[#111111] text-neutral-300 border-white/12 hover:text-white hover:bg-[#1a1a1a]"
                              }`}
                            >
                              <span>{cat.label}</span>
                              {typeof cnt === "number" && cnt > 0 && (
                                <span
                                  className={`text-[10.5px] tabular-nums px-1.5 rounded-md ${
                                    active
                                      ? "bg-black/15 text-black"
                                      : "bg-white/10 text-neutral-400"
                                  }`}
                                >
                                  {cnt.toLocaleString("en-US")}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Main Content */}
                <div className="flex-1 overflow-y-auto athary-scroll px-4 sm:px-8 py-5 sm:py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
                  <div className="max-w-7xl mx-auto space-y-5">
                  {uploadSuccess && isPubSection && (
                    <div
                      dir="ltr"
                      className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-blue-600/15 border border-blue-500/35 text-blue-200 text-[13.5px]"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Check className="w-4 h-4 text-blue-400 shrink-0" />
                        {uploadSuccess}
                      </span>
                      <button
                        type="button"
                        onClick={() => setUploadSuccess(null)}
                        className="text-slate-400 hover:text-white cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {latestProgress && !query.trim() && (isPubSection || isSavedSection) && (
                    <button
                      type="button"
                      onClick={() =>
                        setActiveBook({
                          id: latestProgress.bookId,
                          title: latestProgress.title,
                          author: latestProgress.author || "",
                          year: latestProgress.year,
                          language: latestProgress.language,
                          kind: latestProgress.kind,
                          coverUrl: latestProgress.coverUrl,
                          pdfUrl: latestProgress.pdfUrl,
                          downloadUrl: latestProgress.downloadUrl,
                        })
                      }
                      className="w-full p-2.5 sm:p-3 rounded-xl bg-[#0e1422] hover:bg-[#141d31] border border-blue-500/35 flex items-center gap-3 text-start transition-colors cursor-pointer"
                    >
                      <div className="w-9 h-9 rounded-lg bg-blue-600/20 border border-blue-400/35 flex items-center justify-center shrink-0">
                        <BookOpen className="w-4 h-4 text-blue-300" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10.5px] font-semibold uppercase tracking-wider text-blue-300">
                          Continue Reading
                        </p>
                        <p
                          dir={latestProgress.language === "ar" ? "rtl" : "ltr"}
                          className={`text-[12.5px] font-medium text-white truncate mt-0.5 ${
                            latestProgress.language === "ar" ? "text-right" : "text-left"
                          }`}
                        >
                          {formatShortTitle(latestProgress.title, latestProgress.author)}
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-[11px] font-semibold tabular-nums shrink-0">
                        p. {latestProgress.pageNum}
                        {latestProgress.numPages ? ` / ${latestProgress.numPages}` : ""}
                      </span>
                    </button>
                  )}

                  {loading && !isSavedSection ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-400">
                      <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                      <p className="text-[14px]">Loading...</p>
                    </div>
                  ) : isPubSection || isSavedSection ? (
                    displayedBooks.length === 0 ? (
                      <p className="text-[14px] text-neutral-400 text-center py-16">
                        {isSavedSection
                          ? "No saved books yet. Tap the bookmark icon on any book."
                          : "No matching items found."}
                      </p>
                    ) : (
                      <>
                        <div className="text-[11.5px] text-neutral-400 tabular-nums">
                          {isSavedSection
                            ? `${displayedBooks.length.toLocaleString("en-US")} saved`
                            : `${displayedBooks.length.toLocaleString("en-US")} / ${filteredTotal.toLocaleString("en-US")}`}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
                          {displayedBooks.map((book) => {
                            const shortTitle = formatShortTitle(
                              book.title,
                              book.author
                            );
                            const isSaved = savedIdSet.has(book.id);
                            const isUnavailable =
                              book.available === false ||
                              (!book.pdfUrl &&
                                (book.id.startsWith("ref-") ||
                                  book.id.startsWith("dyn-")));
                            return (
                              <article
                                key={book.id}
                                className={`athary-card-perf p-2.5 sm:p-3 rounded-xl bg-[#0c0c0c] border flex items-center gap-2.5 sm:gap-3 transition-all group ${
                                  isUnavailable
                                    ? "border-white/[0.08] hover:bg-[#131313] hover:border-white/25"
                                    : "hover:bg-[#131313] border-white/10 hover:border-white/30"
                                }`}
                              >
                                <BookCoverThumb
                                  coverUrl={resolveUrl(book.coverUrl)}
                                  title={shortTitle}
                                  kind={book.kind}
                                  onClick={() =>
                                    isUnavailable
                                      ? setPreviewBook(book)
                                      : setActiveBook(book)
                                  }
                                />

                                <div className="min-w-0 flex-1 flex flex-col justify-between gap-2 self-stretch">
                                  <h3
                                    dir={book.language === "ar" ? "rtl" : "ltr"}
                                    title={book.title}
                                    onClick={() =>
                                      isUnavailable
                                        ? setPreviewBook(book)
                                        : setActiveBook(book)
                                    }
                                    className={`text-[11.5px] sm:text-[12px] font-medium text-white leading-[1.35] transition-colors line-clamp-2 cursor-pointer group-hover:text-blue-300 ${
                                      book.language === "ar"
                                        ? "text-right"
                                        : "text-left"
                                    }`}
                                  >
                                    {shortTitle}
                                  </h3>

                                  {isUnavailable ? (
                                    <div className="flex items-center justify-between gap-2">
                                      <button
                                        type="button"
                                        onClick={() => setPreviewBook(book)}
                                        dir="rtl"
                                        className="text-[11.5px] font-semibold text-neutral-400 hover:text-blue-300 transition-colors cursor-pointer"
                                      >
                                        {book.availabilityNote || "غير متوفر"}
                                      </button>
                                      {onToggleSaveBook && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            onToggleSaveBook({
                                              id: book.id,
                                              title: book.title,
                                              author: book.author,
                                              year: book.year,
                                              language: book.language,
                                              kind: book.kind,
                                              coverUrl: book.coverUrl,
                                              pdfUrl: book.pdfUrl,
                                              downloadUrl: book.downloadUrl,
                                            })
                                          }
                                          aria-label={isSaved ? "Remove from saved" : "Save book"}
                                          title={isSaved ? "Saved" : "Bookmark"}
                                          className={`w-7.5 sm:w-8 h-7.5 sm:h-8 rounded-lg border inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                                            isSaved
                                              ? "bg-blue-600/25 border-blue-400/50 text-blue-300"
                                              : "bg-[#141414] border-white/15 text-neutral-400 hover:text-white hover:border-white/35"
                                          }`}
                                        >
                                          <Bookmark
                                            className={`w-3.5 h-3.5 ${isSaved ? "fill-current" : ""}`}
                                          />
                                        </button>
                                      )}
                                    </div>
                                  ) : (
                                    <div dir="ltr" className="flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => setActiveBook(book)}
                                        className="flex-1 h-7.5 sm:h-8 px-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[11.5px] font-semibold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer"
                                      >
                                        <BookOpen className="w-3 h-3" />
                                        <span>Read</span>
                                      </button>

                                      <a
                                        href={resolveUrl(book.downloadUrl)}
                                        download={`Athary-${book.id}.pdf`}
                                        aria-label="Download PDF"
                                        className="athary-btn-download h-7.5 sm:h-8 px-2.5 rounded-lg text-[11.5px] font-semibold inline-flex items-center justify-center gap-1 transition-colors shrink-0"
                                      >
                                        <Download className="w-3 h-3" />
                                        <span>Save</span>
                                      </a>

                                      {onToggleSaveBook && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            onToggleSaveBook({
                                              id: book.id,
                                              title: book.title,
                                              author: book.author,
                                              year: book.year,
                                              language: book.language,
                                              kind: book.kind,
                                              coverUrl: book.coverUrl,
                                              pdfUrl: book.pdfUrl,
                                              downloadUrl: book.downloadUrl,
                                            })
                                          }
                                          aria-label={isSaved ? "Remove from saved" : "Save book"}
                                          title={isSaved ? "Saved" : "Bookmark"}
                                          className={`w-7.5 sm:w-8 h-7.5 sm:h-8 rounded-lg border inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                                            isSaved
                                              ? "bg-blue-600/25 border-blue-400/50 text-blue-300"
                                              : "bg-[#141414] border-white/15 text-neutral-400 hover:text-white hover:border-white/35"
                                          }`}
                                        >
                                          <Bookmark
                                            className={`w-3.5 h-3.5 ${isSaved ? "fill-current" : ""}`}
                                          />
                                        </button>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </article>
                            );
                          })}
                        </div>
                      </>
                    )
                  ) : items.length === 0 ? (
                    <p className="text-[13.5px] text-neutral-400 text-center py-16">
                      No matching entries found.
                    </p>
                  ) : (
                    <>
                      <p
                        dir="ltr"
                        className="text-[11.5px] text-neutral-400 tabular-nums"
                      >
                        {items.length.toLocaleString("en-US")} /{" "}
                        {filteredTotal.toLocaleString("en-US")}
                      </p>
                      <div
                        dir="rtl"
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5"
                      >
                        {items.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              onSelectTopic(
                                `احكيلي عن ${item.ar} (${item.en}) بالصور والمصادر والكتب`
                              );
                              onClose();
                            }}
                            className="athary-card-perf text-right p-3 rounded-xl bg-[#0c0c0c] hover:bg-[#141414] border border-white/10 hover:border-white/30 flex items-center justify-between gap-2.5 transition-all cursor-pointer group"
                          >
                            <div className="min-w-0 space-y-1">
                              <p
                                dir="auto"
                                className="text-[14.5px] font-semibold text-white leading-[1.45] truncate group-hover:text-blue-300 transition-colors"
                              >
                                {item.ar}
                              </p>
                              <p
                                dir="ltr"
                                className="text-[12px] text-neutral-400 truncate text-right"
                              >
                                {item.en}
                                {item.era ? ` · ${item.era}` : ""}
                              </p>
                            </div>
                            {item.category === "museum" ? (
                              <Landmark className="w-4 h-4 text-slate-500 group-hover:text-blue-400 shrink-0 transition-colors" />
                            ) : (
                              <MapPin className="w-4 h-4 text-slate-500 group-hover:text-blue-400 shrink-0 transition-colors" />
                            )}
                          </button>
                        ))}
                      </div>
                    </>
                  )}

                  {!loading && hasMore && (
                    <div className="flex justify-center pt-1">
                      <button
                        type="button"
                        disabled={loadingMore}
                        onClick={handleLoadMore}
                        className="px-7 py-2.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/35 border border-blue-500/35 text-blue-200 text-[13.5px] font-medium transition-colors cursor-pointer disabled:opacity-50 tabular-nums"
                      >
                        {loadingMore
                          ? "Loading..."
                          : `Load More (${(filteredTotal - shownCount).toLocaleString("en-US")} left)`}
                      </button>
                    </div>
                  )}

                  {isPubSection && (
                    <div dir="ltr" className="pt-4 border-t border-white/[0.08]">
                      {!showUploadForm ? (
                        <div className="p-5 rounded-2xl bg-[#0d0d0d] border border-white/14 flex flex-col sm:flex-row items-center justify-between gap-4">
                          <div className="space-y-1 text-center sm:text-left">
                            <h3 className="text-[15.5px] font-semibold text-white">
                              Publish your book in Athary Library
                            </h3>
                            <p className="text-[13px] text-neutral-400">
                              أضف كتابك أو مجلتك أو قصتك المصورة بصيغة PDF داخل المكتبة
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              setUploadError(null);
                              setUploadSuccess(null);
                              setUploadKind(sectionToKind(topSection));
                              setShowUploadForm(true);
                            }}
                            className="h-11 px-5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-[13.5px] font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer shrink-0"
                          >
                            <Upload className="w-4 h-4" />
                            <span>Add Your Book</span>
                          </button>
                        </div>
                      ) : (
                        <form
                          onSubmit={handleUploadSubmit}
                          className="p-5 sm:p-6 rounded-2xl bg-[#0d0d0d] border border-white/20 space-y-4"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <h3 className="text-[16px] font-semibold text-white">
                                Upload PDF to Library
                              </h3>
                              <p className="text-[12.5px] text-slate-400 mt-0.5">
                                أضف البيانات وارفع ملف PDF (حتى 45 MB)
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setShowUploadForm(false)}
                              aria-label="Cancel upload"
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div className="space-y-1.5 sm:col-span-2">
                              <label className="text-[12.5px] font-medium text-slate-300 block">
                                Title · العنوان *
                              </label>
                              <input
                                type="text"
                                dir="auto"
                                required
                                value={uploadTitle}
                                onChange={(e) => setUploadTitle(e.target.value)}
                                placeholder="e.g. تاريخ مصر القديمة"
                                className="w-full h-11 px-3.5 rounded-xl bg-black border border-white/15 text-white placeholder-neutral-500 text-[14px] outline-none focus:border-white/50"
                              />
                            </div>

                            <div className="space-y-1.5">
                              <label className="text-[12.5px] font-medium text-neutral-300 block">
                                Author · المؤلف
                              </label>
                              <input
                                type="text"
                                dir="auto"
                                value={uploadAuthor}
                                onChange={(e) => setUploadAuthor(e.target.value)}
                                placeholder="Optional"
                                className="w-full h-11 px-3.5 rounded-xl bg-black border border-white/15 text-white placeholder-neutral-500 text-[14px] outline-none focus:border-white/50"
                              />
                            </div>

                            <div className="grid grid-cols-3 gap-2.5">
                              <div className="space-y-1.5">
                                <label className="text-[12px] font-medium text-neutral-300 block">
                                  Section
                                </label>
                                <select
                                  value={uploadKind}
                                  onChange={(e) =>
                                    setUploadKind(e.target.value as PublicationKind)
                                  }
                                  className="w-full h-11 px-2 rounded-xl bg-black border border-white/15 text-white text-[13px] outline-none focus:border-white/50"
                                >
                                  <option value="book">Book</option>
                                  <option value="magazine">Magazine</option>
                                  <option value="newspaper">Newspaper</option>
                                  <option value="comic">Comic</option>
                                </select>
                              </div>

                              <div className="space-y-1.5">
                                <label className="text-[12px] font-medium text-neutral-300 block">
                                  Language
                                </label>
                                <select
                                  value={uploadLang}
                                  onChange={(e) =>
                                    setUploadLang(e.target.value as "ar" | "en" | "fr")
                                  }
                                  className="w-full h-11 px-2 rounded-xl bg-black border border-white/15 text-white text-[13px] outline-none focus:border-white/50"
                                >
                                  <option value="ar">العربية</option>
                                  <option value="en">English</option>
                                  <option value="fr">Français</option>
                                </select>
                              </div>

                              <div className="space-y-1.5">
                                <label className="text-[12px] font-medium text-neutral-300 block">
                                  Year
                                </label>
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  value={uploadYear}
                                  onChange={(e) => setUploadYear(e.target.value)}
                                  placeholder="2026"
                                  className="w-full h-11 px-2.5 rounded-xl bg-black border border-white/15 text-white placeholder-neutral-500 text-[13px] outline-none focus:border-white/50"
                                />
                              </div>
                            </div>

                            <div className="space-y-1.5 sm:col-span-2">
                              <label className="text-[12.5px] font-medium text-neutral-300 block">
                                PDF File *
                              </label>
                              <input
                                ref={fileInputRef}
                                type="file"
                                accept=".pdf,application/pdf"
                                onChange={(e) =>
                                  setUploadFile(e.target.files?.[0] ?? null)
                                }
                                className="w-full text-[13px] text-neutral-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border file:border-white/30 file:bg-black file:text-white hover:file:bg-neutral-900 file:font-medium file:cursor-pointer bg-black border border-white/15 rounded-xl p-1.5"
                              />
                            </div>
                          </div>

                          {uploadError && (
                            <p className="text-[13px] text-red-300 bg-red-500/10 border border-red-500/30 rounded-xl px-3.5 py-2">
                              {uploadError}
                            </p>
                          )}

                          <div className="flex items-center justify-end gap-2.5 pt-1">
                            <button
                              type="button"
                              onClick={() => setShowUploadForm(false)}
                              className="h-10 px-4 rounded-xl bg-[#161616] hover:bg-[#222222] text-neutral-200 text-[13.5px] font-medium transition-colors cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={uploading}
                              className="h-10 px-5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-[13.5px] font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                            >
                              {uploading ? (
                                <>
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                  <span>Uploading...</span>
                                </>
                              ) : (
                                <>
                                  <Upload className="w-4 h-4" />
                                  <span>Publish</span>
                                </>
                              )}
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  )}
                  </div>
                </div>
              </>
            )}
        </motion.div>
      )}
      <UnavailableBookModal
        key="unavailable-book-modal"
        book={previewBook}
        resolvedCoverUrl={previewBook ? resolveUrl(previewBook.coverUrl) : ""}
        isSaved={previewBook ? savedIdSet.has(previewBook.id) : false}
        onClose={() => setPreviewBook(null)}
        onAskAboutBook={(b) => {
          const authorPart = b.author ? ` للمؤلف ${b.author}` : "";
          const yearPart = b.year ? ` (${b.year})` : "";
          const prompt =
            b.language === "ar"
              ? `لخّص لي كتاب "${b.title}"${authorPart}${yearPart} واذكر أهم أفكاره ومحاوره الرئيسية وقيمته في علم المصريات أو تاريخ مصر.`
              : `Give me a clear summary of the book "${b.title}"${b.author ? ` by ${b.author}` : ""}${yearPart}, its key ideas, main themes, and importance in Egyptology or Egyptian history.`;
          setPreviewBook(null);
          onClose();
          onSelectTopic(prompt);
        }}
        onToggleSave={
          onToggleSaveBook
            ? (b) =>
                onToggleSaveBook({
                  id: b.id,
                  title: b.title,
                  author: b.author,
                  year: b.year,
                  language: b.language,
                  kind: b.kind,
                  coverUrl: b.coverUrl,
                  pdfUrl: b.pdfUrl,
                  downloadUrl: b.downloadUrl,
                })
            : undefined
        }
      />
    </AnimatePresence>
  );
};
