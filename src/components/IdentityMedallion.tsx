import { useEffect, useRef, useState, type MouseEvent, type TouchEvent } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { Briefcase, GraduationCap, MapPin, X } from "lucide-react";
import type { PortfolioData } from "../types/portfolio";

interface IdentityMedallionProps {
  data: PortfolioData;
}

const GYRO_SPRING = { stiffness: 260, damping: 22 };

export function IdentityMedallion({ data }: IdentityMedallionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawScale = useMotionValue(1);

  const rotateX = useSpring(rawRotateX, GYRO_SPRING);
  const rotateY = useSpring(rawRotateY, GYRO_SPRING);
  const scale = useSpring(rawScale, GYRO_SPRING);

  // Mobile DeviceOrientation gyroscope tilt (±10deg)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const handleOrientation = (event: DeviceOrientationEvent) => {
      if (event.beta === null || event.gamma === null) return;
      const tiltY = Math.max(-10, Math.min(10, event.gamma * 0.35));
      const tiltX = Math.max(-10, Math.min(10, (event.beta - 45) * -0.25));
      rawRotateY.set(tiltY);
      rawRotateX.set(tiltX);
    };

    window.addEventListener("deviceorientation", handleOrientation, true);
    return () => {
      window.removeEventListener("deviceorientation", handleOrientation, true);
    };
  }, [rawRotateX, rawRotateY]);

  // Outside click and Escape close
  useEffect(() => {
    if (!isOpen) return;

    const onOutside = (e: globalThis.MouseEvent | globalThis.TouchEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", onOutside);
    document.addEventListener("touchstart", onOutside, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("touchstart", onOutside);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  const applyTiltFromPoint = (clientX: number, clientY: number) => {
    const el = buttonRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rect = el.getBoundingClientRect();
    const px = (clientX - rect.left) / Math.max(rect.width, 1);
    const py = (clientY - rect.top) / Math.max(rect.height, 1);

    const nextY = Math.max(-12, Math.min(12, (px - 0.5) * 24));
    const nextX = Math.max(-12, Math.min(12, (0.5 - py) * 24));

    rawRotateX.set(nextX);
    rawRotateY.set(nextY);
    rawScale.set(1.04);
  };

  const resetTilt = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawScale.set(1);
  };

  const handleMouseMove = (e: MouseEvent<HTMLButtonElement>) => {
    applyTiltFromPoint(e.clientX, e.clientY);
  };

  const handleTouchMove = (e: TouchEvent<HTMLButtonElement>) => {
    const touch = e.touches[0];
    if (touch) applyTiltFromPoint(touch.clientX, touch.clientY);
  };

  const primaryEdu = data.education?.[0];
  const shortEdu = primaryEdu
    ? `${primaryEdu.degree.includes("MCA") ? "MCA" : primaryEdu.degree} · ${primaryEdu.institution}`
    : "";

  return (
    <div
      ref={containerRef}
      className="relative z-40 inline-block shrink-0"
      style={{ perspective: 900 }}
    >
      {/* Soft ambient glow behind borderless portrait */}
      <div
        aria-hidden="true"
        style={{
          background: "radial-gradient(circle, var(--aura-emerald), transparent 70%)"
        }}
        className="pointer-events-none absolute -inset-4 rounded-full blur-xl"
      />

      <motion.button
        ref={buttonRef}
        type="button"
        style={{
          rotateX,
          rotateY,
          scale,
          transformStyle: "preserve-3d"
        }}
        onClick={() => setIsOpen((v) => !v)}
        onMouseMove={handleMouseMove}
        onMouseLeave={resetTilt}
        onTouchMove={handleTouchMove}
        onTouchEnd={resetTilt}
        aria-expanded={isOpen}
        aria-label={`Inspect profile details for ${data.name}`}
        data-cursor="PROFILE"
        className="relative block h-[136px] w-[136px] cursor-pointer bg-transparent p-0 focus-visible:rounded-full sm:h-[164px] sm:w-[164px]"
      >
        <img
          src={data.profileImage}
          alt={data.name}
          style={{
            maskImage: "radial-gradient(circle at 50% 44%, black 52%, transparent 90%)",
            WebkitMaskImage:
              "radial-gradient(circle at 50% 44%, black 52%, transparent 90%)"
          }}
          className="h-full w-full object-cover object-top brightness-[1.04] contrast-[1.03]"
        />

        {/* Tiny floating availability dot near lower-right fade */}
        <span
          title={data.status || "Available for Opportunities"}
          className="pointer-events-none absolute bottom-2 right-2 h-2.5 w-2.5 animate-pulse rounded-full bg-[var(--accent)]"
        />
      </motion.button>

      {/* Click-to-Open Quick Info Popover (opens upward on mobile/tablet, opposite headline on desktop) */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 8 }}
            transition={{ type: "spring", stiffness: 320, damping: 24 }}
            role="dialog"
            aria-label="Profile quick summary"
            className="glass-panel absolute bottom-full left-0 z-50 mb-3 w-[260px] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-glass)] p-4 shadow-2xl backdrop-blur-xl lg:bottom-2 lg:left-full lg:mb-0 lg:ml-4"
          >
            <div className="mb-2.5 flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                Profile Summary
              </span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close summary"
                className="rounded-md p-0.5 text-[var(--text-muted)] transition hover:text-[var(--text-primary)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              {data.contact?.location && (
                <div className="flex items-start gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)]/85 px-2.5 py-2">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                  <div>
                    <div className="font-mono text-[10px] text-[var(--text-muted)]">Location</div>
                    <div className="font-medium text-[var(--text-primary)]">
                      {data.contact.location}
                    </div>
                  </div>
                </div>
              )}

              {shortEdu && (
                <div className="flex items-start gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)]/85 px-2.5 py-2">
                  <GraduationCap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                  <div>
                    <div className="font-mono text-[10px] text-[var(--text-muted)]">Education</div>
                    <div className="font-medium text-[var(--text-primary)]">{shortEdu}</div>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)]/85 px-2.5 py-2">
                <Briefcase className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                <div>
                  <div className="font-mono text-[10px] text-[var(--text-muted)]">Current Status</div>
                  <div className="font-medium text-[var(--text-primary)]">
                    {data.openTo || data.status || "Available for Opportunities"}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
