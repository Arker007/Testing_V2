/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useRef, useMemo, useCallback, useDeferredValue } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import { motion, AnimatePresence } from "motion/react";
import { Badge, OptimizedImage } from "@/shared/ui";
import {
  prefetchProductDetail,
  prefetchProductsCatalogRoute,
} from "@/features/products";
import styles from "../styles/navbar.module.css";

function HighlightMatch({ text, query }) {
  if (!text || !query) return text;
  const trimmed = query.trim();
  if (!trimmed) return text;
  const lower = String(text).toLowerCase();
  const idx = lower.indexOf(trimmed.toLowerCase());
  if (idx === -1) return text;
  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + trimmed.length);
  const after = text.slice(idx + trimmed.length);
  return (
    <>
      {before}
      <mark className="bg-[var(--brand-soft)] text-[var(--text-brand)] rounded-[2px] px-0.5 font-extrabold">
        {match}
      </mark>
      {after}
    </>
  );
}

export default function NavbarSearch({
  products = [],
  onSearchSubmit,
  isExpanded: controlledExpanded,
  onExpandChange,
}) {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [isFocused, setIsFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [internalExpanded, setInternalExpanded] = useState(false);
  const isExpanded =
    controlledExpanded !== undefined ? controlledExpanded : internalExpanded;

  const setExpandedState = useCallback(
    (val) => {
      setInternalExpanded(val);
      if (onExpandChange) onExpandChange(val);
    },
    [onExpandChange]
  );

  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  // Close dropdown and collapse search on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsFocused(false);
        setActiveIndex(-1);
        if (!query.trim()) {
          setExpandedState(false);
        }
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [query, setExpandedState]);

  // Collapse on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsFocused(false);
        setActiveIndex(-1);
        if (!query.trim()) {
          setExpandedState(false);
        }
        inputRef.current?.blur();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [query, setExpandedState]);

  // Pre-index lowercase search strings once per products update
  const indexedProducts = useMemo(() => {
    if (!products?.length) return [];
    return products.map((p) => ({
      raw: p,
      searchIndex: `${p.name || p.title || ""} ${p.category_name || p.category || ""} ${p.sku || ""}`.toLowerCase(),
    }));
  }, [products]);

  // Fast deferred filter matching products with early exit at 5 results
  const matchingProducts = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    if (!q) return [];
    const results = [];
    for (let i = 0; i < indexedProducts.length && results.length < 5; i++) {
      if (indexedProducts[i].searchIndex.includes(q)) {
        results.push(indexedProducts[i].raw);
      }
    }
    return results;
  }, [indexedProducts, deferredQuery]);

  // Reset keyboard cursor when query changes
  useEffect(() => {
    setActiveIndex(-1);
  }, [deferredQuery]);

  const handleSubmit = useCallback(
    (e) => {
      e?.preventDefault?.();
      if (query.trim()) {
        navigate(`/products?search=${encodeURIComponent(query.trim())}`);
        setIsFocused(false);
        setActiveIndex(-1);
        setExpandedState(false);
        if (onSearchSubmit) onSearchSubmit();
      }
    },
    [query, navigate, setExpandedState, onSearchSubmit]
  );

  const handleIconClick = (e) => {
    if (!isExpanded) {
      e.preventDefault();
      setExpandedState(true);
      prefetchProductsCatalogRoute();
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  };

  const handleSelectProduct = useCallback(
    (id) => {
      navigate(`/products/${id}`);
      setIsFocused(false);
      setActiveIndex(-1);
      setQuery("");
      setExpandedState(false);
      if (onSearchSubmit) onSearchSubmit();
    },
    [navigate, setExpandedState, onSearchSubmit]
  );

  const clearSearch = () => {
    setQuery("");
    setActiveIndex(-1);
    setExpandedState(false);
    setIsFocused(false);
  };

  const showDropdown = isFocused && query.trim().length > 0;
  const totalSelectable = matchingProducts.length > 0 ? matchingProducts.length + 1 : 0;

  const handleInputKeyDown = (e) => {
    if (!showDropdown || totalSelectable === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = (activeIndex + 1) % totalSelectable;
      setActiveIndex(next);
      const targetProd = matchingProducts[next];
      if (targetProd) {
        const imgUrl = targetProd.images?.[0] || targetProd.image || targetProd.primary_image;
        prefetchProductDetail(targetProd.id, imgUrl);
      } else {
        prefetchProductsCatalogRoute();
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = activeIndex <= 0 ? totalSelectable - 1 : activeIndex - 1;
      setActiveIndex(prev);
      const targetProd = matchingProducts[prev];
      if (targetProd) {
        const imgUrl = targetProd.images?.[0] || targetProd.image || targetProd.primary_image;
        prefetchProductDetail(targetProd.id, imgUrl);
      }
    } else if (e.key === "Enter" && activeIndex >= 0) {
      e.preventDefault();
      if (activeIndex < matchingProducts.length) {
        handleSelectProduct(matchingProducts[activeIndex].id);
      } else {
        handleSubmit(e);
      }
    }
  };

  return (
    <div
      className={`${styles.searchWrapper} ${
        isExpanded ? styles.searchWrapperExpanded : ""
      }`}
      ref={containerRef}
    >
      <motion.form
        onSubmit={handleSubmit}
        className={`${styles.search} ${
          isExpanded ? styles.searchExpanded : styles.searchCollapsed
        }`}
        whileHover={!isExpanded ? { scale: 1.1 } : undefined}
        whileTap={!isExpanded ? { scale: 0.9 } : undefined}
        transition={{ duration: 0.12, ease: "easeOut" }}
      >
        <motion.button
          type={isExpanded ? "submit" : "button"}
          onClick={handleIconClick}
          className={styles.searchSubmitBtn}
          whileHover={{ scale: isExpanded ? 1.15 : 1 }}
          whileTap={{ scale: 0.9 }}
          aria-label={isExpanded ? "Submit search" : "Open search bar"}
        >
          <motion.div
            whileHover={{ rotate: 12, scale: 1.1 }}
            transition={{ duration: 0.12, ease: "easeOut" }}
          >
            <Icon icon="hugeicons:search-01" className="w-5 h-5 shrink-0" />
          </motion.div>
        </motion.button>

        <input
          id="navbar-search-input"
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={showDropdown}
          aria-controls="navbar-search-listbox"
          aria-activedescendant={
            activeIndex >= 0 ? `navbar-search-option-${activeIndex}` : undefined
          }
          placeholder="Search..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleInputKeyDown}
          onFocus={() => {
            setIsFocused(true);
            setExpandedState(true);
            prefetchProductsCatalogRoute();
          }}
          aria-label="Search products"
          autoComplete="off"
          style={{
            outline: "none",
            border: "none",
            boxShadow: "none",
            backgroundColor: "transparent",
            WebkitAppearance: "none",
          }}
          className="w-full bg-transparent border-0 outline-none focus:outline-none focus:ring-0 focus:border-0 shadow-none text-sm font-medium"
        />

        {isExpanded && (
          <button
            type="button"
            onClick={clearSearch}
            className={styles.searchClearBtn}
            title="Close"
            aria-label="Close search"
          >
            <Icon icon="hugeicons:cancel-circle" className="w-4 h-4" />
          </button>
        )}
      </motion.form>

      {/* Instant Live Suggestions Dropdown */}
      <AnimatePresence>
        {showDropdown && (
          <motion.div
            id="navbar-search-listbox"
            role="listbox"
            className={styles.suggestions}
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -5, scale: 0.98 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
          >
            {matchingProducts.length > 0 ? (
              <>
                <motion.div
                  className={styles.suggestionsHeader}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.05 }}
                >
                  <span className={styles.suggestionsHeaderTitle}>Products</span>
                  <span className={styles.suggestionsHeaderCount}>
                    {matchingProducts.length} {matchingProducts.length === 1 ? "match" : "matches"}
                  </span>
                </motion.div>

                <motion.div
                  className={styles.suggestionsList}
                  initial="hidden"
                  animate="visible"
                  variants={{
                    hidden: { opacity: 0 },
                    visible: {
                      opacity: 1,
                      transition: {
                        staggerChildren: 0.04,
                      },
                    },
                  }}
                >
                  {matchingProducts.map((p, idx) => {
                    const imgUrl =
                      p.images?.[0] ||
                      p.image ||
                      p.primary_image ||
                      "/uploads/products/pallets/pallets-1770374237161-67758.webp";
                    const catName = p.category_name || p.category || "";
                    const isSelected = activeIndex === idx;

                    return (
                      <motion.button
                        key={p.id}
                        id={`navbar-search-option-${idx}`}
                        role="option"
                        aria-selected={isSelected}
                        type="button"
                        className={`${styles.suggestionItem} ${
                          isSelected ? "bg-[var(--brand-soft)] ring-1 ring-[var(--border-brand)]" : ""
                        }`.trim()}
                        onMouseEnter={() => {
                          setActiveIndex(idx);
                          prefetchProductDetail(p.id, imgUrl);
                        }}
                        onFocus={() => prefetchProductDetail(p.id, imgUrl)}
                        onClick={() => handleSelectProduct(p.id)}
                        variants={{
                          hidden: { opacity: 0, y: 10 },
                          visible: { opacity: 1, y: 0 },
                        }}
                      >
                        <div className={styles.suggestionThumbWrap}>
                          <OptimizedImage
                            src={imgUrl}
                            alt={p.name}
                            fallbackSrc="/uploads/products/pallets/pallets-1770374237161-67758.webp"
                            className={styles.suggestionThumbImg}
                          />
                        </div>
                        <div className={styles.suggestionMeta}>
                          <span className={styles.suggestionName}>
                            <HighlightMatch text={p.name || p.title} query={deferredQuery} />
                          </span>
                          <div className={styles.suggestionSubRow}>
                            {catName && (
                              <Badge variant="brand" size="xs">
                                {catName}
                              </Badge>
                            )}
                            {p.sku && (
                              <span className={styles.suggestionSku}>
                                SKU: {p.sku}
                              </span>
                            )}
                          </div>
                        </div>
                        <Icon
                          icon="hugeicons:arrow-right-01"
                          className={styles.suggestionItemArrow}
                        />
                      </motion.button>
                    );
                  })}
                </motion.div>

                <motion.button
                  id={`navbar-search-option-${matchingProducts.length}`}
                  role="option"
                  aria-selected={activeIndex === matchingProducts.length}
                  type="button"
                  className={`${styles.suggestionAllBtn} ${
                    activeIndex === matchingProducts.length ? "bg-[var(--brand-soft)]" : ""
                  }`.trim()}
                  onMouseEnter={() => {
                    setActiveIndex(matchingProducts.length);
                    prefetchProductsCatalogRoute();
                  }}
                  onClick={handleSubmit}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.15 }}
                >
                  <div className={styles.suggestionAllLeft}>
                    <Icon icon="hugeicons:search-01" className={styles.suggestionAllIcon} />
                    <span>View all results for <strong>&ldquo;{query.trim()}&rdquo;</strong></span>
                  </div>
                  <Icon icon="hugeicons:arrow-right-01" className={styles.suggestionAllArrow} />
                </motion.button>
              </>
            ) : (
              <motion.div
                className={styles.noSuggestion}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <Icon icon="hugeicons:search-01" className={styles.noSuggestionIcon} />
                <p className={styles.noSuggestionText}>
                  No products found for <strong>&ldquo;{query.trim()}&rdquo;</strong>
                </p>
                <span className={styles.noSuggestionTip}>Try searching for pallets, lumber, benches, or dustbins</span>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
