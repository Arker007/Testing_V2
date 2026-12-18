import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { AnimatePresence } from "motion/react";
import { Icon } from "@iconify/react";
import { QuoteButton, CtaCard, EmptyState, Button, Divider } from "@/shared/ui";
import InquiryModal from "@/features/inquiries/components/InquiryModal";
import { useSite } from "@/shared/context/SiteContext";
import {
  ProductGallery,
  ProductHeaderSpecs,
  ProductTabsSection,
  RelatedProductsSection,
  ProductDetailSkeleton,
  ProductImageFullscreenModal,
} from "./components";
import { useProductDetail, useProductGallery } from "./hooks";
import { formatDetailPrice, buildProductSku } from "./utils";

export default function ProductDetailView() {
  const { id } = useParams();
  const { co } = useSite();
  const [showInquiry, setShowInquiry] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [isGalleryHovered, setIsGalleryHovered] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  const {
    product,
    categoryObj,
    categoryName: _categoryName,
    relatedProducts,
    loading,
    activeTab,
    setActiveTab,
    availableTabs,
    images,
    specs,
    features,
    hasSpecs,
  } = useProductDetail(id);

  const {
    currentImgIdx,
    setImgIdx,
    handlePrevImage,
    handleNextImage,
  } = useProductGallery(images, {
    autoRotate: true,
    intervalMs: 4000,
    paused: showImageModal || isGalleryHovered,
  });

  if (loading) {
    return <ProductDetailSkeleton />;
  }

  if (!product || product.error) {
    return (
      <main className="pt-0 min-h-[60vh] flex flex-col items-center justify-center p-6 bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <EmptyState
          icon="hugeicons:alert-02-alt"
          title="Product not found"
          description="The product you are looking for does not exist or has been removed."
          action={
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[var(--radius-card,8px)] border border-[var(--border-default)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-secondary)] text-[var(--text-primary)] font-bold text-sm transition-all shadow-2xs hover:border-[var(--brand-border)]"
            >
              <Icon icon="hugeicons:arrow-left-01" className="w-4 h-4" />
              <span>Back to Products</span>
            </Link>
          }
        />
      </main>
    );
  }

  const phone = co("phone", "+91 98986 86379");
  const currentPrice = formatDetailPrice(product.price);
  const brand = product.brand || co("name", "VISHAL ENTERPRISE");
  const sku = buildProductSku(product);
  const sizeOptions = specs.Size ? [specs.Size] : [];

  return (
    <main className="pt-0 pb-20 bg-[var(--bg-canvas)] text-[var(--text-primary)] min-h-screen">
      {/* Breadcrumb Navigation Header */}
      <nav aria-label="Breadcrumb" className="border-b border-[var(--border-subtle)] py-3 bg-[var(--bg-surface)]">
        <div className="container flex items-center justify-between flex-wrap gap-3 text-xs sm:text-sm font-medium">
          <div className="flex items-center flex-wrap gap-2">
            <Link to="/" className="text-[var(--text-secondary)] hover:text-[var(--text-brand)] flex items-center gap-1 transition-colors">
              <span>Home</span>
            </Link>
            <Icon icon="hugeicons:arrow-right-01" className="w-3 h-3 text-[var(--text-muted)]" />
            <Link to="/products" className="text-[var(--text-secondary)] hover:text-[var(--text-brand)] transition-colors">
              Products
            </Link>
            {categoryObj && (
              <>
                <Icon icon="hugeicons:arrow-right-01" className="w-3 h-3 text-[var(--text-muted)]" />
                <Link to={`/products?cat=${categoryObj.id}`} className="text-[var(--text-secondary)] hover:text-[var(--text-brand)] transition-colors">
                  {categoryObj.name}
                </Link>
              </>
            )}
            <Icon icon="hugeicons:arrow-right-01" className="w-3 h-3 text-[var(--text-muted)]" />
            <span className="text-[var(--text-primary)] font-semibold truncate max-w-[200px] sm:max-w-none">
              {product.name}
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs text-[var(--text-muted)] shrink-0">
            <span>Item Code: <strong className="text-[var(--text-primary)] font-mono">{sku || "VE-PALLET-1200"}</strong></span>
            <button
              type="button"
              onClick={() => {
                if (navigator.share) {
                  navigator.share({ title: product.name, url: window.location.href }).catch(() => {});
                } else {
                  navigator.clipboard?.writeText(window.location.href);
                  setShareCopied(true);
                  setTimeout(() => setShareCopied(false), 2000);
                }
              }}
              className="inline-flex items-center gap-1.5 text-[var(--text-secondary)] hover:text-[var(--text-brand)] transition-colors cursor-pointer"
            >
              <Icon icon={shareCopied ? "hugeicons:checkmark-circle-02" : "hugeicons:share-01"} className="w-4 h-4" />
              <span>{shareCopied ? "Copied" : "Share"}</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <div className="container mt-6 sm:mt-10 pb-16 lg:pb-20 space-y-12 sm:space-y-16">
        {/* Core Layout Grid: Reordered on mobile (Gallery -> Specs & CTA -> Detailed Tabs) and 7/5 cols on desktop */}
        <section className="flex flex-col lg:grid lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          {/* 1. Gallery Viewport: Order 1 on mobile, 7 cols on desktop */}
          <div className="order-1 lg:order-1 lg:col-span-7 w-full">
            <ProductGallery
              images={images}
              currentImgIdx={currentImgIdx}
              setImg={setImgIdx}
              productName={product.name}
              setShowImageModal={setShowImageModal}
              handlePrevImage={handlePrevImage}
              handleNextImage={handleNextImage}
              onHoverChange={setIsGalleryHovered}
            />
          </div>

          {/* 2. Commercial Specs & Quoting CTA Rail: Order 2 on mobile (immediately accessible), 5 cols & sticky on desktop */}
          <div className="order-2 lg:order-2 lg:col-span-5 w-full lg:sticky lg:top-24">
            <ProductHeaderSpecs
              product={product}
              brand={brand}
              sku={sku}
              currentPrice={currentPrice}
              sizeOptions={sizeOptions}
              setShowInquiry={setShowInquiry}
            />
          </div>
        </section>

        {/* 3. Deep Technical Specifications & Engineering Standards: Full width below core grid */}
        <div className="w-full">
          <ProductTabsSection
            product={product}
            categoryObj={categoryObj}
            specs={specs}
            hasSpecs={hasSpecs}
            features={features}
            tab={activeTab}
            setTab={setActiveTab}
            tabs={availableTabs}
          />
        </div>

        {/* Custom Size & Direct Factory Manufacturing Callout */}
        <section>
          <CtaCard
            badge="Custom Orders"
            badgeVariant="brand"
            badgeIcon="hugeicons:wrench-01"
            title="Need Custom Sizes, Colors, or Your Company Logo?"
            subtitle={`We make pallets and products in any size or specification directly at our Ankleshwar factory. Send us your requirements or call our sales team directly at ${phone}.`}
          >
            <QuoteButton
              type="button"
              text="Request Custom Quote"
              onClick={() => setShowInquiry(true)}
              className="shadow-sm"
            />
            <a
              href={`tel:${phone.replace(/\s+/g, "")}`}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[var(--radius-btn,6px)] border border-[var(--border-subtle)] bg-[var(--bg-surface-secondary)] hover:bg-[var(--bg-surface-tertiary)] hover:border-[var(--border-default)] text-[var(--text-primary)] text-sm font-bold transition-all shadow-2xs whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              <Icon icon="hugeicons:call" className="w-4 h-4 text-[var(--text-brand)] shrink-0" />
              <span>Call Sales Team</span>
            </a>
          </CtaCard>
        </section>

        {/* Related Products Section */}
        {relatedProducts && relatedProducts.length > 0 && (
          <RelatedProductsSection relatedProducts={relatedProducts} />
        )}
      </div>

      {/* Mobile Persistent Sticky Procurement Bar (Thumb-Zone Optimization) */}
      <div className="lg:hidden fixed bottom-[calc(64px+env(safe-area-inset-bottom,0px))] left-0 right-0 z-30 bg-[var(--bg-surface)]/95 backdrop-blur-md border-t border-[var(--border-default)] px-4 py-2.5 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <span className="text-[10px] font-mono font-bold text-[var(--text-muted)] uppercase tracking-wider block truncate">
            {sku ? `REF: ${sku}` : "FACTORY DIRECT"}
          </span>
          <span className="text-xs font-black text-[var(--text-primary)] block truncate">
            {product.name}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={`https://wa.me/919898686379?text=${encodeURIComponent(`Hello Vishal Enterprise, I am requesting quote for: ${product.name}${sku ? ` (REF: ${sku})` : ""}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2.5 !min-h-[44px] !w-[44px] rounded-[var(--radius-btn,6px)] border border-[var(--color-whatsapp)]/40 bg-[var(--color-whatsapp)]/10 hover:bg-[var(--color-whatsapp)]/20 text-[var(--whatsapp-dark)] dark:text-[var(--color-whatsapp)] flex items-center justify-center transition-all decoration-none active:scale-95"
            aria-label="WhatsApp Sales Desk"
            title="WhatsApp Sales Desk"
          >
            <Icon icon="hugeicons:message-chat-01" className="w-5 h-5 text-[var(--color-whatsapp)]" />
          </a>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => setShowInquiry(true)}
            className="!min-h-[44px]"
            icon={<Icon icon="hugeicons:message-chat-01" className="w-4 h-4 mr-1.5" />}
          >
            Request Quote
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {showInquiry && <InquiryModal product={product} onClose={() => setShowInquiry(false)} />}
      </AnimatePresence>

      <ProductImageFullscreenModal
        images={images}
        currentImgIdx={currentImgIdx}
        setImg={setImgIdx}
        productName={product.name}
        isOpen={showImageModal}
        onClose={() => setShowImageModal(false)}
        handlePrevImage={handlePrevImage}
        handleNextImage={handleNextImage}
      />
    </main>
  );
}
