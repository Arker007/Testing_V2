import React, { useState, useMemo, useEffect, useDeferredValue, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { Icon } from "@iconify/react";
import useDocumentTitle from "../../../../shared/hooks/useDocumentTitle";
import { useProducts } from "../../hooks/useProducts";
import ProductsHero from "./ProductsHero";
import MobileCategoryBar from "../filters/MobileCategoryBar";
import ProductSearchHeader from "../search/ProductSearchHeader";
import ProductFilterSidebar from "../filters/ProductFilterSidebar";
import ProductGridCard from "../cards/ProductGridCard";
import ProductListItemCard from "../cards/ProductListItemCard";
import ProductGridSkeletonCard from "../cards/ProductGridSkeletonCard";
import ProductListSkeletonCard from "../cards/ProductListSkeletonCard";
import QuickViewModal from "../quick-view/QuickViewModal";
import ProcurementAdvantage from "./ProcurementAdvantage";
import ProcurementCtaBand from "./ProcurementCtaBand";
import { BackToTop, Pagination, Button, Divider } from "../../../../shared/ui";
import InquiryModal from "@/features/inquiries/components/InquiryModal";
import { applicationOptions } from "../../constants";
import {
  getImg,
  getStaticLoadKg,
  getDynamicLoadKg,
  getRackLoadKg,
  getDimensionsStr,
  getHeadline,
} from "../../utils";
import styles from "../../products.module.css";

function matchesDimension(productDim, filterDim) {
  if (!productDim) return false;
  const cleanP = String(productDim).replace(/,/g, "").toLowerCase();
  const cleanF = String(filterDim).replace(/,/g, "").toLowerCase();
  if (cleanP.includes(cleanF)) return true;
  const numsP = cleanP.match(/\d+(?:\.\d+)?/g) || [];
  const numsF = cleanF.match(/\d+(?:\.\d+)?/g) || [];
  if (numsF.length >= 2 && numsP.length >= 2) {
    const f1 = Number(numsF[0]);
    const f2 = Number(numsF[1]);
    const p1 = Number(numsP[0]);
    const p2 = Number(numsP[1]);
    return (
      (Math.abs(p1 - f1) < 25 && Math.abs(p2 - f2) < 25) ||
      (Math.abs(p1 - f2) < 25 && Math.abs(p2 - f1) < 25)
    );
  }
  return false;
}

function buildProductIndexEntry(p) {
  if (!p) return null;
  const nameLower = String(p.name || p.title || "").toLowerCase();
  const descLower = String(p.description || "").toLowerCase();
  const skuLower = String(p.sku || "").toLowerCase();
  const catLower = String(p.category || "").toLowerCase().trim();
  const catIdLower = String(p.category_id || "").toLowerCase().trim();
  const catSlugLower = String(p.category_slug || "").toLowerCase().trim();
  const catNameLower = String(p.category_name || p.category || "").toLowerCase().trim();

  const specsText = p.specifications
    ? typeof p.specifications === "object"
      ? Object.values(p.specifications).join(" ")
      : String(p.specifications)
    : "";
  const featuresText = Array.isArray(p.features)
    ? p.features.join(" ")
    : String(p.features || "");

  const attrSearchText = [
    nameLower,
    p.type,
    descLower,
    p.applications,
    p.technical_blurb,
    featuresText,
    specsText,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const catSearchText = [
    catLower,
    catNameLower,
    nameLower,
    p.type,
    descLower,
    p.applications,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const customText = [catLower, nameLower, p.customization, descLower]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return {
    product: p,
    nameLower,
    descLower,
    skuLower,
    catLower,
    catIdLower,
    catSlugLower,
    catNameLower,
    attrSearchText,
    catSearchText,
    staticLoad: getStaticLoadKg(p),
    dynamicLoad: getDynamicLoadKg(p),
    rackLoad: getRackLoadKg(p),
    dimensionsStr: getDimensionsStr(p),
    isCustomCapable:
      customText.includes("custom") ||
      customText.includes("bespoke") ||
      Boolean(p.customization),
  };
}

function matchesIndexedAttribute(entry, attr) {
  const text = entry.attrSearchText;
  const lowerAttr = attr.toLowerCase();
  if (lowerAttr === "nestable") {
    return text.includes("nestable") || text.includes("nest") || text.includes("stackable");
  }
  if (lowerAttr === "stackable pallets") {
    return (text.includes("stackable") || text.includes("pallet")) && !text.includes("non-stackable");
  }
  if (lowerAttr === "stackable loads") {
    return text.includes("stackable") || text.includes("load") || entry.staticLoad >= 1000;
  }
  if (lowerAttr === "rackable") {
    return text.includes("rackable") || text.includes("racking") || text.includes("high-bay") || entry.rackLoad > 0;
  }
  return text.includes(lowerAttr);
}

function matchesIndexedCategory(entry, catIdentifier) {
  if (!entry || !catIdentifier) return false;
  const target = String(catIdentifier).toLowerCase().trim();

  if (entry.catLower && entry.catLower === target) return true;
  if (entry.catIdLower && entry.catIdLower === target) return true;
  if (entry.catSlugLower && entry.catSlugLower === target) return true;

  const pCatName = entry.catNameLower;
  if (pCatName && (pCatName === target || pCatName.includes(target) || target.includes(pCatName))) {
    return true;
  }

  const text = entry.catSearchText;
  if (target === "closed loop") {
    return (
      text.includes("closed loop") ||
      text.includes("reusable") ||
      text.includes("circular") ||
      text.includes("heavy-duty") ||
      text.includes("pallet") ||
      text.includes("lumber")
    );
  }
  if (target === "lightweight & export-ready" || target.includes("export")) {
    return (
      text.includes("export") ||
      text.includes("ispm") ||
      text.includes("lightweight") ||
      text.includes("shipping") ||
      text.includes("logistics")
    );
  }

  return text.includes(target);
}

export default function ProductCatalog() {
  const { products, categories, loading } = useProducts();
  const [searchParams] = useSearchParams();

  const activeCatParam = searchParams.get("cat") || "All";
  const activeSearchParam = searchParams.get("search") || "";

  const ITEMS_PER_PAGE = 6;

  // Basic Filter States
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState(activeSearchParam);
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [minStaticLoad, setMinStaticLoad] = useState(0);
  const [selectedApplication, setSelectedApplication] = useState("All");
  const [sortBy, setSortBy] = useState("featured");
  const [viewMode, setViewMode] = useState("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [inquiryProduct, setInquiryProduct] = useState(null);

  // New Redesigned Filter States matching image mockup
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedAttributes, setSelectedAttributes] = useState([]);
  const [selectedDimensions, setSelectedDimensions] = useState([]);
  const [dynamicLoadRange, setDynamicLoadRange] = useState([1000, 9000]);
  const [staticLoadRange, setStaticLoadRange] = useState([1000, 15000]);
  const [rackLoadRange, setRackLoadRange] = useState([500, 1500]);
  const [activeDynamicFilter, setActiveDynamicFilter] = useState(null);
  const [activeStaticFilter, setActiveStaticFilter] = useState(null);
  const [activeRackFilter, setActiveRackFilter] = useState(null);
  const [isCustom, setIsCustom] = useState(false);

  // Wrap filter state updates so currentPage resets in the same commit (no post-render useEffect double pass)
  const updateSelectedCategory = useCallback((val) => {
    setSelectedCategory(val);
    setCurrentPage(1);
  }, []);
  const updateSearchQuery = useCallback((val) => {
    setSearchQuery(val);
    setCurrentPage(1);
  }, []);
  const updateMinStaticLoad = useCallback((val) => {
    setMinStaticLoad(val);
    setCurrentPage(1);
  }, []);
  const updateSelectedApplication = useCallback((val) => {
    setSelectedApplication(val);
    setCurrentPage(1);
  }, []);
  const updateSortBy = useCallback((val) => {
    setSortBy(val);
    setCurrentPage(1);
  }, []);
  const updateSelectedCategories = useCallback((val) => {
    setSelectedCategories(val);
    setCurrentPage(1);
  }, []);
  const updateSelectedAttributes = useCallback((val) => {
    setSelectedAttributes(val);
    setCurrentPage(1);
  }, []);
  const updateSelectedDimensions = useCallback((val) => {
    setSelectedDimensions(val);
    setCurrentPage(1);
  }, []);
  const updateActiveDynamicFilter = useCallback((val) => {
    setActiveDynamicFilter(val);
    setCurrentPage(1);
  }, []);
  const updateActiveStaticFilter = useCallback((val) => {
    setActiveStaticFilter(val);
    setCurrentPage(1);
  }, []);
  const updateActiveRackFilter = useCallback((val) => {
    setActiveRackFilter(val);
    setCurrentPage(1);
  }, []);
  const updateIsCustom = useCallback((val) => {
    setIsCustom(val);
    setCurrentPage(1);
  }, []);

  // Sync category state from URL query params
  useEffect(() => {
    if (activeCatParam && activeCatParam !== "All") {
      const match = categories.find(
        (cat) =>
          String(cat.id) === String(activeCatParam) ||
          cat.name.toLowerCase() === activeCatParam.toLowerCase()
      );
      const resolved = match ? match.name : activeCatParam;
      setSelectedCategory((prev) => {
        if (prev !== resolved) setCurrentPage(1);
        return resolved;
      });
    } else {
      setSelectedCategory((prev) => {
        if (prev !== "All") setCurrentPage(1);
        return "All";
      });
    }
  }, [activeCatParam, categories]);

  // Sync search state from URL query params
  useEffect(() => {
    setSearchQuery((prev) => {
      if (prev !== activeSearchParam) setCurrentPage(1);
      return activeSearchParam;
    });
  }, [activeSearchParam]);

  useDocumentTitle(
    "Recycled Plastic Catalog | Pallets, Lumber & Crates",
    "Browse VISHAL ENTERPRISE's catalog of recycled plastic lumber, industrial pallets, crates, and custom polymer sections manufactured in Ankleshwar."
  );

  const categoryOptions = useMemo(() => {
    const list = ["All"];
    categories.forEach((cat) => {
      if (cat.name && !list.includes(cat.name)) list.push(cat.name);
    });
    // Also include any categories present in products
    products.forEach((p) => {
      const pCatName = p.category_name || p.category;
      if (pCatName && typeof pCatName === "string" && !list.includes(pCatName)) {
        list.push(pCatName);
      }
    });
    return list;
  }, [categories, products]);

  const sidebarCategories = useMemo(() => {
    const map = new Map();
    // 1. From DB categories
    categories.forEach((cat) => {
      if (cat && cat.name && cat.name !== "All") {
        map.set(cat.name, {
          id: cat.id || cat.slug || cat.name,
          name: cat.name,
          key: cat.id || cat.slug || cat.name,
        });
      }
    });
    // 2. From products list
    products.forEach((p) => {
      const pCatName = p.category_name || p.category;
      if (pCatName && typeof pCatName === "string" && pCatName !== "All" && !map.has(pCatName)) {
        map.set(pCatName, {
          id: p.category || pCatName,
          name: pCatName,
          key: p.category || pCatName,
        });
      }
    });

    if (map.size === 0) {
      return [
        { id: "Closed Loop", name: "Closed Loop", key: "Closed Loop" },
        { id: "Lightweight & Export-Ready", name: "Lightweight & Export-Ready", key: "Lightweight & Export-Ready" },
      ];
    }

    return Array.from(map.values());
  }, [categories, products]);

  // Pre-compute normalized search/spec metadata once per products load
  const indexedProducts = useMemo(() => {
    return products.map(buildProductIndexEntry).filter(Boolean);
  }, [products]);

  const categoryCounts = useMemo(() => {
    const counts = { All: indexedProducts.length };
    categoryOptions.forEach((catName) => {
      if (catName === "All") return;
      let count = 0;
      for (let i = 0; i < indexedProducts.length; i++) {
        if (matchesIndexedCategory(indexedProducts[i], catName)) count++;
      }
      counts[catName] = count;
    });
    return counts;
  }, [indexedProducts, categoryOptions]);

  const applyLoadFilter = useCallback((type, range) => {
    if (type === "dynamic") setActiveDynamicFilter(range);
    if (type === "static") setActiveStaticFilter(range);
    if (type === "rack") setActiveRackFilter(range);
    setCurrentPage(1);
  }, []);

  const filteredProducts = useMemo(() => {
    const queryLower = deferredSearchQuery.trim().toLowerCase();
    const selectedCatLower = selectedCategory && selectedCategory !== "All" ? selectedCategory.toLowerCase() : "";

    const matches = indexedProducts.filter((entry) => {
      if (selectedCategories.length > 0) {
        if (!selectedCategories.some((cat) => matchesIndexedCategory(entry, cat))) return false;
      } else if (selectedCatLower) {
        if (!entry.catNameLower.includes(selectedCatLower) && !matchesIndexedCategory(entry, selectedCategory)) {
          return false;
        }
      }

      if (queryLower) {
        if (
          !entry.nameLower.includes(queryLower) &&
          !entry.descLower.includes(queryLower) &&
          !entry.skuLower.includes(queryLower)
        ) {
          return false;
        }
      }

      if (minStaticLoad > 0 && entry.staticLoad < minStaticLoad) return false;

      if (selectedAttributes.length > 0) {
        if (!selectedAttributes.every((attr) => matchesIndexedAttribute(entry, attr))) return false;
      }

      if (selectedDimensions.length > 0) {
        if (!selectedDimensions.some((dim) => matchesDimension(entry.dimensionsStr, dim))) return false;
      }

      if (activeDynamicFilter) {
        if (entry.dynamicLoad > 0 && (entry.dynamicLoad < activeDynamicFilter[0] || entry.dynamicLoad > activeDynamicFilter[1])) {
          return false;
        }
      }

      if (activeStaticFilter) {
        if (entry.staticLoad > 0 && (entry.staticLoad < activeStaticFilter[0] || entry.staticLoad > activeStaticFilter[1])) {
          return false;
        }
      }

      if (activeRackFilter) {
        if (entry.rackLoad > 0 && (entry.rackLoad < activeRackFilter[0] || entry.rackLoad > activeRackFilter[1])) {
          return false;
        }
      }

      if (isCustom && !entry.isCustomCapable) return false;

      return true;
    });

    if (sortBy === "load-high") {
      matches.sort((a, b) => b.staticLoad - a.staticLoad);
    } else if (sortBy === "load-low") {
      matches.sort((a, b) => a.staticLoad - b.staticLoad);
    } else if (sortBy === "name") {
      matches.sort((a, b) => a.nameLower.localeCompare(b.nameLower));
    }

    return matches.map((entry) => entry.product);
  }, [
    indexedProducts,
    selectedCategory,
    deferredSearchQuery,
    minStaticLoad,
    selectedCategories,
    selectedAttributes,
    selectedDimensions,
    activeDynamicFilter,
    activeStaticFilter,
    activeRackFilter,
    isCustom,
    sortBy,
  ]);

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const effectivePage = Math.min(currentPage, Math.max(1, totalPages));

  const paginatedProducts = useMemo(() => {
    const startIndex = (effectivePage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredProducts, effectivePage]);

  const hasActiveFilters =
    selectedCategory !== "All" ||
    searchQuery !== "" ||
    minStaticLoad > 0 ||
    selectedApplication !== "All" ||
    selectedCategories.length > 0 ||
    selectedAttributes.length > 0 ||
    selectedDimensions.length > 0 ||
    activeDynamicFilter !== null ||
    activeStaticFilter !== null ||
    activeRackFilter !== null ||
    isCustom;

  const resetFilters = () => {
    setSelectedCategory("All");
    setSearchQuery("");
    setMinStaticLoad(0);
    setSelectedApplication("All");
    setSelectedCategories([]);
    setSelectedAttributes([]);
    setSelectedDimensions([]);
    setDynamicLoadRange([1000, 9000]);
    setStaticLoadRange([1000, 15000]);
    setRackLoadRange([500, 1500]);
    setActiveDynamicFilter(null);
    setActiveStaticFilter(null);
    setActiveRackFilter(null);
    setIsCustom(false);
    setSortBy("featured");
    setCurrentPage(1);
  };

  return (
    <main className={styles.main}>
      {/* Hero Header */}
      <ProductsHero activeCategory={selectedCategory} />

      <div className="container pt-6 sm:pt-8 pb-12 sm:pb-16 space-y-12 sm:space-y-16">
        {/* 1. Main Catalog Workspace Section */}
        <div className="flex flex-col gap-5 sm:gap-6">
          {/* Mobile Horizontal Quick Category Bar */}
          <MobileCategoryBar
            categoryOptions={categoryOptions}
            selectedCategory={selectedCategory}
            setSelectedCategory={updateSelectedCategory}
            setSelectedCategories={updateSelectedCategories}
            categoryCounts={categoryCounts}
          />

          {/* Search & Toolbar Control Box */}
          <ProductSearchHeader
            searchQuery={searchQuery}
            setSearchQuery={updateSearchQuery}
            sortBy={sortBy}
            setSortBy={updateSortBy}
            viewMode={viewMode}
            setViewMode={setViewMode}
            filteredCount={filteredProducts.length}
            totalCount={products.length}
            currentPage={effectivePage}
            itemsPerPage={ITEMS_PER_PAGE}
            hasActiveFilters={hasActiveFilters}
            resetFilters={resetFilters}
            selectedCategory={selectedCategory}
            setSelectedCategory={updateSelectedCategory}
            minStaticLoad={minStaticLoad}
            setMinStaticLoad={updateMinStaticLoad}
            selectedApplication={selectedApplication}
            setSelectedApplication={updateSelectedApplication}
            selectedCategories={selectedCategories}
            setSelectedCategories={updateSelectedCategories}
            selectedAttributes={selectedAttributes}
            setSelectedAttributes={updateSelectedAttributes}
            selectedDimensions={selectedDimensions}
            setSelectedDimensions={updateSelectedDimensions}
            activeDynamicFilter={activeDynamicFilter}
            setActiveDynamicFilter={updateActiveDynamicFilter}
            activeStaticFilter={activeStaticFilter}
            setActiveStaticFilter={updateActiveStaticFilter}
            activeRackFilter={activeRackFilter}
            setActiveRackFilter={updateActiveRackFilter}
            isCustom={isCustom}
            setIsCustom={updateIsCustom}
            setIsMobileFilterOpen={setIsMobileFilterOpen}
          />

          {/* Main Catalog 2-Column Layout */}
          <div className={styles.catalogLayout}>
          <ProductFilterSidebar
            categories={sidebarCategories}
            categoryCounts={categoryCounts}
            selectedCategories={selectedCategories}
            setSelectedCategories={updateSelectedCategories}
            selectedAttributes={selectedAttributes}
            setSelectedAttributes={updateSelectedAttributes}
            selectedDimensions={selectedDimensions}
            setSelectedDimensions={updateSelectedDimensions}
            dynamicLoadRange={dynamicLoadRange}
            setDynamicLoadRange={setDynamicLoadRange}
            staticLoadRange={staticLoadRange}
            setStaticLoadRange={setStaticLoadRange}
            rackLoadRange={rackLoadRange}
            setRackLoadRange={setRackLoadRange}
            isCustom={isCustom}
            setIsCustom={updateIsCustom}
            hasActiveFilters={hasActiveFilters}
            resetFilters={resetFilters}
            isMobileFilterOpen={isMobileFilterOpen}
            setIsMobileFilterOpen={setIsMobileFilterOpen}
            applyLoadFilter={applyLoadFilter}
            filteredCount={filteredProducts.length}
          />

          <section className={styles.mainCatalogArea} id="catalog-products-section">
            {loading ? (
              viewMode === "grid" ? (
                <div className={styles.prodGrid}>
                  {[...Array(6)].map((_, i) => (
                    <ProductGridSkeletonCard key={i} />
                  ))}
                </div>
              ) : (
                <div className={styles.prodList}>
                  {[...Array(6)].map((_, i) => (
                    <ProductListSkeletonCard key={i} />
                  ))}
                </div>
              )
            ) : filteredProducts.length === 0 ? (
              <div className={styles.emptyState}>
                <div className={styles.emptyIconCircle}>
                  <Icon icon="hugeicons:search-01" className="w-8 h-8 text-slate-400" />
                </div>
                <h3>No Matching Products Found</h3>
                <p>
                  No items matched your current filter criteria. You can remove specific filter tags below, reset the catalog view, or request a custom manufactured specification.
                </p>

                {/* Active Filter Criteria Summary Tags */}
                {hasActiveFilters && (
                  <div className="flex flex-wrap items-center justify-center gap-2 max-w-xl my-1">
                    {searchQuery.trim() && (
                      <span className={styles.emptyFilterPill}>
                        <span>Query: <strong>"{searchQuery.trim()}"</strong></span>
                        <button
                          type="button"
                          className={styles.emptyPillRemoveBtn}
                          onClick={() => setSearchQuery("")}
                          aria-label="Remove search query"
                        >
                          <Icon icon="hugeicons:cancel-circle" className="w-4 h-4" />
                        </button>
                      </span>
                    )}
                    {selectedCategory && selectedCategory !== "All" && (
                      <span className={styles.emptyFilterPill}>
                        <span>Category: <strong>{selectedCategory}</strong></span>
                        <button
                          type="button"
                          className={styles.emptyPillRemoveBtn}
                          onClick={() => {
                            setSelectedCategory("All");
                            setSelectedCategories([]);
                          }}
                          aria-label="Remove category filter"
                        >
                          <Icon icon="hugeicons:cancel-circle" className="w-4 h-4" />
                        </button>
                      </span>
                    )}
                    {selectedCategories.map((cat) => (
                      <span key={cat} className={styles.emptyFilterPill}>
                        <span>Category: <strong>{cat}</strong></span>
                        <button
                          type="button"
                          className={styles.emptyPillRemoveBtn}
                          onClick={() => setSelectedCategories((prev) => prev.filter((c) => c !== cat))}
                          aria-label={`Remove category ${cat}`}
                        >
                          <Icon icon="hugeicons:cancel-circle" className="w-4 h-4" />
                        </button>
                      </span>
                    ))}
                    {selectedAttributes.map((attr) => (
                      <span key={attr} className={styles.emptyFilterPill}>
                        <span>Feature: <strong>{attr}</strong></span>
                        <button
                          type="button"
                          className={styles.emptyPillRemoveBtn}
                          onClick={() => setSelectedAttributes((prev) => prev.filter((a) => a !== attr))}
                          aria-label={`Remove attribute ${attr}`}
                        >
                          <Icon icon="hugeicons:cancel-circle" className="w-4 h-4" />
                        </button>
                      </span>
                    ))}
                    {selectedDimensions.map((dim) => (
                      <span key={dim} className={styles.emptyFilterPill}>
                        <span>Size: <strong>{dim}</strong></span>
                        <button
                          type="button"
                          className={styles.emptyPillRemoveBtn}
                          onClick={() => setSelectedDimensions((prev) => prev.filter((d) => d !== dim))}
                          aria-label={`Remove dimension ${dim}`}
                        >
                          <Icon icon="hugeicons:cancel-circle" className="w-4 h-4" />
                        </button>
                      </span>
                    ))}
                    {(minStaticLoad > 0 || activeStaticFilter) && (
                      <span className={styles.emptyFilterPill}>
                        <span>Static Load: <strong>≥ {activeStaticFilter || minStaticLoad} kg</strong></span>
                        <button
                          type="button"
                          className={styles.emptyPillRemoveBtn}
                          onClick={() => {
                            setMinStaticLoad(0);
                            setActiveStaticFilter(null);
                          }}
                          aria-label="Remove static load filter"
                        >
                          <Icon icon="hugeicons:cancel-circle" className="w-4 h-4" />
                        </button>
                      </span>
                    )}
                    {activeDynamicFilter && (
                      <span className={styles.emptyFilterPill}>
                        <span>Dynamic Load: <strong>≥ {activeDynamicFilter} kg</strong></span>
                        <button
                          type="button"
                          className={styles.emptyPillRemoveBtn}
                          onClick={() => setActiveDynamicFilter(null)}
                          aria-label="Remove dynamic load filter"
                        >
                          <Icon icon="hugeicons:cancel-circle" className="w-4 h-4" />
                        </button>
                      </span>
                    )}
                    {activeRackFilter && (
                      <span className={styles.emptyFilterPill}>
                        <span>Rack Load: <strong>≥ {activeRackFilter} kg</strong></span>
                        <button
                          type="button"
                          className={styles.emptyPillRemoveBtn}
                          onClick={() => setActiveRackFilter(null)}
                          aria-label="Remove rack load filter"
                        >
                          <Icon icon="hugeicons:cancel-circle" className="w-4 h-4" />
                        </button>
                      </span>
                    )}
                    {isCustom && (
                      <span className={styles.emptyFilterPill}>
                        <span>Filter: <strong>Custom Only</strong></span>
                        <button
                          type="button"
                          className={styles.emptyPillRemoveBtn}
                          onClick={() => setIsCustom(false)}
                          aria-label="Remove custom filter"
                        >
                          <Icon icon="hugeicons:cancel-circle" className="w-4 h-4" />
                        </button>
                      </span>
                    )}
                  </div>
                )}

                {/* Primary Recovery Action Buttons */}
                <div className="flex flex-col sm:flex-row items-center gap-3 mt-1">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className={`${styles.emptyResetBtn} active:scale-95`}
                  >
                    <Icon icon="hugeicons:refresh" className="w-4 h-4" />
                    <span>Reset All Filters</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInquiryProduct({
                        name: searchQuery.trim()
                          ? `Custom Specification for "${searchQuery.trim()}"`
                          : "Custom Recycled Plastic Fabrication",
                        category: "Custom Sourcing / Tooling",
                        sku: "CUSTOM-RFP",
                      });
                    }}
                    className={`${styles.emptyCustomCtaBtn} active:scale-95`}
                  >
                    <Icon icon="hugeicons:wrench-01" className="w-4 h-4 text-[var(--brand-primary)]" />
                    <span>Request Custom Machining / Sourcing</span>
                  </button>
                </div>

                {/* Suggested Search Terms */}
                <div className="mt-4 pt-4 border-t border-[var(--border-subtle)] w-full max-w-md">
                  <span className="text-xs text-[var(--text-muted)] font-semibold block mb-2">
                    Or try popular industrial searches:
                  </span>
                  <div className="flex flex-wrap justify-center gap-1.5">
                    {[
                      { label: "Heavy Duty Pallet", query: "Heavy Duty" },
                      { label: "Nestable Pallet", query: "Nestable" },
                      { label: "Plastic Lumber", query: "Lumber" },
                      { label: "Outdoor Bench", query: "Bench" },
                    ].map((s) => (
                      <button
                        key={s.label}
                        type="button"
                        onClick={() => {
                          resetFilters();
                          setSearchQuery(s.query);
                        }}
                        className={styles.emptySuggestionBtn}
                      >
                        <Icon icon="hugeicons:search-01" className="w-3 h-3 text-[var(--text-muted)]" />
                        <span>{s.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : viewMode === "grid" ? (
              <div
                key={`grid-view-p${effectivePage}`}
                className={styles.prodGrid}
              >
                {paginatedProducts.map((p, index) => (
                  <ProductGridCard
                    key={p.id}
                    index={index}
                    product={p}
                    img={getImg(p)}
                    staticLoad={getStaticLoadKg(p)}
                    dimStr={getDimensionsStr(p)}
                    onQuickView={setQuickViewProduct}
                  />
                ))}
              </div>
            ) : (
              <div
                key={`list-view-p${effectivePage}`}
                className={styles.prodList}
              >
                {paginatedProducts.map((p, idx) => (
                  <ProductListItemCard
                    key={p.id}
                    product={p}
                    img={getImg(p)}
                    staticLoad={getStaticLoadKg(p)}
                    dimStr={getDimensionsStr(p)}
                    onQuickView={setQuickViewProduct}
                    index={idx}
                  />
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Pagination Controls - Centered across container */}
        {totalPages > 1 && (
          <div className="mt-4 sm:mt-6 flex justify-center w-full overflow-x-auto no-scrollbar py-1" id="catalog-pagination">
            <Pagination
              currentPage={effectivePage}
              totalPages={totalPages}
              onPageChange={(page) => {
                setCurrentPage(page);
                const catalogEl = document.getElementById("catalog-products-section");
                if (catalogEl) {
                  const topOffset = catalogEl.getBoundingClientRect().top + window.pageYOffset - 110;
                  window.scrollTo({ top: Math.max(0, topOffset), behavior: "smooth" });
                }
              }}
            />
          </div>
        )}
        </div>

        {/* 2. Procurement Advantage Section */}
        <ProcurementAdvantage />

        {/* 3. Procurement CTA Band Section */}
        <ProcurementCtaBand />
      </div>

      {/* Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onRequestQuote={(prod) => {
          setQuickViewProduct(null);
          setInquiryProduct(prod);
        }}
        img={getImg(quickViewProduct)}
        staticLoad={getStaticLoadKg(quickViewProduct)}
        dimStr={getDimensionsStr(quickViewProduct)}
        headline={getHeadline(quickViewProduct)}
      />

      {/* Inquiry Modal */}
      {inquiryProduct && (
        <InquiryModal
          product={inquiryProduct}
          onClose={() => setInquiryProduct(null)}
        />
      )}

      {/* Back to top floating button for long listing navigation */}
      <BackToTop />
    </main>
  );
}
