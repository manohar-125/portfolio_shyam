import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

/**
 * Non-blocking ambient cursor follower & contextual badge.
 * Never hides or overrides the native OS pointer, and automatically
 * disables on touch/coarse pointer devices.
 */
export function CustomCursor() {
  const haloRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string>("");
  const [visible, setVisible] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isFinePointer || reduced) return;

    setEnabled(true);

    const halo = haloRef.current;
    const badge = badgeRef.current;
    if (!halo || !badge) return;

    const xHalo = gsap.quickTo(halo, "x", { duration: 0.24, ease: "power3.out" });
    const yHalo = gsap.quickTo(halo, "y", { duration: 0.24, ease: "power3.out" });
    const xBadge = gsap.quickTo(badge, "x", { duration: 0.18, ease: "power3.out" });
    const yBadge = gsap.quickTo(badge, "y", { duration: 0.18, ease: "power3.out" });

    const onMove = (e: MouseEvent) => {
      setVisible(true);
      xHalo(e.clientX);
      yHalo(e.clientY);
      xBadge(e.clientX + 18);
      yBadge(e.clientY + 18);

      const target = (e.target as HTMLElement | null)?.closest("[data-cursor]") as HTMLElement | null;
      setLabel(target?.getAttribute("data-cursor") || "");
    };

    const onLeave = () => {
      setVisible(false);
      setLabel("");
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    window.addEventListener("blur", onLeave);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div className="custom-cursor-layer">
      <div
        ref={haloRef}
        aria-hidden="true"
        style={{ zIndex: 9999 }}
        className={`pointer-events-none fixed left-0 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--accent)]/40 transition-[width,height,opacity] duration-200 ${
          visible
            ? label
              ? "h-10 w-10 bg-[var(--accent-soft)] opacity-100"
              : "h-7 w-7 opacity-65"
            : "h-7 w-7 opacity-0"
        }`}
      />

      <div
        ref={badgeRef}
        aria-hidden="true"
        style={{ zIndex: 9999 }}
        className={`glass-panel pointer-events-none fixed left-0 top-0 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[var(--accent)] backdrop-blur-md transition-opacity duration-150 ${
          visible && label ? "opacity-100" : "opacity-0"
        }`}
      >
        {label}
      </div>
    </div>
  );
}
