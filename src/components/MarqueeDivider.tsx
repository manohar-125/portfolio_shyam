import { useEffect, useRef } from "react";

interface MarqueeDividerProps {
  skills: string[];
  velocityRef: React.MutableRefObject<number>;
}

export function MarqueeDivider({ skills, velocityRef }: MarqueeDividerProps) {
  const row1Ref = useRef<HTMLDivElement>(null);
  const row2Ref = useRef<HTMLDivElement>(null);

  const midpoint = Math.ceil(skills.length / 2);
  const row1Items = skills.slice(0, midpoint);
  const row2Items = skills.slice(midpoint);

  useEffect(() => {
    let rafId = 0;
    const updateSpeed = () => {
      const boost = Math.min(2.6, 1 + Math.abs(velocityRef.current) * 0.04);
      const d1 = `${Math.max(12, 34 / boost)}s`;
      const d2 = `${Math.max(14, 38 / boost)}s`;
      if (row1Ref.current) row1Ref.current.style.animationDuration = d1;
      if (row2Ref.current) row2Ref.current.style.animationDuration = d2;
      rafId = requestAnimationFrame(updateSpeed);
    };
    rafId = requestAnimationFrame(updateSpeed);
    return () => cancelAnimationFrame(rafId);
  }, [velocityRef]);

  if (!skills.length) return null;

  return (
    <section
      aria-label="Core technologies marquee"
      className="marquee-track relative overflow-hidden border-y border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-5 transition-colors duration-300"
    >
      <div className="flex whitespace-nowrap">
        <div ref={row1Ref} className="animate-marquee-left flex shrink-0 items-center gap-6 pr-6">
          {[...row1Items, ...row1Items].map((item, idx) => (
            <span
              key={`r1-${idx}`}
              className="inline-flex items-center gap-6 font-display text-lg font-bold uppercase tracking-wider text-[var(--text-primary)] opacity-90 sm:text-2xl"
            >
              <span>{item}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
            </span>
          ))}
        </div>
      </div>

      <div className="mt-3 flex whitespace-nowrap">
        <div ref={row2Ref} className="animate-marquee-right flex shrink-0 items-center gap-5 pr-5">
          {[...row2Items, ...row2Items].map((item, idx) => (
            <span
              key={`r2-${idx}`}
              className="inline-flex items-center gap-5 font-mono text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)] sm:text-sm"
            >
              <span>{item}</span>
              <span className="text-[var(--accent)] opacity-70">/</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
