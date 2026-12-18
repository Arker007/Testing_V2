import { useEffect, useRef } from "react";
import { useSite } from "../../context/SiteContext";

export default function ScrollProgressBar() {
  const containerRef = useRef(null);
  const barRef = useRef(null);
  const maxScrollRef = useRef(0);
  const siteCtx = useSite();
  const mobileMenuOpen = Boolean(siteCtx?.mobileMenuOpen);
  const mobileOpenRef = useRef(mobileMenuOpen);
  mobileOpenRef.current = mobileMenuOpen;

  useEffect(() => {
    const measureMaxScroll = () => {
      maxScrollRef.current = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
    };

    const applyProgress = () => {
      const container = containerRef.current;
      const bar = barRef.current;
      if (!container || !bar) return;

      const maxScroll = maxScrollRef.current;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;

      bar.style.transform = `scaleX(${ratio})`;
      container.style.opacity = mobileOpenRef.current || ratio <= 0 ? "0" : "1";
    };

    measureMaxScroll();
    applyProgress();

    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(() => {
          applyProgress();
          ticking = false;
        });
      }
    };

    const handleResize = () => {
      measureMaxScroll();
      applyProgress();
    };

    let resizeObserver = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(document.documentElement);
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    if (mobileMenuOpen) {
      container.style.opacity = "0";
    } else {
      const maxScroll = maxScrollRef.current;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      container.style.opacity = ratio <= 0 ? "0" : "1";
    }
  }, [mobileMenuOpen]);

  return (
    <div
      ref={containerRef}
      id="scroll-progress-container"
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        width: "100%",
        height: "3px",
        backgroundColor: "transparent",
        zIndex: 9998,
        pointerEvents: "none",
        opacity: 0,
        transition: "opacity 0.15s ease",
      }}
    >
      <div
        ref={barRef}
        id="scroll-progress-bar"
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: "var(--brand-primary)",
          boxShadow: "0 0 8px rgba(107, 191, 84, 0.4)",
          transform: "scaleX(0)",
          transformOrigin: "left center",
          willChange: "transform",
        }}
      />
    </div>
  );
}

