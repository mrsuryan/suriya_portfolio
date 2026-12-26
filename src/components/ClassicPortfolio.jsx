import { useState, useEffect, useCallback, lazy, Suspense } from "react";
import Lenis from "lenis";
import "../styles/global.css";

// ── Core Components ──
import Preloader from "./Preloader";
import Cursor from "./Cursor";
import Navbar from "./Navbar";
import ScrollToTop from "./ScrollToTop";
import ScrollProgress from "./ScrollProgress";

// ── Sections ──
import Hero from "./sections/Hero";
import About from "./sections/About";
import Skills from "./sections/Skills";
import Experience from "./sections/Experience";
import Projects from "./sections/Projects";
import Contact from "./sections/Contact";
import Footer from "./sections/Footer";

// ── Heavy Components (Lazy) ──
const Particles = lazy(() => import("./Particles"));
const ShootingStars = lazy(() => import("./ShootingStars"));
const MobileBackground = lazy(() => import("./MobileBackground"));
const ProjectModal = lazy(() => import("./sections/ProjectModal"));

import useScrollReveal from "../hooks/useScrollReveal";

/**
 * Preserved Classic 2D Portfolio — used as the accessible / Skip 3D / No-WebGL fallback.
 */
export default function ClassicPortfolio({ onEnter3D, canEnter3D = true }) {
  const [activeNav, setActiveNav] = useState("home");
  const [sent, setSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [siteReady, setSiteReady] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "dark");
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      localStorage.setItem("theme", next);
      return next;
    });
  }, []);

  useEffect(() => {
    document.body.className = theme === "light" ? "light-theme" : "";
  }, [theme]);

  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = "hidden";
      window.lenis?.stop();
    } else {
      document.body.style.overflow = "";
      window.lenis?.start();
    }
    return () => {
      document.body.style.overflow = "";
      window.lenis?.start();
    };
  }, [isModalOpen]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (isMobile || prefersReducedMotion) {
      document.documentElement.style.scrollBehavior = prefersReducedMotion ? "auto" : "smooth";
      return;
    }

    document.documentElement.style.scrollBehavior = "auto";

    const lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 0.95,
      orientation: "vertical",
      gestureOrientation: "vertical",
    });

    window.lenis = lenis;

    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }

    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      window.lenis = null;
      document.documentElement.style.scrollBehavior = "smooth";
    };
  }, [isMobile]);

  useScrollReveal();

  const handleFormSubmit = useCallback(async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(event.target);
    const object = Object.fromEntries(formData);
    const json = JSON.stringify(object);

    try {
      const response = await fetch("https://formspree.io/f/mgonjndk", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: json,
      });
      const data = await response.json();
      if (response.ok || data.ok) {
        setSent(true);
      } else {
        alert(data.error || "Something went wrong. Please try again.");
      }
    } catch {
      alert("Network error. Please try again.");
    }
    setIsSubmitting(false);
  }, []);

  const navTo = useCallback((id) => {
    setActiveNav(id);
    if (window.lenis) {
      window.lenis.scrollTo(`#${id}`, { offset: -72, duration: 1.0 });
    } else {
      const el = document.getElementById(id);
      if (el) {
        const offset = 72;
        const top = el.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top, behavior: "smooth" });
      }
    }
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    const ids = ["home", "about", "skills", "experience", "projects", "contact"];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveNav(entry.target.id);
        });
      },
      { root: null, rootMargin: "-20% 0px -70% 0px", threshold: 0 }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="main-wrapper" style={{ overflowX: "hidden", position: "relative", background: "transparent", zIndex: 1 }}>
      <ScrollProgress />
      <Preloader
        onFinish={() => {
          setSiteReady(true);
          setTimeout(() => window.scrollTo(0, 0), 0);
        }}
      />
      <ScrollToTop />

      {canEnter3D && (
        <button
          type="button"
          onClick={onEnter3D}
          style={{
            position: "fixed",
            left: "20px",
            bottom: "22px",
            zIndex: 2500,
            padding: "10px 16px",
            borderRadius: "999px",
            border: "1px solid rgba(212, 175, 122, 0.7)",
            background: "rgba(10, 14, 20, 0.85)",
            color: "#f7dfc0",
            fontFamily: "Sora, sans-serif",
            fontSize: "0.78rem",
            fontWeight: 700,
            cursor: "pointer",
            backdropFilter: "blur(10px)",
          }}
        >
          Enter 3D Home
        </button>
      )}

      <Suspense fallback={null}>
        {!isMobile && !isModalOpen && <ShootingStars />}
        {!isMobile && !isModalOpen && <Particles />}
        {!isModalOpen && <MobileBackground />}
      </Suspense>

      <Cursor />
      <Navbar activeNav={activeNav} navTo={navTo} theme={theme} toggleTheme={toggleTheme} />

      <div
        className={`site-container ${siteReady ? "is-revealed" : ""}`}
        style={{
          overflowX: "hidden",
          visibility: isModalOpen ? "hidden" : "visible",
          pointerEvents: isModalOpen ? "none" : "all",
        }}
      >
        <Hero navTo={navTo} />
        <About navTo={navTo} />
        <Skills />
        <Experience />
        <Projects setSelectedProject={setSelectedProject} setIsModalOpen={setIsModalOpen} />
        <Contact sent={sent} isSubmitting={isSubmitting} handleFormSubmit={handleFormSubmit} />
        <Footer navTo={navTo} />
      </div>

      <Suspense fallback={null}>
        <ProjectModal
          selectedProject={selectedProject}
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
        />
      </Suspense>
    </div>
  );
}
