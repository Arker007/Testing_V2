import React, { useEffect, useState } from "react";
import { useNavigate, Outlet, useLocation } from "react-router-dom";
import { Icon } from "@iconify/react";
import { useSite } from "@/shared/context/SiteContext";
import { AuthService } from "@/features/auth";
import { InquiryService } from "@/features/inquiries";
import styles from "../styles/AdminLayout.module.css";
import AdminSidebar from "./AdminSidebar";
import AdminTopBar from "./AdminTopBar";
import AdminCommandPalette from "./AdminCommandPalette";

const MOBILE_BREAKPOINT = 1024;

function formatTimeAgo(dateStr) {
  if (!dateStr) return "";
  const ms = Date.now() - new Date(dateStr).getTime();
  if (Number.isNaN(ms)) return "";
  const mins = Math.max(0, Math.floor(ms / 60000));
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth > MOBILE_BREAKPOINT : true
  );
  const [headerActions, setHeaderActions] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showSearchCmd, setShowSearchCmd] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);

  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { co } = useSite();

  useEffect(() => {
    let active = true;

    const verifySession = async () => {
      try {
        const res = await AuthService.me();
        if (!active) return;
        if (!res?.user) {
          navigate("/admin/login", { replace: true });
          return;
        }
        const inquiryRes = await InquiryService.getAll({ limit: 5 }).catch(() => ({ inquiries: [] }));
        if (!active) return;
        const recent = Array.isArray(inquiryRes) ? inquiryRes : inquiryRes?.inquiries || [];
        const items = recent.slice(0, 5).map((inq) => ({
          id: `${inq.source || "inquiry"}-${inq.id}`,
          title: inq.source === "product_inquiry" ? "Product Quote Request" : "Client Inquiry",
          body: `${inq.name || "Visitor"}: ${(inq.message || "").slice(0, 80)}${(inq.message || "").length > 80 ? "..." : ""}`,
          time: formatTimeAgo(inq.created_at),
          type: "inquiry",
          read: false,
        }));
        setNotifications(items);
        setUnreadCount(items.length);
      } catch {
        if (active) {
          navigate("/admin/login", { replace: true });
        }
      } finally {
        if (active) {
          setCheckingAuth(false);
        }
      }
    };

    verifySession();

    const handleUnauthorized = () => {
      navigate("/admin/login", { replace: true });
    };
    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => {
      active = false;
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
    };
  }, [navigate]);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth <= MOBILE_BREAKPOINT) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setShowSearchCmd((prev) => !prev);
      }
      if (e.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
        e.preventDefault();
        setShowSearchCmd(true);
      }
      if (e.key === "Escape") {
        setShowNotifDropdown(false);
        if (window.innerWidth <= MOBILE_BREAKPOINT) {
          setSidebarOpen(false);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const logout = async () => {
    try {
      await AuthService.logout();
    } catch {
      // Redirect even if cookie clear request already expired
    }
    navigate("/admin/login", { replace: true });
  };

  if (checkingAuth) {
    return (
      <div className={styles.loadingScreen}>
        <Icon icon="hugeicons:recycle-01" flip="horizontal" className="w-5 h-5 animate-spin inline mr-2" /> Verifying Authentication...
      </div>
    );
  }

  const isMobile = typeof window !== "undefined" && window.innerWidth <= MOBILE_BREAKPOINT;

  const pageTitle =
    pathname === "/admin/dashboard"
      ? "Overview Dashboard"
      : pathname === "/admin/products"
      ? "Product Inventory"
      : pathname === "/admin/categories"
      ? "Categories Manager"
      : pathname === "/admin/inquiries"
      ? "Lead Inquiries"
      : pathname === "/admin/content"
      ? "CMS Content Management"
      : pathname === "/admin/catalog"
      ? "Interactive Catalog Builder"
      : pathname === "/admin/settings"
      ? "Account Settings"
      : "Admin Portal";

  const pageCrumb = pathname.split("/").filter(Boolean).slice(-1)[0] || "admin";
  const todayLabel = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  return (
    <div className={styles.shell}>
      {isMobile && sidebarOpen && (
        <button
          type="button"
          className={styles.backdrop}
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        />
      )}

      <AdminSidebar
        sidebarOpen={sidebarOpen}
        co={co}
        logout={logout}
        pathname={pathname}
      />

      <main className={`${styles.main} ${!sidebarOpen ? styles.mainCollapsed : ""}`}>
        <AdminTopBar
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          pageTitle={pageTitle}
          pageCrumb={pageCrumb}
          todayLabel={todayLabel}
          setShowSearchCmd={setShowSearchCmd}
          headerActions={headerActions}
          showNotifDropdown={showNotifDropdown}
          setShowNotifDropdown={setShowNotifDropdown}
          unreadCount={unreadCount}
          setUnreadCount={setUnreadCount}
          notifications={notifications}
          setNotifications={setNotifications}
          navigate={navigate}
        />

        <AdminCommandPalette
          showSearchCmd={showSearchCmd}
          setShowSearchCmd={setShowSearchCmd}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          navigate={navigate}
        />

        <div className={styles.content}>
          <Outlet context={{ setHeaderActions }} />
        </div>
      </main>
    </div>
  );
}
