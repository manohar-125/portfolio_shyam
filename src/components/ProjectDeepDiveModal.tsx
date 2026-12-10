import { useEffect, useState } from "react";
import { ArrowDown, ArrowUpRight, Code2, Cpu, ExternalLink, Github, X } from "lucide-react";
import type { ProjectItem } from "../types/portfolio";
import { ProjectSandbox } from "./sandboxes/ProjectSandbox";

interface ProjectDeepDiveModalProps {
  project: ProjectItem | null;
  githubFallbackUrl?: string;
  onClose: () => void;
}

type ModalTab = "architecture" | "highlights" | "sandbox";

export function ProjectDeepDiveModal({
  project,
  githubFallbackUrl,
  onClose
}: ProjectDeepDiveModalProps) {
  const [activeTab, setActiveTab] = useState<ModalTab>("architecture");

  useEffect(() => {
    setActiveTab("architecture");
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const tabs: { id: ModalTab; label: string }[] = [
    { id: "architecture", label: "System Architecture" },
    { id: "highlights", label: "Highlights & Code" },
    ...(project.sandbox ? [{ id: "sandbox" as const, label: "Interactive Sandbox" }] : [])
  ];

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="deepdive-title"
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-md"
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="glass-panel flex h-full w-full max-w-[600px] flex-col border-l border-[var(--border-subtle)] backdrop-blur-xl transition-colors duration-300"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
              {project.category}
            </span>
            <span className="font-mono text-xs text-[var(--text-muted)]">{project.period}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project deep dive"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-[var(--border-subtle)] px-5 py-4 sm:px-6 sm:py-5">
          <h2 id="deepdive-title" className="font-display text-lg font-bold text-[var(--text-primary)] sm:text-xl">
            {project.name}
          </h2>
          {project.metrics && (
            <p className="mt-1 font-mono text-xs font-medium text-[var(--accent)]">
              {project.metrics}
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {project.stack.map((tech) => (
              <span
                key={tech}
                className="rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div role="tablist" className="flex gap-2 overflow-x-auto border-b border-[var(--border-subtle)] px-5 pt-2 sm:px-6">
          {tabs.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-xs font-medium transition ${
                  selected
                    ? "border-[var(--accent)] text-[var(--accent)]"
                    : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6">
          {activeTab === "architecture" && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                <Cpu className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>System Pipeline &amp; Data Flow</span>
              </div>

              <div className="flex flex-col">
                {(project.architecture ?? []).map((node, idx, arr) => (
                  <div key={node.layer}>
                    <div
                      className={`flex items-center justify-between gap-3 rounded-xl border p-4 ${
                        node.accent
                          ? "border-[var(--accent)]/40 bg-[var(--accent-soft)]"
                          : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                          {node.layer}
                        </div>
                        <div className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">
                          {node.title}
                        </div>
                        <div className="mt-0.5 text-xs text-[var(--text-secondary)]">{node.detail}</div>
                      </div>
                      <span className="shrink-0 rounded border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-primary)]">
                        {node.tech}
                      </span>
                    </div>
                    {idx < arr.length - 1 && (
                      <div className="flex justify-center py-1.5 text-[var(--text-muted)]">
                        <ArrowDown className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "highlights" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Problem &amp; Engineering Summary
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {project.description}
                </p>
              </div>

              {project.highlights && project.highlights.length > 0 && (
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
                  <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    <Code2 className="h-3.5 w-3.5 text-[var(--accent)]" />
                    <span>Key Technical Decisions</span>
                  </div>
                  <ul className="mt-3 space-y-2.5">
                    {project.highlights.map((h) => (
                      <li key={h} className="flex gap-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Links &amp; Source
                </div>

                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-lg border border-[var(--accent)]/40 bg-[var(--accent-soft)] p-3 text-sm font-semibold text-[var(--accent)] transition hover:border-[var(--accent)]"
                  >
                    <span className="flex items-center gap-2">
                      <ExternalLink className="h-4 w-4" />
                      <span>Live Demo ↗</span>
                    </span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}

                {project.links && project.links.length > 0 ? (
                  project.links.map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 text-sm font-medium text-[var(--text-primary)] transition hover:border-[var(--accent)]"
                    >
                      <span className="flex items-center gap-2">
                        <Github className="h-4 w-4 text-[var(--accent)]" />
                        <span>{link.label}</span>
                      </span>
                      <ExternalLink className="h-4 w-4 text-[var(--text-secondary)]" />
                    </a>
                  ))
                ) : (
                  <div className="space-y-2.5">
                    <p className="text-xs text-[var(--text-secondary)]">
                      Academic build — no standalone public repository link configured.
                    </p>
                    {githubFallbackUrl && (
                      <a
                        href={githubFallbackUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent)]"
                      >
                        <span className="flex items-center gap-2">
                          <Github className="h-4 w-4 text-[var(--accent)]" />
                          <span>Browse All Repositories on GitHub</span>
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-[var(--text-secondary)]" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "sandbox" && project.sandbox && (
            <ProjectSandbox project={project} />
          )}
        </div>
      </aside>
    </div>
  );
}
