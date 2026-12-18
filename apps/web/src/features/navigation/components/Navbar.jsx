import React, { useState, useEffect, useRef } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import { useSite, useSiteUI } from "../../../shared/context/SiteContext";
import { QuoteButton, ScrollProgressBar, PWAInstallButton } from "@/shared/ui";
import MegaMenu from "./MegaMenu";
import MobileNavDrawer from "./MobileNavDrawer";
import NavbarSearch from "./NavbarSearch";
import styles from "../styles/navbar.module.css";
import { ProductService } from "@/features/products";
import { CategoryService } from "@/features/categories";

const ROUTE_PREFETCHERS = {
  "/products": () => import("../../../pages/Products"),
  "/manufacturing": () => import("../../../pages/Manufacturing"),
  "/sustainability": () => import("../../../pages/Sustainability"),
  "/about": () => import("../../../pages/About"),
  "/contact": () => import("../../../pages/Contact"),
};

const prefetchedRoutes = new Set();
function prefetchRoute(path) {
  if (prefetchedRoutes.has(path)) return;
  const loader = ROUTE_PREFETCHERS[path];
  if (loader) {
    prefetchedRoutes.add(path);
    loader().catch(() => prefetchedRoutes.delete(path));
  }
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const productsLoadedRef = useRef(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { co, cms } = useSite();
  const { mobileMenuOpen: open, setMobileMenuOpen: setOpen } = useSiteUI();
  const isPageVisible = (key) => cms?.[key] !== "0";
  const headerRef = useRef(null);
  const navRef = useRef(null);
  const lastHeaderHeightRef = useRef(0);

  useEffect(() => {
    const target = navRef.current;
    if (!target) return;

    const updateHeaderHeight = (entries) => {
      const el = navRef.current;
      const rawHeight = entries?.[0]?.contentRect?.height || el?.offsetHeight;
      if (rawHeight && rawHeight > 0) {
        const rounded = Math.round(rawHeight);
        if (rounded < 150 && rounded !== lastHeaderHeightRef.current) {
          lastHeaderHeightRef.current = rounded;
          document.documentElement.style.setProperty("--header-height", `${rounded}px`);
        }
      }
    };

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(updateHeaderHeight);
      observer.observe(target);
      return () => observer.disconnect();
    } else {
      updateHeaderHeight();
      window.addEventListener("resize", updateHeaderHeight, { passive: true });
      return () => window.removeEventListener("resize", updateHeaderHeight);
    }
  }, []);

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("theme") || "light";
  });

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("theme", theme);

    const handleStorage = (e) => {
      if (e.key === "theme" && e.newValue && e.newValue !== theme) {
        setTheme(e.newValue);
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [theme]);

  const isProductsActive =
    pathname.startsWith("/products") || pathname.startsWith("/product");

  useEffect(() => {
    let active = true;
    const hasPrefetchedProducts = Boolean(
      typeof window !== "undefined" && window.__prefetch?.products
    );

    // Load categories immediately via cached service (adopts window.__prefetch.categories once)
    CategoryService.getAll()
      .then((cd) => {
        if (active && cd?.categories && Array.isArray(cd.categories)) {
          setCategories(cd.categories);
        }
      })
      .catch(() => {});

    const loadProductsForNav = () => {
      if (productsLoadedRef.current) return;
      productsLoadedRef.current = true;
      ProductService.getProducts()
        .then((pd) => {
          if (active && pd?.products && Array.isArray(pd.products)) {
            setProducts(pd.products);
          }
        })
        .catch(() => {});
    };

    if (hasPrefetchedProducts) {
      loadProductsForNav();
      return () => {
        active = false;
      };
    }

    let idleHandle = null;
    let timerHandle = null;
    if (typeof window.requestIdleCallback === "function") {
      idleHandle = window.requestIdleCallback(loadProductsForNav, { timeout: 2000 });
    } else {
      timerHandle = window.setTimeout(loadProductsForNav, 1200);
    }

    return () => {
      active = false;
      if (idleHandle !== null && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleHandle);
      }
      if (timerHandle !== null) {
        window.clearTimeout(timerHandle);
      }
    };
  }, []);

  useEffect(() => {
    if ((isSearchExpanded || open) && !productsLoadedRef.current) {
      productsLoadedRef.current = true;
      ProductService.getProducts()
        .then((pd) => {
          if (pd?.products && Array.isArray(pd.products)) {
            setProducts(pd.products);
          }
        })
        .catch(() => {});
    }
  }, [isSearchExpanded, open]);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const isScrolled = window.scrollY > 40;
          setScrolled((prev) => (prev !== isScrolled ? isScrolled : prev));
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setIsSearchExpanded(false);
    setScrolled(window.scrollY > 40);
  }, [pathname, setOpen]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setIsSearchExpanded(false);
      setOpen(false);
    }
  };

  return (
    <>
      <header
        ref={headerRef}
        className={`${styles.headerContainer} ${scrolled ? styles.headerScrolled : ""} ${open ? styles.headerMenuOpen : ""}`}
      >
        <div ref={navRef} className={`${styles.nav} ${scrolled ? styles.navShrink : ""}`}>
          <div className={styles.inner}>
            {/* Logo */}
            <div className={styles.logoWrapper}>
              <Link to="/" className={styles.logo}>
                {co("logo") && !logoError ? (
                  <img
                    src={co("logo")}
                    alt={co("name", "VISHAL ENTERPRISE")}
                    className={styles.logoImg}
                    onError={() => setLogoError(true)}
                    width="40"
                    height="40"
                  />
                ) : (
                  <div className={styles.logoIcon}>
                    {co("name", "VISHAL ENTERPRISE").charAt(0).toUpperCase()}
                  </div>
                )}
                <div className={styles.logoTextGroup}>
                  <span className={styles.logoNameLine1}>
                    {co("name", "VISHAL ENTERPRISE").trim().split(/\s+/)[0] || "VISHAL"}
                  </span>
                  <span className={styles.logoNameLine2}>
                    {co("name", "VISHAL ENTERPRISE").trim().split(/\s+/).slice(1).join(" ") || "ENTERPRISE"}
                  </span>
                </div>
              </Link>
            </div>

            {/* Navigation Links */}
            <nav
              className={`${styles.links} ${isSearchExpanded ? styles.linksHidden : ""}`}
              aria-label="Main navigation"
            >
              {isPageVisible("nav_show_home") && (
                <NavLink
                  to="/"
                  end
                  onMouseEnter={() => prefetchRoute("/")}
                  onFocus={() => prefetchRoute("/")}
                  className={({ isActive }) =>
                    isActive ? `${styles.link} ${styles.linkActive}` : styles.link
                  }
                >
                  Home
                </NavLink>
              )}

              {isPageVisible("nav_show_products") && (
                <div onMouseEnter={() => prefetchRoute("/products")} onFocus={() => prefetchRoute("/products")}>
                  <MegaMenu
                    categories={categories}
                    products={products}
                    isProductsActive={isProductsActive}
                  />
                </div>
              )}

              {isPageVisible("nav_show_manufacturing") && (
                <NavLink
                  to="/manufacturing"
                  onMouseEnter={() => prefetchRoute("/manufacturing")}
                  onFocus={() => prefetchRoute("/manufacturing")}
                  className={({ isActive }) =>
                    isActive ? `${styles.link} ${styles.linkActive}` : styles.link
                  }
                >
                  Manufacturing
                </NavLink>
              )}

              {isPageVisible("nav_show_sustainability") && (
                <NavLink
                  to="/sustainability"
                  onMouseEnter={() => prefetchRoute("/sustainability")}
                  onFocus={() => prefetchRoute("/sustainability")}
                  className={({ isActive }) =>
                    isActive ? `${styles.link} ${styles.linkActive}` : styles.link
                  }
                >
                  Sustainability
                </NavLink>
              )}

              {isPageVisible("nav_show_about") && (
                <NavLink
                  to="/about"
                  onMouseEnter={() => prefetchRoute("/about")}
                  onFocus={() => prefetchRoute("/about")}
                  className={({ isActive }) =>
                    isActive ? `${styles.link} ${styles.linkActive}` : styles.link
                  }
                >
                  About
                </NavLink>
              )}

              {isPageVisible("nav_show_contact") && (
                <NavLink
                  to="/contact"
                  onMouseEnter={() => prefetchRoute("/contact")}
                  onFocus={() => prefetchRoute("/contact")}
                  className={({ isActive }) =>
                    isActive ? `${styles.link} ${styles.linkActive}` : styles.link
                  }
                >
                  Contact
                </NavLink>
              )}
            </nav>

            {/* Action slots & Hamburger */}
            <div className={`${styles.actions} ${isSearchExpanded ? styles.actionsExpanded : ""}`}>
              <NavbarSearch
                products={products}
                categories={categories}
                isExpanded={isSearchExpanded}
                onExpandChange={setIsSearchExpanded}
                onSearchSubmit={() => {
                  setIsSearchExpanded(false);
                  setOpen(false);
                }}
              />

              <PWAInstallButton compact className="hidden sm:inline-flex" />

              <button
                type="button"
                className={`${styles.themeToggle} transition-transform duration-150 hover:scale-110 active:scale-90`}
                onClick={toggleTheme}
                aria-label="Toggle dark mode"
                title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              >
                <span className="inline-flex items-center justify-center transition-transform duration-150">
                  {theme === "dark" ? (
                    <Icon icon="hugeicons:sun-01" className="w-5 h-5" />
                  ) : (
                    <Icon icon="hugeicons:moon-02" className="w-5 h-5" />
                  )}
                </span>
              </button>

              <div className={styles.headerQuoteBtnWrap}>
                <QuoteButton
                  to="/contact?quote=1"
                  text="Request a Quote"
                />
              </div>

              <button
                type="button"
                className={`${styles.mobileMenuBtn} transition-transform duration-150 hover:scale-110 active:scale-90`}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setOpen((prev) => !prev);
                }}
                aria-label={open ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={open}
              >
                <span className="inline-flex items-center justify-center transition-transform duration-200">
                  {open ? (
                    <Icon icon="hugeicons:cancel-circle" className="w-6 h-6 pointer-events-none" />
                  ) : (
                    <Icon icon="hugeicons:menu-01" className="w-6 h-6 pointer-events-none" />
                  )}
                </span>
              </button>
            </div>
          </div>
        </div>
        <ScrollProgressBar />
      </header>

      <MobileNavDrawer
        open={open}
        setOpen={setOpen}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        handleSearch={handleSearch}
        isProductsActive={isProductsActive}
        mobileProductsOpen={mobileProductsOpen}
        setMobileProductsOpen={setMobileProductsOpen}
        categories={categories}
        products={products}
      />
    </>
  );
}
