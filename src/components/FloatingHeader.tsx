import { useState } from "react";
import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { Magnetic } from "./MagneticButton";

interface FloatingHeaderProps {
  monogram: string;
  onNavigate: (sectionId: string) => void;
  onOpenResume: () => void;
  onThemeToggled?: (nextTheme: "dark" | "light") => void;
}

const NAV_LINKS = [
  { id: "work", label: "Projects" },
  { id: "stack", label: "Stack" },
  { id: "journey", label: "Journey" },
  { id: "contact", label: "Contact" }
];

export function FloatingHeader({
  monogram,
  onNavigate,
  onOpenResume,
  onThemeToggled
}: FloatingHeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleThemeClick = () => {
    const next = toggleTheme();
    onThemeToggled?.(next);
  };

  const handleMobileNav = (sectionId: string) => {
    setMobileMenuOpen(false);
    onNavigate(sectionId);
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-40 flex flex-col items-center px-3 sm:top-4 sm:px-4">
      <div className="glass-panel pointer-events-auto flex w-full max-w-4xl items-center justify-between gap-2 rounded-full px-3 py-1.5 backdrop-blur-xl transition-colors duration-300 sm:gap-3 sm:px-4">
        {/* Monogram + Name */}
        <button
          type="button"
          onClick={() => handleMobileNav("hero")}
          data-cursor="TOP"
          className="flex min-w-0 items-center gap-2 rounded-full px-1 py-1 text-left transition hover:opacity-85"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--accent)]/40 bg-[var(--accent-soft)] font-mono text-[11px] font-semibold text-[var(--accent)]">
            {monogram}
          </span>
          <span className="truncate text-xs font-semibold tracking-tight text-[var(--text-primary)] sm:text-sm">
            Shyam Manohar
          </span>
        </button>

        {/* Desktop Jump Links */}
        <nav aria-label="Primary sections" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className="rounded-full px-3 py-1 text-xs font-medium text-[var(--text-secondary)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={handleThemeClick}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] transition hover:border-[var(--accent)]/60"
          >
            {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] transition md:hidden"
          >
            {mobileMenuOpen ? <X className="h-3.5 w-3.5" /> : <Menu className="h-3.5 w-3.5" />}
          </button>

          <Magnetic strength={0.28}>
            <button
              type="button"
              onClick={onOpenResume}
              data-cursor="OPEN ↗"
              className="inline-flex h-8 items-center gap-1 rounded-full bg-[var(--accent)] px-3 text-xs font-semibold text-white transition hover:opacity-90 sm:px-3.5"
            >
              <span>Resume</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </Magnetic>
        </div>
      </div>

      {/* Slide-Down Mobile Nav Drawer (< 768px) */}
      {mobileMenuOpen && (
        <div className="glass-panel pointer-events-auto mt-2 w-full max-w-4xl rounded-2xl p-3 backdrop-blur-xl md:hidden">
          <div className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleMobileNav(item.id)}
                className="flex min-h-[42px] items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 text-xs font-medium text-[var(--text-primary)]"
              >
                <span>{item.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[var(--accent)]" />
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
