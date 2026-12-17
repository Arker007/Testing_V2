import { useState, useEffect, useCallback } from "react";
import { api } from "@/shared/api";
import { SECTION_TOGGLE_KEYS } from "../constants/siteContent.constants";
import { ContentService } from "../services/content.service";

export function useSiteContent() {
  const [tab, setTab] = useState("company");
  const [activeSub, setActiveSub] = useState("Business Info");
  const [company, setCompany] = useState({});
  const [cms, setCms] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [searchFieldQuery, setSearchFieldQuery] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [selectSearchQuery, setSelectSearchQuery] = useState("");
  const [activeFilterTab, setActiveFilterTab] = useState("All");

  useEffect(() => {
    Promise.all([
      ContentService.getCompany().catch(() => ({})),
      ContentService.getAll().catch(() => ({})),
    ])
      .then(([co, cm]) => {
        setCompany(co || {});
        const flat = {};
        Object.entries(cm || {}).forEach(([k, v]) => {
          flat[k] = typeof v === "object" && v !== null ? v.value : v;
        });
        setCms(flat);
      })
      .finally(() => setLoading(false));
  }, []);

  const executePost = useCallback(async (url, data) => {
    setSaving(true);
    try {
      const normalizedPath = url.startsWith("/api/") ? url.slice(4) : url;
      await api.post(normalizedPath, data);
      setSaving(false);
      setSaved(true);
      setToastMessage("Content settings updated successfully!");
      setShowToast(true);
      setTimeout(() => {
        setSaved(false);
        setShowToast(false);
      }, 3000);
    } catch (err) {
      setSaving(false);
      setToastMessage(err?.message || "Failed to save changes.");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    }
  }, []);

  const uploadLogo = useCallback(async (file, key) => {
    if (!file) return;
    try {
      const data = await ContentService.uploadImage(file);
      if (data?.images?.[0]) {
        setCompany((p) => ({ ...p, [key]: data.images[0] }));
        setToastMessage("Image uploaded successfully.");
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
      }
    } catch (err) {
      setToastMessage(err?.message || "Failed to upload image.");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    }
  }, []);

  const getSectionToggleKey = useCallback((sectionName) => SECTION_TOGGLE_KEYS[sectionName] || null, []);

  const handleToggleSection = useCallback((sectionName) => {
    const key = getSectionToggleKey(sectionName);
    if (!key) return;
    setCms((prev) => {
      const isCurrentlyOn = prev[key] !== "0";
      return { ...prev, [key]: isCurrentlyOn ? "0" : "1" };
    });
  }, [getSectionToggleKey]);

  return {
    tab, setTab,
    activeSub, setActiveSub,
    company, setCompany,
    cms, setCms,
    loading, saving, saved,
    searchFieldQuery, setSearchFieldQuery,
    showToast, setShowToast,
    toastMessage,
    selectSearchQuery, setSelectSearchQuery,
    activeFilterTab, setActiveFilterTab,
    executePost, uploadLogo,
    getSectionToggleKey, handleToggleSection,
  };
}
