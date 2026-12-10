import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Code2, Cpu, ExternalLink, Github, Layers } from "lucide-react";
import type { ProjectItem } from "../types/portfolio";
import { Magnetic } from "./MagneticButton";
import { ProjectSandbox } from "./sandboxes/ProjectSandbox";

gsap.registerPlugin(ScrollTrigger);

interface PinnedShowcaseProps {
  projects: ProjectItem[];
  onOpenDeepDive: (project: ProjectItem) => void;
}

function ProjectOverviewPanel({ project }: { project: ProjectItem }) {
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] p-3.5">
        <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
          <Cpu className="h-3.5 w-3.5" />
          <span>System Architecture &amp; Engineering Highlights</span>
        </div>
      </div>

      {project.highlights && project.highlights.length > 0 && (
        <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3.5">
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            <Code2 className="h-3 w-3 text-[var(--accent)]" />
            <span>Key Deliverables</span>
          </div>
          <ul className="space-y-2">
            {project.highlights.map((h) => (
              <li
                key={h}
                className="flex items-start gap-2 text-xs leading-relaxed text-[var(--text-secondary)]"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {project.architecture && project.architecture.length > 0 && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {project.architecture.map((node) => (
            <div
              key={node.layer}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3"
            >
              <div className="font-mono text-[10px] font-semibold text-[var(--accent)]">
                {node.layer}
              </div>
              <div className="mt-0.5 text-xs font-semibold text-[var(--text-primary)]">
                {node.title}
              </div>
              <div className="mt-1 font-mono text-[10px] text-[var(--text-muted)]">
                {node.tech}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function PinnedShowcase({ projects, onOpenDeepDive }: PinnedShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!projects.length) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const st = ScrollTrigger.create({
          trigger: ".pinned-stage",
          start: "top top",
          end: () => `+=${Math.max(1, projects.length - 1) * 95}%`,
          pin: true,
          scrub: 0.3,
          onUpdate: (self) => {
            const idx = Math.min(
              projects.length - 1,
              Math.floor(self.progress * projects.length * 0.999)
            );
            setActiveIndex(idx);
          }
        });

        triggerRef.current = st;
      });

      mm.add("(max-width: 1023px)", () => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        gsap.utils.toArray<HTMLElement>(".mobile-project-card").forEach((card) => {
          gsap.from(card, {
            y: 24,
            opacity: 0,
            duration: 0.6,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 86%",
              once: true
            }
          });
        });
      });

      gsap.from(".work-heading-reveal", {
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

    return () => {
      triggerRef.current = null;
      ctx.revert();
    };
  }, [projects]);

  const jumpToProject = (idx: number) => {
    setActiveIndex(idx);
    const st = triggerRef.current;
    if (st && projects.length > 1) {
      const targetProgress = idx / (projects.length - 1);
      const scrollY = st.start + (st.end - st.start) * Math.min(0.99, targetProgress + 0.02);
      window.scrollTo({ top: scrollY, behavior: "smooth" });
    }
  };

  const activeProject = projects[activeIndex] ?? projects[0];
  if (!activeProject) return null;

  const githubLink = activeProject.links?.find((l) => l.url.includes("github.com"));

  return (
    <section
      id="work"
      ref={sectionRef}
      className="relative bg-[var(--bg-primary)] py-20 transition-colors duration-300 lg:py-28"
    >
      {/* Section Header */}
      <div className="mx-auto max-w-7xl px-4 pb-8 sm:px-8">
        <div className="border-b border-[var(--border-subtle)] pb-6">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
            01 // PROJECTS
          </p>
          <div className="mt-2 overflow-hidden">
            <h2 className="work-heading-reveal font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl">
              Featured Builds
            </h2>
          </div>
        </div>
      </div>

      {/* Desktop Pinned Full-Viewport Stage (>= 1024px) */}
      <div className="pinned-stage hidden min-h-screen w-full items-center py-16 lg:flex">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-12 items-center gap-8 px-8">
          {/* Vertical Progress Rail */}
          <div className="col-span-1 flex flex-col items-center gap-4">
            <span className="font-mono text-xs font-semibold text-[var(--accent)]">
              0{activeIndex + 1}
            </span>
            <div className="relative h-48 w-px bg-[var(--border-subtle)]">
              <div
                style={{
                  height: `${((activeIndex + 1) / projects.length) * 100}%`
                }}
                className="w-full bg-[var(--accent)] transition-all duration-300"
              />
            </div>
            <span className="font-mono text-xs text-[var(--text-muted)]">
              0{projects.length}
            </span>

            <div className="mt-2 flex flex-col gap-2">
              {projects.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => jumpToProject(idx)}
                  aria-label={`Jump to project ${idx + 1}: ${p.name}`}
                  className={`h-2.5 w-2.5 rounded-full border transition ${
                    idx === activeIndex
                      ? "scale-125 border-[var(--accent)] bg-[var(--accent)]"
                      : "border-[var(--border-strong)] bg-transparent hover:border-[var(--accent)]"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Left Editorial Info */}
          <div className="col-span-5 space-y-5">
            <div className="flex items-center gap-3">
              <span className="font-mono text-5xl font-bold text-[var(--border-strong)]">
                0{activeIndex + 1}
              </span>
              <span className="inline-block rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                {activeProject.category} · {activeProject.period}
              </span>
            </div>

            <h3 className="font-display text-3xl font-bold leading-tight tracking-tight text-[var(--text-primary)] xl:text-4xl">
              {activeProject.name}
            </h3>

            {activeProject.metrics && (
              <div className="inline-flex items-center gap-2 rounded-lg border border-[var(--accent)]/35 bg-[var(--accent-soft)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--accent)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                <span>{activeProject.metrics}</span>
              </div>
            )}

            <p className="text-sm leading-relaxed text-[var(--text-secondary)] xl:text-base">
              {activeProject.description}
            </p>

            <div className="flex flex-wrap gap-2">
              {activeProject.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 font-mono text-xs text-[var(--text-primary)]"
                >
                  {tech}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <Magnetic strength={0.24}>
                <button
                  type="button"
                  onClick={() => onOpenDeepDive(activeProject)}
                  data-cursor="DEEP DIVE"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--text-primary)] px-4 text-xs font-semibold text-[var(--bg-primary)] transition hover:bg-[var(--accent)] hover:text-white"
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>Full Deep-Dive</span>
                </button>
              </Magnetic>

              {activeProject.liveUrl && (
                <Magnetic strength={0.24}>
                  <a
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="OPEN ↗"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 text-xs font-semibold text-white transition hover:opacity-90"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Live Demo</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </Magnetic>
              )}

              {githubLink && (
                <Magnetic strength={0.24}>
                  <a
                    href={githubLink.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="OPEN ↗"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <Github className="h-3.5 w-3.5" />
                    <span>GitHub</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </Magnetic>
              )}
            </div>
          </div>

          {/* Right Panel: Live Sandbox OR Clean Architecture Overview */}
          <div
            data-cursor={activeProject.sandbox ? "INTERACT" : "OVERVIEW"}
            className="glass-panel col-span-6 rounded-2xl p-5 backdrop-blur-xl transition-colors duration-300"
          >
            {activeProject.sandbox ? (
              <ProjectSandbox key={activeProject.id} project={activeProject} />
            ) : (
              <ProjectOverviewPanel key={activeProject.id} project={activeProject} />
            )}
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Unpinned Scroll-Reveal Cards (< 1024px) */}
      <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-8 lg:hidden">
        {projects.map((project, idx) => {
          const gh = project.links?.find((l) => l.url.includes("github.com"));
          return (
            <article
              key={project.id}
              className="mobile-project-card surface-card space-y-4 rounded-2xl p-4 transition-colors duration-300 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-medium text-[var(--accent)]">
                  0{idx + 1} / 0{projects.length} · {project.category}
                </span>
                <span className="font-mono text-xs text-[var(--text-muted)]">{project.period}</span>
              </div>

              <h3 className="font-display text-xl font-bold leading-snug text-[var(--text-primary)] sm:text-2xl">
                {project.name}
              </h3>

              {project.metrics && (
                <p className="font-mono text-xs font-medium text-[var(--accent)]">
                  {project.metrics}
                </p>
              )}

              <p className="text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                {project.description}
              </p>

              <div className="flex flex-wrap gap-1.5">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-primary)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              {project.sandbox ? (
                <ProjectSandbox project={project} />
              ) : (
                <ProjectOverviewPanel project={project} />
              )}

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenDeepDive(project)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[var(--text-primary)] px-4 text-xs font-semibold text-[var(--bg-primary)] transition hover:bg-[var(--accent)] hover:text-white"
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>Full Deep-Dive</span>
                </button>
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 text-xs font-semibold text-white"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Live Demo ↗</span>
                  </a>
                )}
                {gh && (
                  <a
                    href={gh.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 text-xs font-medium text-[var(--text-primary)]"
                  >
                    <Github className="h-3.5 w-3.5" />
                    <span>GitHub ↗</span>
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
