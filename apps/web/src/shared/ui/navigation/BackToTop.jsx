import React, { useState, useEffect, useRef } from "react";
import { Icon } from "@iconify/react";

const RADIUS = 20;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * BackToTop Button Component
 *
 * Smoothly scrolls to the top of the page when clicked.
 * Automatically appears when the user scrolls beyond the specified threshold.
 */
export default function BackToTop({
  threshold = 350,
  className = "",
  showProgress = true,
}) {
  const [isVisible, setIsVisible] = useState(false);
  const circleRef = useRef(null);
  const maxScrollRef = useRef(0);

  useEffect(() => {
    const measureMaxScroll = () => {
      maxScrollRef.current = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
    };

    const syncScrollState = () => {
      const currentScrollY = window.scrollY || document.documentElement.scrollTop;
      const shouldShow = currentScrollY > threshold;
      setIsVisible((prev) => (prev !== shouldShow ? shouldShow : prev));

      if (circleRef.current) {
        const totalHeight = maxScrollRef.current;
        const ratio = totalHeight > 0 ? Math.min(1, Math.max(0, currentScrollY / totalHeight)) : 0;
        circleRef.current.style.strokeDashoffset = String(
          CIRCUMFERENCE - ratio * CIRCUMFERENCE
        );
      }
    };

    measureMaxScroll();
    syncScrollState();

    let ticking = false;
    const handleScrollThrottled = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(() => {
          syncScrollState();
          ticking = false;
        });
      }
    };

    const handleResize = () => {
      measureMaxScroll();
      syncScrollState();
    };

    let resizeObserver = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(document.documentElement);
    }

    window.addEventListener("scroll", handleScrollThrottled, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScrollThrottled);
      window.removeEventListener("resize", handleResize);
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, [threshold]);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  if (!isVisible) return null;

  return (
    <button
      type="button"
      id="back-to-top-button"
      onClick={scrollToTop}
      className={`fixed z-40 flex items-center justify-center rounded-full bg-white/90 dark:bg-slate-900/90 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700/80 shadow-md hover:shadow-xl hover:scale-105 hover:-translate-y-0.5 active:scale-95 backdrop-blur-md transition-[transform,box-shadow,background-color,border-color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] group cursor-pointer bottom-20 right-4 sm:bottom-8 sm:right-8 w-12 h-12 ${className}`}
      aria-label="Back to top"
      title="Back to top"
    >
      {showProgress && (
        <svg
          className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none p-0.5"
          viewBox="0 0 48 48"
          aria-hidden="true"
        >
          <circle
            cx="24"
            cy="24"
            r={RADIUS}
            className="stroke-slate-200/50 dark:stroke-slate-700/50 fill-transparent"
            strokeWidth="2.5"
          />
          <circle
            ref={circleRef}
            cx="24"
            cy="24"
            r={RADIUS}
            className="stroke-[var(--brand)] fill-transparent"
            strokeWidth="2.5"
            strokeLinecap="round"
            style={{
              strokeDasharray: CIRCUMFERENCE,
              strokeDashoffset: CIRCUMFERENCE,
            }}
          />
        </svg>
      )}

      <Icon
        icon="hugeicons:arrow-up-01"
        className="w-5 h-5 text-slate-700 dark:text-slate-200 group-hover:text-[var(--brand)] dark:group-hover:text-[var(--brand)] transition-colors duration-200 relative z-10"
        aria-hidden="true"
      />
    </button>
  );
}

