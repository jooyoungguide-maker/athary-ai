import React, { useEffect, useState } from "react";
import { BookOpen, Image as ImageIcon, Search, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  getApiBase,
  isStandaloneFileMode,
  queryOfflineCatalog,
} from "../utils/standaloneOffline";

interface CatalogItem {
  id: string;
  ar: string;
  en: string;
  wikiTitle: string;
  category: string;
  era?: string;
}

interface AtlasModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTopic: (promptText: string) => void;
}

const CATEGORIES: Array<{ id: string; label: string }> = [
  { id: "all", label: "الكل" },
  { id: "king", label: "ملوك وملكات" },
  { id: "site", label: "أماكن أثرية" },
  { id: "temple", label: "معابد" },
  { id: "tomb", label: "أهرامات ومقابر" },
  { id: "artifact", label: "آثار وبرديات" },
  { id: "deity", label: "آلهة" },
  { id: "museum", label: "متاحف وعلماء" },
];

export const AtlasModal: React.FC<AtlasModalProps> = ({
  isOpen,
  onClose,
  onSelectTopic,
}) => {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [total, setTotal] = useState(0);
  const [filteredTotal, setFilteredTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    const apiBase = getApiBase();
    if (isStandaloneFileMode() && !apiBase) {
      const offline = queryOfflineCatalog({
        q: query,
        category,
        limit: 60,
      });
      setTotal(offline.total);
      setFilteredTotal(offline.filteredTotal);
      setItems(offline.items);
      setLoading(false);
      return;
    }

    setLoading(true);
    const params = new URLSearchParams({
      q: query,
      category,
      limit: "60",
    });

    fetch(`${apiBase}/api/catalog?${params.toString()}`)
      .then(async (res) => {
        const rawText = await res.text();
        if (!res.ok) {
          console.error("[Athary AI /api/catalog error]", {
            status: res.status,
            statusText: res.statusText,
            bodyPreview: rawText.slice(0, 400),
          });
          throw new Error(`Catalog API failed (HTTP ${res.status})`);
        }
        try {
          return JSON.parse(rawText) as {
            total?: number;
            filteredTotal?: number;
            items?: CatalogItem[];
          };
        } catch (parseErr) {
          console.error("[Athary AI /api/catalog invalid JSON]", {
            status: res.status,
            bodyPreview: rawText.slice(0, 400),
            parseError: parseErr,
          });
          throw parseErr;
        }
      })
      .then(
        (data: {
          total?: number;
          filteredTotal?: number;
          items?: CatalogItem[];
        }) => {
          if (cancelled) return;
          setTotal(data.total ?? 0);
          setFilteredTotal(data.filteredTotal ?? 0);
          setItems(Array.isArray(data.items) ? data.items : []);
        }
      )
      .catch(() => {
        if (cancelled) return;
        const offline = queryOfflineCatalog({
          q: query,
          category,
          limit: 60,
        });
        setTotal(offline.total);
        setFilteredTotal(offline.filteredTotal);
        setItems(offline.items);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, query, category]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            aria-hidden="true"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Library"
            className="athary-library relative z-10 w-full max-w-3xl max-h-[85vh] bg-[#1c1c1e] rounded-[28px] border border-white/[0.08] shadow-[0_24px_80px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 sm:px-6 py-4 border-b border-white/[0.07] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-[#1400cc]/40 border border-white/[0.08] flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5 text-[#f4d35e]" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg sm:text-xl font-bold text-[#f4d35e] truncate">
                    Library
                  </h2>
                  <p className="text-xs sm:text-[13px] text-white/65 truncate mt-0.5">
                    أرشيف {total || 400}+ معلم وملك أثري بالصور والمصادر
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close atlas"
                className="w-10 h-10 rounded-full flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Search & Category Tabs */}
            <div className="px-5 sm:px-6 py-3.5 space-y-3 border-b border-white/[0.06]">
              <div className="relative flex items-center" dir="rtl">
                <Search className="w-4 h-4 text-white/45 absolute right-4 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="ابحث عن ملك، معبد، هرم، بردية، أو عالم آثار..."
                  className="w-full h-11 bg-[#252528] text-white placeholder-white/40 rounded-full pr-11 pl-4 text-sm outline-none ring-1 ring-white/[0.06] focus:ring-2 focus:ring-[#3b28e0]"
                />
              </div>

              <div
                className="flex items-center gap-1.5 overflow-x-auto pb-1 athary-scroll"
                dir="rtl"
              >
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      category === cat.id
                        ? "bg-[#1400cc] text-white"
                        : "bg-[#252528] text-white/70 hover:text-white hover:bg-[#2f2f35]"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Results Grid */}
            <div
              className="flex-1 overflow-y-auto athary-scroll p-5 sm:p-6"
              dir="rtl"
            >
              {loading ? (
                <p className="text-sm text-white/55 text-center py-8">
                  جاري تحميل الأطلس...
                </p>
              ) : items.length === 0 ? (
                <p className="text-sm text-white/55 text-center py-8">
                  مفيش نتائج مطابقة للبحث ده. جرّب كلمة تانية!
                </p>
              ) : (
                <>
                  <p className="text-xs text-white/45 mb-3 tabular-nums">
                    معروض {items.length} من أصل {filteredTotal} موضوع
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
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
                        className="text-right p-4 rounded-2xl bg-[#242427] hover:bg-[#2d2d34] border border-white/[0.06] hover:border-[#f4d35e]/30 flex items-center justify-between gap-3 transition-colors cursor-pointer group"
                      >
                        <div className="min-w-0">
                          <p className="text-[15px] font-semibold text-white leading-snug truncate group-hover:text-[#f4d35e] transition-colors">
                            {item.ar}
                          </p>
                          <p className="text-xs text-white/55 truncate mt-1">
                            {item.en}
                            {item.era ? ` · ${item.era}` : ""}
                          </p>
                        </div>
                        <ImageIcon className="w-4 h-4 text-white/40 group-hover:text-[#f4d35e] shrink-0 transition-colors" />
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
