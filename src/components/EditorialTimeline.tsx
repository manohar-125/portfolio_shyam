import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Award, Briefcase, GraduationCap } from "lucide-react";
import type { PortfolioData } from "../types/portfolio";

gsap.registerPlugin(ScrollTrigger);

interface EditorialTimelineProps {
  data: PortfolioData;
}

export function EditorialTimeline({ data }: EditorialTimelineProps) {
  const sectionRef = useRef<HTMLElement>(null);

  const entries = [
    ...(data.experience || []).map((exp) => ({
      kind: "experience" as const,
      title: exp.title,
      org: exp.company,
      period: exp.period,
      description: exp.description,
      highlights: exp.highlights ?? []
    })),
    ...(data.education || []).map((edu) => ({
      kind: "education" as const,
      title: edu.degree,
      org: edu.institution,
      period: edu.period,
      description: edu.description,
      highlights: edu.score ? [edu.score] : []
    }))
  ];

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.from(".journey-heading-reveal", {
        yPercent: 105,
        opacity: 0,
        duration: 0.85,
        ease: "power4.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 82%",
          once: true
        }
      });

      gsap.fromTo(
        ".timeline-spine",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: ".timeline-container",
            start: "top 75%",
            end: "bottom 75%",
            scrub: 0.35
          }
        }
      );

      gsap.utils.toArray<HTMLElement>(".timeline-entry").forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true
          }
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="journey"
      ref={sectionRef}
      className="relative border-t border-[var(--border-subtle)] bg-[var(--bg-primary)] py-20 transition-colors duration-300 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <div className="mb-12 lg:mb-14">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
            03 // BACKGROUND
          </p>
          <div className="mt-2 overflow-hidden">
            <h2 className="journey-heading-reveal font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl">
              Experience &amp; Education
            </h2>
          </div>
        </div>

        <div className="timeline-container relative">
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-3.5 top-0 w-px bg-[var(--border-subtle)] md:left-1/2 md:-translate-x-1/2"
          />
          <div
            aria-hidden="true"
            className="timeline-spine absolute bottom-0 left-3.5 top-0 w-[2px] origin-top bg-gradient-to-b from-[var(--accent)] via-emerald-500 to-emerald-400/20 md:left-1/2 md:-translate-x-1/2"
          />

          <div className="space-y-8 md:space-y-10">
            {entries.map((entry, idx) => {
              const isLeft = idx % 2 === 0;
              return (
                <div
                  key={`${entry.title}-${entry.org}-${entry.period}`}
                  className={`timeline-entry relative flex flex-col pl-10 md:flex-row md:pl-0 ${
                    isLeft ? "md:justify-start" : "md:justify-end"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="absolute left-[9px] top-6 h-3 w-3 rounded-full border-2 border-[var(--accent)] bg-[var(--bg-primary)] md:left-1/2 md:-translate-x-1/2"
                  />

                  <div className={`w-full md:w-[46%] ${isLeft ? "md:pr-8" : "md:pl-8"}`}>
                    <div className="surface-card rounded-2xl p-5 transition hover:border-[var(--accent)]/50 sm:p-6">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
                          {entry.kind === "experience" ? (
                            <Briefcase className="h-3.5 w-3.5" />
                          ) : (
                            <GraduationCap className="h-3.5 w-3.5" />
                          )}
                          <span>{entry.kind === "experience" ? "Experience" : "Education"}</span>
                        </span>
                        <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                          {entry.period}
                        </span>
                      </div>

                      <h3 className="mt-3 font-display text-lg font-bold text-[var(--text-primary)]">
                        {entry.title}
                      </h3>
                      <p className="text-xs font-medium text-[var(--accent)]">{entry.org}</p>
                      <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                        {entry.description}
                      </p>

                      {entry.highlights.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {entry.highlights.map((h) => (
                            <span
                              key={h}
                              className="rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-primary)]"
                            >
                              {h}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Achievements Highlight Strip */}
        {data.achievements && data.achievements.length > 0 && (
          <div className="surface-card mt-14 rounded-2xl p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
              <Award className="h-4 w-4" />
              <span>Key Achievements</span>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {data.achievements.map((item) => (
                <div
                  key={item}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3 text-xs leading-relaxed text-[var(--text-primary)]"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
