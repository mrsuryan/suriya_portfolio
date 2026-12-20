import { useEffect } from "react";

/**
 * Minimal, GPU-composited scroll reveal hook.
 * Watches: .rev, .revl, .revr, .tl-node, .reveal, .rev-left, .rev-right, .rev-scale, .rev-blur
 * Supports data-delay="0.1" (clamped gently for a crisp, unhurried feel)
 * and cleans up observers & inline transition delays properly.
 */
export default function useScrollReveal() {
  useEffect(() => {
    const SELECTOR = ".rev, .revl, .revr, .tl-node, .reveal, .rev-left, .rev-right, .rev-scale, .rev-blur";
    const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.innerWidth <= 768;

    const targets = document.querySelectorAll(SELECTOR);

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      targets.forEach((t) => t.classList.add("in"));
      return;
    }

    const timers = new Set();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const rawDelay = parseFloat(el.dataset.delay || "0");
          // Keep staggers subtle and quick (max 0.28s desktop, 0.14s mobile)
          const delay = Number.isFinite(rawDelay)
            ? Math.min(rawDelay * (isMobile ? 0.45 : 0.7), isMobile ? 0.14 : 0.28)
            : 0;

          el.style.transitionDelay = `${delay.toFixed(2)}s`;
          el.classList.add("in");
          observer.unobserve(el);

          // Remove inline delay after reveal finishes so hover transitions respond immediately
          const cleanupId = window.setTimeout(() => {
            el.style.transitionDelay = "";
            timers.delete(cleanupId);
          }, (delay + 0.75) * 1000);
          timers.add(cleanupId);
        });
      },
      {
        threshold: isMobile ? 0.04 : 0.1,
        rootMargin: isMobile ? "0px 0px -24px 0px" : "0px 0px -48px 0px",
      }
    );

    targets.forEach((t) => observer.observe(t));

    // Re-scan once for any elements mounted right after initial effect
    const rescanId = window.setTimeout(() => {
      document.querySelectorAll(SELECTOR).forEach((t) => {
        if (!t.classList.contains("in")) observer.observe(t);
      });
    }, 250);

    return () => {
      window.clearTimeout(rescanId);
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
      observer.disconnect();
    };
  }, []);
}
