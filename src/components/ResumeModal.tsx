import { useCallback, useEffect, useRef, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import {
  Download,
  ExternalLink,
  FileText,
  Maximize2,
  Minus,
  Plus,
  X
} from "lucide-react";

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

interface ResumeModalProps {
  isOpen: boolean;
  file: string;
  onClose: () => void;
}

const MIN_ZOOM = 0.6;
const MAX_ZOOM = 2.0;
const ZOOM_STEP = 0.15;

export function ResumeModal({ isOpen, file, onClose }: ResumeModalProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const renderTasksRef = useRef<RenderTask[]>([]);

  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [zoom, setZoom] = useState<number>(1);
  const [containerWidth, setContainerWidth] = useState<number>(760);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const downloadFilename = "Shyam_Manohar_Gupta_Resume.pdf";

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  // Measure available stage width for responsive Fit Width scaling
  useEffect(() => {
    if (!isOpen) return;
    const measure = () => {
      const stage = stageRef.current;
      if (!stage) return;
      const available = Math.max(260, stage.clientWidth - 32);
      setContainerWidth(Math.min(760, available));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (stageRef.current) ro.observe(stageRef.current);
    return () => ro.disconnect();
  }, [isOpen]);

  // Load PDF document via PDF.js
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    setZoom(1);
    setCurrentPage(1);

    const loadingTask = pdfjsLib.getDocument({ url: file });
    loadingTask.promise
      .then((doc) => {
        if (cancelled) {
          loadingTask.destroy().catch(() => {});
          return;
        }
        setPdfDoc(doc);
        setNumPages(doc.numPages);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Unable to render PDF document.");
        setLoading(false);
      });

    return () => {
      cancelled = true;
      loadingTask.destroy().catch(() => {});
      setPdfDoc(null);
    };
  }, [isOpen, file]);

  // Render every PDF page at crisp high-DPI resolution
  useEffect(() => {
    if (!isOpen || !pdfDoc || numPages === 0) return;

    let cancelled = false;

    const cancelActiveRenders = () => {
      renderTasksRef.current.forEach((task) => {
        try {
          task.cancel();
        } catch {
          // Ignore already completed tasks
        }
      });
      renderTasksRef.current = [];
    };

    cancelActiveRenders();

    const renderPages = async () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

      for (let pageNum = 1; pageNum <= numPages; pageNum++) {
        if (cancelled) return;
        const canvas = canvasRefs.current[pageNum - 1];
        if (!canvas) continue;

        const page = await pdfDoc.getPage(pageNum);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const fitScale = containerWidth / baseViewport.width;
        const effectiveScale = fitScale * zoom;

        const cssViewport = page.getViewport({ scale: effectiveScale });
        const outputViewport = page.getViewport({ scale: effectiveScale * dpr });

        const ctx = canvas.getContext("2d");
        if (!ctx) continue;

        canvas.width = Math.floor(outputViewport.width);
        canvas.height = Math.floor(outputViewport.height);
        canvas.style.width = `${Math.floor(cssViewport.width)}px`;
        canvas.style.height = `${Math.floor(cssViewport.height)}px`;

        const renderTask = page.render({
          canvasContext: ctx,
          canvas,
          viewport: outputViewport
        });
        renderTasksRef.current.push(renderTask);

        try {
          await renderTask.promise;
        } catch (err: unknown) {
          const isCancel =
            err instanceof Error && err.name === "RenderingCancelledException";
          if (!isCancel && !cancelled) {
            console.error("PDF page render error:", err);
          }
        }
      }
    };

    renderPages();

    return () => {
      cancelled = true;
      cancelActiveRenders();
    };
  }, [isOpen, pdfDoc, numPages, containerWidth, zoom]);

  // Track visible page on scroll
  const handleStageScroll = useCallback(() => {
    const stage = stageRef.current;
    if (!stage || numPages <= 1) return;
    const stageMid = stage.scrollTop + stage.clientHeight * 0.45;
    for (let i = 0; i < numPages; i++) {
      const canvas = canvasRefs.current[i];
      if (!canvas) continue;
      const top = canvas.offsetTop;
      const bottom = top + canvas.offsetHeight;
      if (stageMid >= top && stageMid <= bottom) {
        setCurrentPage(i + 1);
        break;
      }
    }
  }, [numPages]);

  if (!isOpen) return null;

  const zoomPercent = Math.round(zoom * 100);

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 backdrop-blur-xl sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-in glass-panel relative flex h-[90vh] w-[96vw] max-w-5xl flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] backdrop-blur-xl transition-colors duration-300"
      >
        {/* Clean Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--accent)]/30 bg-[var(--accent-soft)] text-[var(--accent)]">
              <FileText className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2
                id="resume-modal-title"
                className="truncate font-mono text-xs font-semibold text-[var(--text-primary)] sm:text-sm"
              >
                {downloadFilename}
              </h2>
              <span className="inline-block rounded border border-[var(--accent)]/35 bg-[var(--accent-soft)] px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-wider text-[var(--accent)]">
                VERIFIED · 2026
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <a
              href={file}
              download={downloadFilename}
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[var(--accent)] px-3 text-xs font-semibold text-white transition hover:opacity-90 sm:px-3.5"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download PDF</span>
            </a>

            <a
              href={file}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden h-8 items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent)] sm:inline-flex"
            >
              <span>Open Tab</span>
              <ExternalLink className="h-3 w-3" />
            </a>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume modal (Esc)"
              title="Close (Esc)"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Centered Scrollable PDF Paper Stage */}
        <div
          ref={stageRef}
          data-lenis-prevent
          onScroll={handleStageScroll}
          className="relative min-h-0 flex-1 overflow-auto overscroll-contain bg-[var(--bg-primary)] px-4 py-6 pb-20"
        >
          {loading && (
            <div className="flex h-full min-h-[320px] items-center justify-center">
              <div className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
                Rendering PDF...
              </div>
            </div>
          )}

          {error && (
            <div className="flex h-full min-h-[320px] items-center justify-center">
              <div className="surface-card max-w-sm space-y-3 rounded-2xl p-6 text-center">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  Unable to render PDF inline
                </p>
                <p className="text-xs text-[var(--text-secondary)]">{error}</p>
                <div className="flex flex-wrap justify-center gap-2 pt-1">
                  <a
                    href={file}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 text-xs font-semibold text-white"
                  >
                    <span>Open Tab ↗</span>
                  </a>
                  <a
                    href={file}
                    download={downloadFilename}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 text-xs font-semibold text-[var(--text-primary)]"
                  >
                    <span>Download PDF</span>
                  </a>
                </div>
              </div>
            </div>
          )}

          {!loading && !error && numPages > 0 && (
            <div className="mx-auto flex w-max min-w-full flex-col items-center gap-6">
              {Array.from({ length: numPages }, (_, idx) => (
                <div
                  key={idx}
                  className="overflow-hidden rounded-lg bg-white shadow-[0_20px_60px_rgba(0,0,0,0.65)] ring-1 ring-white/10"
                >
                  <canvas
                    ref={(el) => {
                      canvasRefs.current[idx] = el;
                    }}
                    aria-label={`Resume page ${idx + 1} of ${numPages}`}
                    className="block"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Floating Glassmorphic Zoom & Page Pill Toolbar */}
        {!loading && !error && numPages > 0 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center px-3">
            <div className="glass-panel pointer-events-auto inline-flex flex-wrap items-center gap-1.5 rounded-full px-3 py-1.5 backdrop-blur-xl sm:gap-2">
              <button
                type="button"
                onClick={() =>
                  setZoom((z) => Math.max(MIN_ZOOM, Number((z - ZOOM_STEP).toFixed(2))))
                }
                disabled={zoom <= MIN_ZOOM}
                aria-label="Zoom out"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] transition hover:border-[var(--accent)] disabled:opacity-40"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>

              <span className="min-w-[44px] text-center font-mono text-[11px] font-semibold text-[var(--text-primary)]">
                {zoomPercent}%
              </span>

              <button
                type="button"
                onClick={() =>
                  setZoom((z) => Math.min(MAX_ZOOM, Number((z + ZOOM_STEP).toFixed(2))))
                }
                disabled={zoom >= MAX_ZOOM}
                aria-label="Zoom in"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] transition hover:border-[var(--accent)] disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setZoom(1)}
                className="inline-flex h-7 items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 font-mono text-[10px] font-medium text-[var(--text-primary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <Maximize2 className="h-2.5 w-2.5" />
                <span>Fit Width</span>
              </button>

              <span className="h-4 w-px bg-[var(--border-subtle)]" />

              <span className="px-1 font-mono text-[10px] text-[var(--text-secondary)]">
                Page {currentPage} of {numPages}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
