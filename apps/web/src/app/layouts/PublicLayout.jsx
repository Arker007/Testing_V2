import { Outlet, useLocation } from "react-router-dom";
import { useEffect, useState, lazy, Suspense } from "react";
import { Navbar, MobileBottomNav, Footer } from "../../features/navigation";

const TimedInquiryModal = lazy(() => import("../../features/inquiries/components/TimedInquiryModal"));

export default function PublicLayout() {
  const { pathname } = useLocation();
  const [mountTimedModal, setMountTimedModal] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  useEffect(() => {
    const activate = () => setMountTimedModal(true);
    window.addEventListener("open-inquiry-modal", activate, { once: true });

    let idleId = null;
    let timerId = null;
    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(activate, { timeout: 3500 });
    } else {
      timerId = window.setTimeout(activate, 3000);
    }

    return () => {
      window.removeEventListener("open-inquiry-modal", activate);
      if (idleId !== null && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
    };
  }, []);

  useEffect(() => {
    const targets = Array.from(
      document.querySelectorAll("#main-content [data-reveal]"),
    );
    if (targets.length === 0) return;

    targets.forEach((el) => el.classList.add("reveal-init"));

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      targets.forEach((el) => el.classList.add("reveal-in"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("reveal-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: "0px 0px -24px 0px" },
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <>
      <a
        href="#main-content"
        style={{
          position: "absolute",
          top: "-100%",
          left: "1rem",
          background: "var(--brand)",
          color: "var(--white)",
          padding: "0.5rem 1rem",
          borderRadius: "0 0 0.5rem 0.5rem",
          fontWeight: 700,
          zIndex: 9999,
          transition: "top 0.2s",
        }}
        onFocus={(e) => {
          e.currentTarget.style.top = "0";
        }}
        onBlur={(e) => {
          e.currentTarget.style.top = "-100%";
        }}
      >
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content">
        <Outlet />
      </main>
      <Footer />
      <MobileBottomNav />
      {mountTimedModal && (
        <Suspense fallback={null}>
          <TimedInquiryModal />
        </Suspense>
      )}
    </>
  );
}
