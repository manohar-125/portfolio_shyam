import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Check, Code2, Copy, Download, Github, Linkedin } from "lucide-react";
import type { PortfolioData } from "../types/portfolio";
import { Magnetic } from "./MagneticButton";

gsap.registerPlugin(ScrollTrigger);

interface FooterCTAProps {
  data: PortfolioData;
  copiedEmail: boolean;
  onCopyEmail: () => void;
  onOpenResume: () => void;
  onDownloadResume: () => void;
}

export function FooterCTA({
  data,
  copiedEmail,
  onCopyEmail,
  onOpenResume,
  onDownloadResume
}: FooterCTAProps) {
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.from(".footer-reveal", {
        yPercent: 105,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: "power4.out",
        scrollTrigger: {
          trigger: footerRef.current,
          start: "top 82%",
          once: true
        }
      });
    }, footerRef);

    return () => ctx.revert();
  }, []);

  const email = data.socials?.email || data.contact?.email;
  const github = data.socials?.github || data.contact?.github;
  const linkedin = data.socials?.linkedin || data.contact?.linkedin;
  const leetcode = data.socials?.leetcode || data.contact?.leetcode;

  return (
    <footer
      id="contact"
      ref={footerRef}
      className="relative border-t border-[var(--border-subtle)] bg-[var(--bg-primary)] py-20 transition-colors duration-300 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
          04 // CONTACT
        </p>

        <h2 className="mt-4 break-words font-display text-4xl font-extrabold uppercase leading-[0.95] tracking-tight text-[var(--text-primary)] sm:text-6xl lg:text-7xl">
          <span className="block overflow-hidden">
            <span className="footer-reveal block">Get in Touch</span>
          </span>
        </h2>

        <p className="mt-6 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
          {data.about}
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          {email && (
            <Magnetic strength={0.28}>
              <button
                type="button"
                onClick={onCopyEmail}
                data-cursor="COPY"
                className="inline-flex min-h-[46px] items-center gap-2.5 rounded-full bg-[var(--text-primary)] px-6 text-xs font-semibold uppercase tracking-wider text-[var(--bg-primary)] transition hover:bg-[var(--accent)] hover:text-white"
              >
                {copiedEmail ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Copied {email}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copy Email</span>
                  </>
                )}
              </button>
            </Magnetic>
          )}

          <Magnetic strength={0.28}>
            <button
              type="button"
              onClick={onOpenResume}
              data-cursor="OPEN ↗"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[var(--accent)] px-6 text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90"
            >
              <span>Resume</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </Magnetic>

          <Magnetic strength={0.28}>
            <button
              type="button"
              onClick={onDownloadResume}
              data-cursor="DOWNLOAD"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-6 text-xs font-semibold uppercase tracking-wider text-[var(--accent)] transition hover:bg-[var(--accent)] hover:text-white"
            >
              <Download className="h-4 w-4" />
              <span>Download PDF</span>
            </button>
          </Magnetic>

          {github && (
            <Magnetic strength={0.28}>
              <a
                href={github}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="OPEN ↗"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-5 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <Github className="h-4 w-4" />
                <span>GitHub</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </Magnetic>
          )}

          {linkedin && (
            <Magnetic strength={0.28}>
              <a
                href={linkedin}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="OPEN ↗"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-5 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <Linkedin className="h-4 w-4" />
                <span>LinkedIn</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </Magnetic>
          )}

          {leetcode && (
            <Magnetic strength={0.28}>
              <a
                href={leetcode}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="OPEN ↗"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-5 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <Code2 className="h-4 w-4" />
                <span>LeetCode</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </Magnetic>
          )}
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-6 font-mono text-[11px] text-[var(--text-muted)]">
          <span>© {new Date().getFullYear()} {data.name}</span>
          <span>{data.contact?.location} · {data.contact?.phone}</span>
        </div>
      </div>
    </footer>
  );
}
