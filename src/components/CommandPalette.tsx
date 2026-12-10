import { useEffect, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import type { PortfolioData, ProjectItem } from "../types/portfolio";

interface CommandItem {
  id: string;
  group: string;
  badge: string;
  title: string;
  sub: string;
  keywords: string;
  action: () => void;
}

interface CommandPaletteProps {
  isOpen: boolean;
  data: PortfolioData;
  onClose: () => void;
  onNavigate: (sectionId: string) => void;
  onInspectProject: (project: ProjectItem) => void;
  onCopyEmail: () => void;
  onOpenResume: () => void;
  onDownloadResume: () => void;
  onThemeToggled?: (nextTheme: "dark" | "light") => void;
}

export function CommandPalette({
  isOpen,
  data,
  onClose,
  onNavigate,
  onInspectProject,
  onCopyEmail,
  onOpenResume,
  onDownloadResume,
  onThemeToggled
}: CommandPaletteProps) {
  const { theme, toggleTheme } = useTheme();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  const allItems = useMemo<CommandItem[]>(() => {
    const items: CommandItem[] = [
      {
        id: "nav-hero",
        group: "Sections",
        badge: "JUMP",
        title: "Hero & 3D Neural Core",
        sub: "#hero",
        keywords: "hero top 3d intro",
        action: () => onNavigate("hero")
      },
      {
        id: "nav-work",
        group: "Sections",
        badge: "JUMP",
        title: "Pinned Project Showcase",
        sub: "#work",
        keywords: "work projects showcase sandbox",
        action: () => onNavigate("work")
      },
      {
        id: "nav-stack",
        group: "Sections",
        badge: "JUMP",
        title: "3D Tech Constellation",
        sub: "#stack",
        keywords: "stack skills 3d sphere technologies",
        action: () => onNavigate("stack")
      },
      {
        id: "nav-journey",
        group: "Sections",
        badge: "JUMP",
        title: "Career & Academic Timeline",
        sub: "#journey",
        keywords: "journey experience education timeline",
        action: () => onNavigate("journey")
      },
      {
        id: "nav-contact",
        group: "Sections",
        badge: "JUMP",
        title: "Contact & Footer",
        sub: "#contact",
        keywords: "contact email footer",
        action: () => onNavigate("contact")
      }
    ];

    data.projects.forEach((p) => {
      items.push({
        id: `proj-${p.id}`,
        group: "Project Deep-Dives",
        badge: "INSPECT",
        title: p.name,
        sub: p.category,
        keywords: `${p.name} ${p.category} ${p.stack.join(" ")}`,
        action: () => onInspectProject(p)
      });
    });

    items.push(
      {
        id: "toggle-theme",
        group: "Actions",
        badge: "THEME",
        title: `Switch to ${theme === "dark" ? "Light" : "Dark"} Mode`,
        sub: "Toggle global theme",
        keywords: "theme dark light mode toggle",
        action: () => {
          const next = toggleTheme();
          onThemeToggled?.(next);
        }
      },
      {
        id: "preview-resume",
        group: "Actions",
        badge: "PDF",
        title: "Preview Resume",
        sub: data.resume.file,
        keywords: "preview resume pdf cv",
        action: onOpenResume
      },
      {
        id: "download-resume",
        group: "Actions",
        badge: "DL",
        title: `Download ${data.resume.file}`,
        sub: "Save local PDF",
        keywords: "download resume pdf",
        action: onDownloadResume
      }
    );

    const email = data.socials?.email || data.contact?.email;
    if (email) {
      items.push({
        id: "copy-email",
        group: "Actions",
        badge: "COPY",
        title: "Copy Email Address",
        sub: email,
        keywords: `copy email contact ${email}`,
        action: onCopyEmail
      });
    }

    const github = data.socials?.github || data.contact?.github;
    if (github) {
      items.push({
        id: "open-github",
        group: "Links",
        badge: "EXT",
        title: "Open GitHub",
        sub: github,
        keywords: "github repos code",
        action: () => window.open(github, "_blank", "noopener,noreferrer")
      });
    }

    const linkedin = data.socials?.linkedin || data.contact?.linkedin;
    if (linkedin) {
      items.push({
        id: "open-linkedin",
        group: "Links",
        badge: "EXT",
        title: "Open LinkedIn",
        sub: linkedin,
        keywords: "linkedin profile",
        action: () => window.open(linkedin, "_blank", "noopener,noreferrer")
      });
    }

    return items;
  }, [
    data,
    theme,
    toggleTheme,
    onNavigate,
    onInspectProject,
    onCopyEmail,
    onOpenResume,
    onDownloadResume,
    onThemeToggled
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? allItems.filter((i) => i.keywords.toLowerCase().includes(q)) : allItems;
  }, [allItems, query]);

  useEffect(() => {
    if (selectedIndex >= filtered.length) {
      setSelectedIndex(Math.max(0, filtered.length - 1));
    }
  }, [filtered.length, selectedIndex]);

  if (!isOpen) return null;

  const executeItem = (item?: CommandItem) => {
    if (!item) return;
    onClose();
    item.action();
  };

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-[11vh] backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-panel flex w-full max-w-[600px] flex-col overflow-hidden rounded-2xl backdrop-blur-xl"
      >
        <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                if (filtered.length) setSelectedIndex((i) => (i + 1) % filtered.length);
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                if (filtered.length)
                  setSelectedIndex((i) => (i - 1 + filtered.length) % filtered.length);
              } else if (e.key === "Enter") {
                e.preventDefault();
                executeItem(filtered[selectedIndex]);
              } else if (e.key === "Escape") {
                e.preventDefault();
                onClose();
              }
            }}
            placeholder="Jump to section, toggle theme, or inspect project..."
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
            ESC
          </kbd>
        </div>

        <div data-lenis-prevent className="max-h-[360px] overflow-y-auto overscroll-contain p-2" role="listbox">
          {filtered.length === 0 ? (
            <div className="py-8 text-center font-mono text-xs text-[var(--text-muted)]">
              No commands matching &ldquo;{query}&rdquo;
            </div>
          ) : (
            filtered.map((item, idx) => {
              const prevGroup = idx > 0 ? filtered[idx - 1].group : null;
              const showHeader = item.group !== prevGroup;
              const isSelected = idx === selectedIndex;

              return (
                <div key={item.id}>
                  {showHeader && (
                    <div className="px-2.5 pb-1 pt-2 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                      {item.group}
                    </div>
                  )}
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={() => executeItem(item)}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg border px-2.5 py-2 text-left transition ${
                      isSelected
                        ? "border-[var(--accent)]/40 bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                        : "border-transparent text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]/60"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="shrink-0 rounded border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--accent)]">
                        {item.badge}
                      </span>
                      <span className="truncate text-xs font-medium">{item.title}</span>
                    </div>
                    <span className="max-w-[180px] shrink-0 truncate font-mono text-[11px] text-[var(--text-muted)]">
                      {item.sub}
                    </span>
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-4 py-2 font-mono text-[11px] text-[var(--text-muted)]">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Execute</span>
            <span>ESC Close</span>
          </div>
          <span>COMMAND PALETTE</span>
        </div>
      </div>
    </div>
  );
}
