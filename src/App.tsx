import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { CommandPalette } from "./components/CommandPalette";
import { CustomCursor } from "./components/CustomCursor";
import { EditorialTimeline } from "./components/EditorialTimeline";
import { FloatingHeader } from "./components/FloatingHeader";
import { FooterCTA } from "./components/FooterCTA";
import { HeroSection } from "./components/HeroSection";
import { MarqueeDivider } from "./components/MarqueeDivider";
import { PinnedShowcase } from "./components/PinnedShowcase";
import { ProjectDeepDiveModal } from "./components/ProjectDeepDiveModal";
import { ResumeModal } from "./components/ResumeModal";
import { TechConstellation } from "./components/TechConstellation";
import { ThemeProvider } from "./context/ThemeContext";
import type { PortfolioData, ProjectItem } from "./types/portfolio";

gsap.registerPlugin(ScrollTrigger);

function PortfolioWorkspace() {
  const [data, setData] = useState<PortfolioData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deepDiveProject, setDeepDiveProject] = useState<ProjectItem | null>(null);
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const lenisRef = useRef<Lenis | null>(null);
  const scrollVelocityRef = useRef<number>(0);
  const scrollProgressRef = useRef<number>(0);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    fetch("data.json")
      .then((res) => {
        if (!res.ok) throw new Error(`Unable to load data.json (${res.status})`);
        return res.json() as Promise<PortfolioData>;
      })
      .then((json) => {
        setData(json);
        document.title = `${json.name} — Software Engineer`;
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Failed to load portfolio data.");
      });
  }, []);

  useEffect(() => {
    if (!data) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });
    lenisRef.current = lenis;

    lenis.on("scroll", (e: { velocity: number; progress: number }) => {
      scrollVelocityRef.current = e.velocity || 0;
      scrollProgressRef.current = e.progress || 0;
      ScrollTrigger.update();
    });

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [data]);

  // Pause Lenis smooth scrolling while any modal/drawer is open
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    const anyModalOpen = isResumeOpen || isCommandOpen || Boolean(deepDiveProject);
    if (anyModalOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [isResumeOpen, isCommandOpen, deepDiveProject]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const navigateToSection = useCallback((sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -20 });
    } else {
      target.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const copyEmail = useCallback(async () => {
    const email = data?.socials?.email || data?.contact?.email;
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(true);
      showToast("Copied email to clipboard");
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      showToast(`Email: ${email}`);
    }
  }, [data, showToast]);

  const downloadResume = useCallback(() => {
    const file = data?.resume?.file || "Shyam_Resume.pdf";
    const a = document.createElement("a");
    a.href = file;
    a.download = "Shyam_Manohar_Gupta_Resume.pdf";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast("Downloading Shyam_Manohar_Gupta_Resume.pdf");
  }, [data, showToast]);

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)] p-6 text-[var(--text-primary)]">
        <div className="surface-card max-w-md rounded-2xl p-6 text-center">
          <h1 className="text-base font-semibold">Unable to load portfolio data</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">{error}</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)]">
        <div className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
          Initializing Workspace...
        </div>
      </div>
    );
  }

  return (
    <div className="editorial-grid relative min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-300">
      <CustomCursor />

      <FloatingHeader
        monogram={data.monogram || "SMG"}
        onNavigate={navigateToSection}
        onOpenCommand={() => setIsCommandOpen(true)}
        onOpenResume={() => setIsResumeOpen(true)}
        onThemeToggled={(next) =>
          showToast(`Switched to ${next === "dark" ? "Dark" : "Light"} mode`)
        }
      />

      <main>
        <HeroSection
          data={data}
          copiedEmail={copiedEmail}
          onCopyEmail={copyEmail}
          onScrollToWork={() => navigateToSection("work")}
          scrollProgressRef={scrollProgressRef}
        />

        <MarqueeDivider
          skills={data.skills}
          velocityRef={scrollVelocityRef}
        />

        <PinnedShowcase
          projects={data.projects}
          onOpenDeepDive={setDeepDiveProject}
        />

        <TechConstellation data={data} />

        <EditorialTimeline data={data} />
      </main>

      <FooterCTA
        data={data}
        copiedEmail={copiedEmail}
        onCopyEmail={copyEmail}
        onOpenResume={() => setIsResumeOpen(true)}
        onDownloadResume={downloadResume}
      />

      <ProjectDeepDiveModal
        project={deepDiveProject}
        githubFallbackUrl={data.socials?.github || data.contact?.github}
        onClose={() => setDeepDiveProject(null)}
      />

      <CommandPalette
        isOpen={isCommandOpen}
        data={data}
        onClose={() => setIsCommandOpen(false)}
        onNavigate={navigateToSection}
        onInspectProject={setDeepDiveProject}
        onCopyEmail={copyEmail}
        onOpenResume={() => setIsResumeOpen(true)}
        onDownloadResume={downloadResume}
        onThemeToggled={(next) =>
          showToast(`Switched to ${next === "dark" ? "Dark" : "Light"} mode`)
        }
      />

      <ResumeModal
        isOpen={isResumeOpen}
        file={data.resume.file}
        onClose={() => setIsResumeOpen(false)}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="glass-panel fixed bottom-5 right-4 z-50 flex items-center gap-2.5 rounded-full px-4 py-2 text-xs font-medium text-[var(--text-primary)] backdrop-blur-xl sm:bottom-6 sm:right-6"
        >
          <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <PortfolioWorkspace />
    </ThemeProvider>
  );
}

export default App;
