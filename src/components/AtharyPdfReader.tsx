import React, { useCallback, useEffect, useRef, useState } from "react";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Maximize2,
  Moon,
  RotateCw,
  Sun,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

// Self-hosted legacy worker with full browser/WebView compatibility & zero external CDNs
pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

interface AtharyPdfReaderProps {
  pdfUrl: string;
  bookTitle: string;
  initialPage?: number;
  onSwitchToText?: () => void;
  hasTextFallback?: boolean;
  onPageChange?: (pageNum: number, pageText: string, numPages?: number) => void;
}

export const AtharyPdfReader: React.FC<AtharyPdfReaderProps> = ({
  pdfUrl,
  bookTitle,
  initialPage = 1,
  onSwitchToText,
  hasTextFallback = false,
  onPageChange,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const renderTaskRef = useRef<pdfjsLib.RenderTask | null>(null);
  const initialPageRef = useRef(initialPage);
  initialPageRef.current = initialPage;

  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [pageNum, setPageNum] = useState(Math.max(1, Math.floor(initialPage || 1)));
  const [pageInput, setPageInput] = useState(String(Math.max(1, Math.floor(initialPage || 1))));
  const [numPages, setNumPages] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [fitWidth, setFitWidth] = useState(true);
  const [darkPaper, setDarkPaper] = useState(false);
  const [loadingDoc, setLoadingDoc] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const [renderingPage, setRenderingPage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [useNativeFrame, setUseNativeFrame] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);

  // Load PDF document via fast byte-range chunks (disableStream: true avoids aborted dual-streams)
  useEffect(() => {
    if (useNativeFrame) return;
    let cancelled = false;
    let loadingTask: pdfjsLib.PDFDocumentLoadingTask | null = null;

    setLoadingDoc(true);
    setLoadProgress(0);
    setError(null);
    setPdfDoc(null);
    setNumPages(0);
    const startCandidate = Math.max(1, Math.floor(initialPageRef.current || 1));
    setPageNum(startCandidate);
    setPageInput(String(startCandidate));

    try {
      loadingTask = pdfjsLib.getDocument({
        url: pdfUrl,
        rangeChunkSize: 262144,
        disableAutoFetch: true,
        disableStream: true,
      });

      loadingTask.onProgress = (progress: { loaded: number; total?: number }) => {
        if (cancelled) return;
        if (progress.total && progress.total > 0) {
          const pct = Math.min(99, Math.round((progress.loaded / progress.total) * 100));
          setLoadProgress(pct);
        }
      };

      loadingTask.promise
        .then((doc) => {
          if (cancelled) {
            loadingTask?.destroy().catch(() => {});
            return;
          }
          const clampedStart = Math.min(
            doc.numPages,
            Math.max(1, Math.floor(initialPageRef.current || 1))
          );
          setPdfDoc(doc);
          setNumPages(doc.numPages);
          setPageNum(clampedStart);
          setPageInput(String(clampedStart));
          setLoadProgress(100);
          setLoadingDoc(false);
        })
        .catch((err: unknown) => {
          if (cancelled) return;
          console.error("[AtharyPdfReader] Failed to open PDF:", err);
          // Automatically fall back to same-origin native PDF viewer so the user still sees their book
          setUseNativeFrame(true);
          setLoadingDoc(false);
        });
    } catch (err: unknown) {
      console.error("[AtharyPdfReader] Init error:", err);
      if (!cancelled) {
        setUseNativeFrame(true);
        setLoadingDoc(false);
      }
    }

    return () => {
      cancelled = true;
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          // ignore
        }
      }
      if (loadingTask) {
        loadingTask.destroy().catch(() => {});
      }
    };
  }, [pdfUrl, reloadNonce, useNativeFrame]);

  // Reset native fallback when switching books
  useEffect(() => {
    setUseNativeFrame(false);
  }, [pdfUrl]);

  const renderPage = useCallback(
    async (doc: pdfjsLib.PDFDocumentProxy, targetPage: number) => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;

      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          // ignore
        }
        renderTaskRef.current = null;
      }

      setRenderingPage(true);
      try {
        const page = await doc.getPage(targetPage);
        const baseViewport = page.getViewport({ scale: 1 });
        const availWidth = Math.max(280, container.clientWidth - 40);
        const effectiveScale = fitWidth
          ? Math.min(2.6, Math.max(0.5, (availWidth / baseViewport.width) * zoom))
          : zoom;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const viewport = page.getViewport({ scale: effectiveScale * dpr });

        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        canvas.style.width = `${Math.floor(viewport.width / dpr)}px`;
        canvas.style.height = `${Math.floor(viewport.height / dpr)}px`;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const task = page.render({
          canvas,
          canvasContext: ctx,
          viewport,
        });
        renderTaskRef.current = task;
        await task.promise;
        renderTaskRef.current = null;

        if (onPageChange) {
          try {
            const textContent = await page.getTextContent();
            const joined = textContent.items
              .map((it) => ("str" in it && typeof it.str === "string" ? it.str : ""))
              .join(" ")
              .replace(/\s+/g, " ")
              .trim()
              .slice(0, 3200);
            onPageChange(targetPage, joined, doc.numPages);
          } catch {
            onPageChange(targetPage, "", doc.numPages);
          }
        }
      } catch (err: unknown) {
        const name =
          err && typeof err === "object" && "name" in err
            ? String((err as { name?: string }).name)
            : "";
        if (name !== "RenderingCancelledException") {
          console.error("[AtharyPdfReader] Page render error:", err);
          setError("Could not display this page.");
        }
      } finally {
        setRenderingPage(false);
      }
    },
    [fitWidth, zoom, onPageChange]
  );

  useEffect(() => {
    if (!pdfDoc || useNativeFrame) return;
    setPageInput(String(pageNum));
    void renderPage(pdfDoc, pageNum);
  }, [pdfDoc, pageNum, useNativeFrame, renderPage]);

  useEffect(() => {
    if (!pdfDoc || !fitWidth || useNativeFrame) return;
    const handleResize = () => {
      void renderPage(pdfDoc, pageNum);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [pdfDoc, pageNum, fitWidth, useNativeFrame, renderPage]);

  useEffect(() => {
    if (!numPages || useNativeFrame) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) {
        return;
      }
      if (e.key === "ArrowRight") {
        setPageNum((p) => Math.min(numPages, p + 1));
      } else if (e.key === "ArrowLeft") {
        setPageNum((p) => Math.max(1, p - 1));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [numPages, useNativeFrame]);

  const handlePageJump = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(pageInput);
    if (!Number.isFinite(parsed) || numPages < 1) {
      setPageInput(String(pageNum));
      return;
    }
    const clamped = Math.min(numPages, Math.max(1, Math.floor(parsed)));
    setPageNum(clamped);
    setPageInput(String(clamped));
  };

  // Same-origin browser PDF fallback (zero external sites or logos)
  if (useNativeFrame) {
    return (
      <div className="flex flex-col h-full bg-[#0b1019]">
        <div
          dir="ltr"
          className="px-4 py-2 bg-[#101724] border-b border-white/[0.07] flex items-center justify-between gap-2 shrink-0 text-[12px] text-slate-400"
        >
          <span>Reader View</span>
          <div className="flex items-center gap-2">
            {hasTextFallback && onSwitchToText && (
              <button
                type="button"
                onClick={onSwitchToText}
                className="px-2.5 py-1 rounded-lg bg-[#1a2436] hover:bg-blue-600/30 text-slate-200 cursor-pointer"
              >
                Text View
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setUseNativeFrame(false);
                setReloadNonce((n) => n + 1);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1a2436] hover:bg-blue-600/30 text-slate-200 cursor-pointer"
            >
              <RotateCw className="w-3 h-3" />
              <span>Retry Pages</span>
            </button>
          </div>
        </div>
        <iframe
          src={`${pdfUrl}#toolbar=1&navpanes=0`}
          title={bookTitle}
          className="flex-1 w-full h-full border-0 bg-[#0b1019]"
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#0b1019] select-none">
      {/* Reader Controls Strip */}
      <div
        dir="ltr"
        className="px-4 sm:px-6 py-2.5 bg-[#101724] border-b border-white/[0.07] flex flex-wrap items-center justify-between gap-3 shrink-0"
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!pdfDoc || pageNum <= 1}
            onClick={() => setPageNum((p) => Math.max(1, p - 1))}
            aria-label="Previous page"
            className="w-8 h-8 rounded-lg bg-[#1a2436] hover:bg-blue-600/30 disabled:opacity-35 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <form onSubmit={handlePageJump} className="flex items-center gap-1.5 text-[13px] text-slate-300 tabular-nums">
            <input
              type="text"
              inputMode="numeric"
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value)}
              aria-label="Page number"
              className="w-12 h-8 text-center rounded-lg bg-[#0b1019] border border-white/10 text-white text-[13px] outline-none focus:border-blue-500"
            />
            <span className="text-slate-400">/ {numPages || "—"}</span>
          </form>

          <button
            type="button"
            disabled={!pdfDoc || pageNum >= numPages}
            onClick={() => setPageNum((p) => Math.min(numPages, p + 1))}
            aria-label="Next page"
            className="w-8 h-8 rounded-lg bg-[#1a2436] hover:bg-blue-600/30 disabled:opacity-35 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!pdfDoc || zoom <= 0.6}
            onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))))}
            aria-label="Zoom out"
            className="w-8 h-8 rounded-lg bg-[#1a2436] hover:bg-blue-600/30 disabled:opacity-35 text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <span className="text-[12.5px] font-medium text-slate-300 w-12 text-center tabular-nums">
            {Math.round(zoom * 100)}%
          </span>

          <button
            type="button"
            disabled={!pdfDoc || zoom >= 2.2}
            onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))))}
            aria-label="Zoom in"
            className="w-8 h-8 rounded-lg bg-[#1a2436] hover:bg-blue-600/30 disabled:opacity-35 text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setFitWidth(true);
              setZoom(1);
            }}
            title="Fit width"
            className={`h-8 px-2.5 rounded-lg text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ml-1 ${
              fitWidth && zoom === 1
                ? "bg-blue-600 text-white"
                : "bg-[#1a2436] text-slate-300 hover:bg-blue-600/30"
            }`}
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Fit</span>
          </button>

          <button
            type="button"
            onClick={() => setDarkPaper((d) => !d)}
            title={darkPaper ? "Light page" : "Night reading"}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
              darkPaper
                ? "bg-blue-600 text-white"
                : "bg-[#1a2436] text-slate-300 hover:bg-blue-600/30"
            }`}
          >
            {darkPaper ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Canvas Viewport */}
      <div
        ref={containerRef}
        className="flex-1 overflow-auto athary-scroll flex flex-col items-center p-4 sm:p-6 relative"
      >
        {loadingDoc ? (
          <div className="my-auto flex flex-col items-center justify-center gap-3 text-center max-w-sm">
            <div className="w-12 h-12 rounded-2xl bg-blue-600/15 border border-blue-500/25 flex items-center justify-center">
              <Loader2 className="w-6 h-6 text-blue-400 animate-spin" />
            </div>
            <p className="text-[14.5px] font-medium text-white">
              Opening pages...
            </p>
            {loadProgress > 0 && loadProgress < 100 && (
              <div className="w-52 h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-blue-500 transition-[width] duration-200"
                  style={{ width: `${loadProgress}%` }}
                />
              </div>
            )}
          </div>
        ) : error ? (
          <div className="my-auto flex flex-col items-center justify-center gap-4 text-center max-w-md p-6 rounded-2xl bg-[#111928] border border-white/[0.08]">
            <p className="text-[14.5px] text-slate-200 leading-relaxed">{error}</p>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setReloadNonce((n) => n + 1)}
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-[13.5px] font-medium transition-colors cursor-pointer"
              >
                <RotateCw className="w-4 h-4" />
                <span>Retry</span>
              </button>
              <button
                type="button"
                onClick={() => setUseNativeFrame(true)}
                className="h-10 px-4 rounded-xl bg-[#1c263b] hover:bg-[#25324c] text-slate-100 text-[13.5px] font-medium transition-colors cursor-pointer"
              >
                Open Reader
              </button>
            </div>
          </div>
        ) : (
          <div className="relative flex flex-col items-center">
            {renderingPage && (
              <div className="absolute top-3 right-3 z-10 px-2.5 py-1 rounded-lg bg-[#0e1420]/85 border border-blue-500/30 flex items-center gap-1.5 text-[11.5px] text-blue-300">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Rendering</span>
              </div>
            )}
            <canvas
              ref={canvasRef}
              aria-label={`${bookTitle} - Page ${pageNum}`}
              className={`rounded-xl shadow-[0_18px_55px_rgba(0,0,0,0.65)] transition-[filter] duration-200 max-w-none ${
                darkPaper ? "invert-[0.88] hue-rotate-180 contrast-95" : ""
              }`}
            />
          </div>
        )}
      </div>
    </div>
  );
};
