/* eslint-disable no-unused-vars */
import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { Icon } from "@iconify/react";
import { OptimizedImage, QuoteButton, Button, Badge } from "@/shared/ui";
import { getSkuCode } from "../../utils/product.utils";
import styles from "../../products.module.css";

export default function QuickViewModal({
  product,
  onClose,
  onRequestQuote,
  img,
  staticLoad,
  dimStr,
  headline,
}) {
  const closeBtnRef = useRef(null);
  const previousFocusRef = useRef(null);

  // ESC key listener & body scroll lock
  useEffect(() => {
    if (!product) return;

    previousFocusRef.current = document.activeElement;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frameId = requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    return () => {
      cancelAnimationFrame(frameId);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === "function") {
        previousFocusRef.current.focus();
      }
    };
  }, [product, onClose]);

  const categoryName = product?.category_name || product?.category || "Recycled Plastic";
  const title = product?.name || product?.title || "";
  const skuId = product ? getSkuCode(product) : "";

  const modalContent = (
    <AnimatePresence>
      {product && (
        <motion.div
          className={styles.modalOverlay}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            className={styles.modalCard}
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ type: "spring", damping: 28, stiffness: 380 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="quick-view-title"
          >
            {/* Close button */}
            <motion.button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              className={styles.modalCloseBtn}
              aria-label="Close modal"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
            >
              <Icon icon="hugeicons:cancel-circle" className="w-5 h-5" />
            </motion.button>

            {/* Header category and SKU row */}
            <div className={styles.modalHeaderRow}>
              <Badge variant="brand" size="sm">{categoryName}</Badge>
              <Badge variant="outline" size="sm">
                ID: #{skuId}
              </Badge>
            </div>

            {/* Modal Title */}
            <h2 id="quick-view-title" className={styles.modalTitle}>{title}</h2>

            {/* Product Image */}
            <div className={styles.modalImageContainer}>
              <OptimizedImage
                src={img}
                alt={title}
                className={styles.modalImg}
              />
            </div>

            {/* Headline / Summary */}
            {headline && <p className={styles.modalDescription}>{headline}</p>}

            {/* Specs Table Grid */}
            <div className={styles.modalSpecsGrid}>
              <div className={styles.modalSpecCell}>
                <span className={styles.modalSpecLabel}>Dimensions</span>
                <strong className={styles.modalSpecValue}>{dimStr}</strong>
              </div>
              <div className={styles.modalSpecCell}>
                <span className={styles.modalSpecLabel}>Static Load</span>
                <strong className={styles.modalSpecValue}>
                  {staticLoad > 0 ? `${staticLoad.toLocaleString()} kg` : "Heavy Industrial"}
                </strong>
              </div>
              <div className={styles.modalSpecCell}>
                <span className={styles.modalSpecLabel}>Composition</span>
                <strong className={styles.modalSpecValue}>100% Recycled Plastic</strong>
              </div>
              <div className={styles.modalSpecCell}>
                <span className={styles.modalSpecLabel}>Maintenance</span>
                <strong className={styles.modalSpecValue}>Zero Maintenance</strong>
              </div>
            </div>

            {/* Highlights List */}
            <div className={styles.modalHighlights}>
              <div className={styles.highlightItem}>
                <Icon icon="hugeicons:checkmark-circle-02" className={`${styles.checkIcon} w-4 h-4`} />
                <span>Water, termite & rot proof section</span>
              </div>
              <div className={styles.highlightItem}>
                <Icon icon="hugeicons:checkmark-circle-02" className={`${styles.checkIcon} w-4 h-4`} />
                <span>Can be sawn, drilled & screwed like wood</span>
              </div>
            </div>

            {/* Actions Row */}
            <div className={styles.modalActionsRow}>
              {onRequestQuote ? (
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={() => onRequestQuote(product)}
                  className="flex-1 min-h-[44px]"
                  icon={<Icon icon="hugeicons:chat-01" className="w-4 h-4 mr-1.5" />}
                >
                  Get a Quote
                </Button>
              ) : (
                <QuoteButton
                  to={`/contact?product=${product.id}`}
                  onClick={onClose}
                  text="Get a Quote"
                  style={{ flex: 1, padding: "0.75rem 1rem", fontSize: "0.875rem", justifyContent: "center" }}
                />
              )}
              <Link
                to={`/products/${product.id}`}
                onClick={onClose}
                className={styles.modalDetailsBtn}
              >
                <span>Full Specs Page</span>
                <Icon icon="hugeicons:arrow-right-01" className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return typeof document !== "undefined"
    ? createPortal(modalContent, document.body)
    : null;
}
