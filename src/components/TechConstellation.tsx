import { Component, lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useTheme } from "../context/ThemeContext";
import type { PortfolioData } from "../types/portfolio";

gsap.registerPlugin(ScrollTrigger);

const SkillSphereCanvas = lazy(() => import("./three/SkillSphereCanvas"));

interface TechConstellationProps {
  data: PortfolioData;
}

class SphereErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export function TechConstellation({ data }: TechConstellationProps) {
  const { theme } = useTheme();
  const sectionRef = useRef<HTMLElement>(null);
  const [activeCategory, setActiveCategory] = useState("all");
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);

  const categories = useMemo(() => {
    return [
      { id: "all", label: "All Stack", skills: data.skills },
      ...(data.skillCategories ?? [])
    ];
  }, [data.skills, data.skillCategories]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.from(".stack-heading-reveal", {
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
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const activeCategorySet = useMemo(() => {
    if (activeCategory === "all") return null;
    const cat = categories.find((c) => c.id === activeCategory);
    return new Set(cat?.skills ?? []);
  }, [activeCategory, categories]);

  const sphereNodes = useMemo(() => {
    return data.skills.map((skill) => {
      const inCategory = !activeCategorySet || activeCategorySet.has(skill);
      const isHoveredMatch = !hoveredSkill || hoveredSkill === skill;
      return {
        name: skill.replace("Google Cloud Platform", "GCP"),
        highlighted: inCategory && isHoveredMatch
      };
    });
  }, [data.skills, activeCategorySet, hoveredSkill]);

  const fallback = (
    <div className="surface-card flex h-full w-full items-center justify-center rounded-2xl p-8 text-center font-mono text-xs text-[var(--text-muted)]">
      Interactive 3D Tech Constellation
    </div>
  );

  return (
    <section
      id="stack"
      ref={sectionRef}
      className="relative border-t border-[var(--border-subtle)] bg-[var(--bg-primary)] py-20 transition-colors duration-300 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="mb-10 lg:mb-12">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
            02 // CAPABILITIES
          </p>
          <div className="mt-2 overflow-hidden">
            <h2 className="stack-heading-reveal font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl">
              Technical Stack
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div
            data-cursor="DRAG 3D"
            className="surface-card h-[300px] cursor-grab rounded-2xl active:cursor-grabbing sm:h-[360px] lg:col-span-6 lg:h-[460px]"
          >
            <SphereErrorBoundary fallback={fallback}>
              <Suspense fallback={fallback}>
                <SkillSphereCanvas
                  nodes={sphereNodes}
                  theme={theme}
                  onHoverSkill={setHoveredSkill}
                />
              </Suspense>
            </SphereErrorBoundary>
          </div>

          <div className="space-y-5 lg:col-span-6">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Tech stack categories">
              {categories.map((cat) => {
                const isSelected = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`min-h-[36px] rounded-full border px-3.5 py-1.5 font-mono text-xs transition ${
                      isSelected
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--accent)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--accent)]/40 hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-2">
              {data.skills.map((skill) => {
                const inCategory = !activeCategorySet || activeCategorySet.has(skill);
                const isHovered = hoveredSkill === skill;
                const active = inCategory && (!hoveredSkill || isHovered);

                return (
                  <button
                    key={skill}
                    type="button"
                    onMouseEnter={() => setHoveredSkill(skill)}
                    onMouseLeave={() => setHoveredSkill(null)}
                    onClick={() =>
                      setHoveredSkill((prev) => (prev === skill ? null : skill))
                    }
                    className={`min-h-[34px] rounded-lg border px-3 py-1.5 font-mono text-xs transition-all duration-200 ${
                      active
                        ? isHovered
                          ? "scale-105 border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                          : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent)]/50"
                        : "scale-95 border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-muted)] opacity-40"
                    }`}
                  >
                    {skill}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
