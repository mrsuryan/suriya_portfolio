import { useState, useEffect, useRef } from "react";

export default function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  const circleRef = useRef(null);

  // SVG Circle properties
  const radius = 22;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    let ticking = false;

    const update = () => {
      const scrolled = window.scrollY;
      setVisible(scrolled > 160);

      if (circleRef.current) {
        const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
        const scrollPct = totalScroll > 0 ? Math.max(0, Math.min(1, scrolled / totalScroll)) : 0;
        const offset = circumference - scrollPct * circumference;
        circleRef.current.style.strokeDashoffset = offset;
      }
      ticking = false;
    };

    const handleScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [circumference]);

  const scrollToTop = () => {
    if (window.lenis) {
      window.lenis.scrollTo(0, { duration: 0.9 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <button
      className={`scroll-to-top ${visible ? "show" : ""}`}
      onClick={scrollToTop}
      aria-label="Scroll to top"
    >
      <svg className="progress-ring" width="50" height="50">
        <circle
          ref={circleRef}
          className="progress-ring-circle"
          stroke="var(--accent-cyan)"
          strokeWidth="2.5"
          strokeDasharray={circumference}
          fill="transparent"
          r={radius}
          cx="25"
          cy="25"
          style={{ transition: "none" }}
        />
      </svg>
      <div className="arrow-icon">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="18 15 12 9 6 15"></polyline>
        </svg>
      </div>
    </button>
  );
}
