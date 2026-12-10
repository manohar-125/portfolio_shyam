import { Component, lazy, Suspense, useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ArrowDown, Check, Code2, Copy, Github, Linkedin } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import type { PortfolioData } from "../types/portfolio";
import { IdentityMedallion } from "./IdentityMedallion";
import { Magnetic } from "./MagneticButton";

const NeuralCoreCanvas = lazy(() => import("./three/NeuralCoreCanvas"));

interface HeroSectionProps {
  data: PortfolioData;
  copiedEmail: boolean;
  onCopyEmail: () => void;
  onScrollToWork: () => void;
  scrollProgressRef: React.MutableRefObject<number>;
}

class WebGLErrorBoundary extends Component<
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

export function HeroSection({
  data,
  copiedEmail,
  onCopyEmail,
  onScrollToWork,
  scrollProgressRef
}: HeroSectionProps) {
  const { theme } = useTheme();
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.from(".hero-line", {
        yPercent: 110,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: "power4.out",
        delay: 0.08
      });

      gsap.from(".hero-fade", {
        y: 22,
        opacity: 0,
        duration: 0.8,
        stagger: 0.09,
        ease: "power3.out",
        delay: 0.35
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const email = data.socials?.email || data.contact?.email;
  const github = data.socials?.github || data.contact?.github;
  const linkedin = data.socials?.linkedin || data.contact?.linkedin;
  const leetcode = data.socials?.leetcode || data.contact?.leetcode;
  const location = (data.contact?.location || "").toUpperCase();
  const statusLabel = (data.status || "Available for Opportunities").toUpperCase();

  const coreFallback = (
    <div className="flex h-full w-full items-center justify-center">
      <div className="h-64 w-64 rounded-full bg-gradient-to-tr from-emerald-500/20 via-emerald-400/10 to-sky-400/15 blur-2xl" />
    </div>
  );

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative flex min-h-screen w-full items-center overflow-x-clip pb-14 pt-28 lg:pb-16 lg:pt-28"
    >
      <div aria-hidden="true" className="hero-radial-glow pointer-events-none absolute inset-0" />

      <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 overflow-visible px-4 sm:px-8 lg:grid-cols-12">
        {/* Left Column: Headline + Opposite Borderless Medallion + Quick-Connect Bar */}
        <div className="relative min-w-0 overflow-visible lg:col-span-7">
          <div className="relative flex flex-col gap-5 overflow-visible sm:flex-row sm:items-center sm:justify-between">
            {/* Borderless Medallion: Highest z-index (z-50) so popover is always above headline & header */}
            <div className="hero-fade relative z-50 sm:order-2">
              <IdentityMedallion data={data} />
            </div>

            <div className="relative z-10 min-w-0 flex-1 sm:order-1">
              <p className="inline-flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--accent)] sm:text-xs sm:tracking-[0.2em]">
                <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-[var(--accent)]" />
                <span>
                  {statusLabel}
                  {location ? ` · ${location}` : ""}
                </span>
              </p>

              <h1 className="mt-3 break-normal font-display text-[2.1rem] font-extrabold uppercase leading-[0.98] tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-[2.65rem] xl:text-[3.25rem]">
                <span className="block overflow-hidden">
                  <span className="hero-line block">
                    {data.name.split(" ").map((word, idx, arr) => (
                      <span key={`${word}-${idx}`}>
                        <span className="inline-block whitespace-nowrap">{word}</span>
                        {idx < arr.length - 1 ? " " : ""}
                      </span>
                    ))}
                  </span>
                </span>
              </h1>
            </div>
          </div>

          <div className="relative z-10 mt-6 overflow-hidden">
            <p className="hero-line font-display text-lg font-medium leading-snug tracking-tight text-[var(--text-primary)] sm:text-2xl lg:text-[1.75rem]">
              {data.headline ||
                "Software Engineer building scalable applications, resilient backend systems, and data-driven solutions."}
            </p>
          </div>

          <p className="hero-fade relative z-10 mt-4 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {data.intro}
          </p>

          {/* Streamlined Quick-Connect Bar */}
          <div className="hero-fade relative z-10 mt-7 flex flex-wrap items-center gap-3">
            <div className="glass-panel grid w-full grid-cols-2 gap-2 rounded-2xl p-1.5 backdrop-blur-xl transition-colors duration-300 sm:inline-flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-2">
              {email && (
                <Magnetic strength={0.25} className="w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={onCopyEmail}
                    data-cursor="COPY"
                    className="inline-flex min-h-[34px] w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--text-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--bg-primary)] transition duration-200 hover:-translate-y-0.5 hover:bg-[var(--accent)] hover:text-white sm:w-auto"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy Email</span>
                      </>
                    )}
                  </button>
                </Magnetic>
              )}

              {github && (
                <Magnetic strength={0.25} className="w-full sm:w-auto">
                  <a
                    href={github}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="OPEN ↗"
                    className="inline-flex min-h-[34px] w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)] hover:text-[var(--accent)] sm:w-auto"
                  >
                    <Github className="h-3.5 w-3.5" />
                    <span>GitHub</span>
                  </a>
                </Magnetic>
              )}

              {linkedin && (
                <Magnetic strength={0.25} className="w-full sm:w-auto">
                  <a
                    href={linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="OPEN ↗"
                    className="inline-flex min-h-[34px] w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)] hover:text-[var(--accent)] sm:w-auto"
                  >
                    <Linkedin className="h-3.5 w-3.5" />
                    <span>LinkedIn</span>
                  </a>
                </Magnetic>
              )}

              {leetcode && (
                <Magnetic strength={0.25} className="w-full sm:w-auto">
                  <a
                    href={leetcode}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="OPEN ↗"
                    className="inline-flex min-h-[34px] w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)] hover:text-[var(--accent)] sm:w-auto"
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    <span>LeetCode</span>
                  </a>
                </Magnetic>
              )}
            </div>

            <button
              type="button"
              onClick={onScrollToWork}
              aria-label="Jump to Featured Builds"
              data-cursor="PROJECTS"
              className="hidden h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] sm:inline-flex"
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Right Column: Clean Interactive 3D WebGL Centerpiece */}
        <div
          data-cursor="DRAG 3D"
          aria-label="Interactive 3D system core"
          className="hero-fade relative z-10 flex h-[320px] items-center justify-center sm:h-[400px] lg:col-span-5 lg:h-[520px]"
        >
          <div className="h-full w-full cursor-grab active:cursor-grabbing">
            <WebGLErrorBoundary fallback={coreFallback}>
              <Suspense fallback={coreFallback}>
                <NeuralCoreCanvas
                  scrollProgressRef={scrollProgressRef}
                  theme={theme}
                />
              </Suspense>
            </WebGLErrorBoundary>
          </div>
        </div>
      </div>
    </section>
  );
}
