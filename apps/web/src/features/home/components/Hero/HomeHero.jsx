import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { Icon } from "@iconify/react";
import { OptimizedImage } from "@/shared/ui";
import {
  HERO_ICON_MAP as iconMap,
  getOptimizedHeroImage,
  useHeroCarousel,
} from "../../hooks/useHeroCarousel";
import styles from "./Hero.module.css";

export default function HomeHero() {
  const {
    c,
    openInquiryModal,
    isFirstRender,
    slides,
    current,
    setCurrent,
    activeSlide,
    cleanedPhone,
    handlePrev,
    handleNext,
    backdropImage,
    loadSlideFallback,
  } = useHeroCarousel({ intervalMs: 8000 });

  const heroRef = useRef(null);
  const hexagonCardRef = useRef(null);

  if (c("show_hero", "1") === "0") return null;

  return (
    <section
      ref={heroRef}
      className={styles.hero}
      id="home-hero-redesign"
    >
      {/* Background Diagonal Split Elements */}
      <div className={styles.slantBgGreen} />
      <div className={styles.slantBgDark} />

      {/* Thematic Industrial Background Image */}
      <div
        className="absolute inset-0 z-[2] pointer-events-none overflow-hidden select-none"
        style={{ clipPath: "polygon(0 0, 62% 0, 48% 100%, 0 100%)" }}
        aria-hidden="true"
      >
        {backdropImage && (
          <img
            src={backdropImage}
            alt=""
            width="1600"
            height="900"
            className="w-full h-full object-cover object-center opacity-60 brightness-85 contrast-105 mix-blend-luminosity scale-105 pointer-events-none"
            loading="lazy"
            fetchPriority="low"
            decoding="async"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[var(--neutral-950)]/60 via-transparent to-[var(--neutral-950)]/50 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--neutral-950)]/70 via-transparent to-[var(--neutral-950)]/40 pointer-events-none" />
      </div>

      {/* Decorative Dotted Grids */}
      <div className={styles.dotsPatternLeft} />
      <div className={styles.dotsPatternRightTop} />
      <div className={styles.dotsPatternRightBottom} />

      <div className="container relative z-10">
        <div className={styles.heroGrid}>
          {/* Left Content Column */}
          <div className={styles.heroLeft}>
            <div
              key={current}
              className={styles.heroLeftTopGroup}
            >
              {/* Manufacturer Badge */}
              <div className={styles.badge}>
                <div className={styles.badgeIconWrapper}>
                  <Icon icon="hugeicons:factory" className={styles.badgeIcon} />
                </div>
                <span className={styles.badgeText}>{activeSlide.badge}</span>
              </div>

              {/* Headline */}
              <h1 className={styles.headline}>
                <span className={styles.titleLime}>
                  {activeSlide.titleLime}
                </span>
                <span className={styles.titleWhite}>
                  {activeSlide.titleWhite}
                </span>
              </h1>

              {/* Headline Underline Accent */}
              <div className={styles.underlineAccent}>
                <span className={styles.underlineLine} />
                <span className={styles.underlineDot} />
              </div>

              {/* Description */}
              <p className={styles.description}>
                {activeSlide.desc}
              </p>
            </div>

            {/* Feature Panel */}
            <div
              key={`features-${current}`}
              className={styles.featurePanel}
            >
              {activeSlide.features.map((feat, idx) => {
                const iconName = iconMap[feat.icon] || "hugeicons:security-check";
                return (
                  <div
                    key={idx}
                    className={`${styles.featureColumn} transition-transform duration-200 hover:-translate-y-0.5`}
                  >
                    <div
                      className={`${styles.featureIconRing} transition-transform duration-200 hover:scale-110`}
                    >
                      <Icon icon={iconName} className={styles.featureIcon} />
                    </div>
                    <span className={styles.featureTitle}>{feat.title}</span>
                    <p className={styles.featureDesc}>{feat.text}</p>
                  </div>
                );
              })}
            </div>

            {/* CTA Row & Actions */}
            <div className={styles.ctaRow}>
              <div className="inline-block transition-transform duration-150 hover:scale-[1.03] active:scale-[0.97]">
                <Link to="/products" className="exploreBtnGlobal">
                  <span>{c("hero_cta_primary", "Explore products")}</span>
                  <span className="inline-flex items-center transition-transform duration-200">
                    <Icon icon="hugeicons:arrow-right-01" className="exploreBtnArrowGlobal" />
                  </span>
                </Link>
              </div>
              <button
                type="button"
                onClick={() =>
                  openInquiryModal({
                    source: "Home Hero Quick RFQ",
                    productName: activeSlide.category,
                    category: activeSlide.category.includes("Pallet")
                      ? "Pallets"
                      : activeSlide.category.includes("Lumber")
                      ? "Lumber"
                      : "Benches",
                  })
                }
                className="inline-flex items-center gap-2 px-5 py-3 border border-white/20 hover:border-white/40 hover:bg-white/10 text-white text-xs font-bold uppercase tracking-wider rounded transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Icon icon="hugeicons:document-attachment" width="16" height="16" />
                <span>Request Bulk Quote</span>
              </button>
            </div>
          </div>

          {/* Right Product Showcase Column */}
          <div className={styles.heroRight}>
            <div className={styles.productShowcase}>
              <div
                ref={hexagonCardRef}
                id="hero-product-hexagon-frame"
                className={styles.productFrameWrapper}
              >
                {/* Navigation Chevron Buttons stuck directly to hexagon sides */}
                <button
                  id="hero-hexagon-chevron-prev"
                  type="button"
                  onClick={handlePrev}
                  className={`${styles.chevronBtn} ${styles.chevronBtnLeft} ${styles.hexagonSideBtn}`}
                  aria-label="Previous Slide"
                >
                  <Icon icon="hugeicons:arrow-left-01" className="w-6 h-6 text-white" />
                </button>
                <button
                  id="hero-hexagon-chevron-next"
                  type="button"
                  onClick={handleNext}
                  className={`${styles.chevronBtn} ${styles.chevronBtnRight} ${styles.hexagonSideBtn}`}
                  aria-label="Next Slide"
                >
                  <Icon icon="hugeicons:arrow-right-01" className="w-6 h-6 text-white" />
                </button>

                {/* Hexagonal Geometric SVG Frame with Full-Screen Clipped Image and 3D Pedestal Stage */}
                <svg
                  className={styles.productFrameSvg}
                  viewBox="0 0 500 520"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    {/* Radial Spotlight Gradient for Product Stage */}
                    <radialGradient id="stageSpotlight" cx="50%" cy="52%" r="50%">
                      <stop offset="0%" stopColor="var(--brand-green)" stopOpacity="0.14" />
                      <stop offset="50%" stopColor="var(--brand-navy)" stopOpacity="0.04" />
                      <stop offset="100%" stopColor="var(--bg-primary)" stopOpacity="0" />
                    </radialGradient>

                    {/* Floor Perspective Pedestal Shadow */}
                    <radialGradient id="floorShadowGrad" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="var(--brand-navy)" stopOpacity="0.28" />
                      <stop offset="60%" stopColor="var(--brand-navy)" stopOpacity="0.08" />
                      <stop offset="100%" stopColor="var(--brand-navy)" stopOpacity="0" />
                    </radialGradient>

                    <clipPath id="heroHexagonClip">
                      <path
                        d="M 250 42 
                           C 270 42, 430 118, 438 131 
                           C 446 144, 446 376, 438 389 
                           C 430 402, 270 478, 250 478 
                           C 230 478, 70 402, 62 389 
                           C 54 376, 54 144, 62 131 
                           C 70 118, 230 42, 250 42 Z"
                      />
                    </clipPath>
                  </defs>

                  {/* Outer White Hexagonal Card with Soft 3D Multi-Layer Shadow */}
                  <path
                    d="M 250 15 
                       C 275 15, 455 100, 465 115 
                       C 475 130, 475 390, 465 405 
                       C 455 420, 275 505, 250 505 
                       C 225 505, 45 420, 35 405 
                       C 25 390, 25 130, 35 115 
                       C 45 100, 225 15, 250 15 Z"
                    fill="var(--white)"
                  />

                  {/* Specular Inner Top Highlight Line for 3D Beveled Feel */}
                  <path
                    d="M 50 120 
                       C 60 108, 225 24, 250 24 
                       C 275 24, 440 108, 450 120"
                    fill="none"
                    stroke="rgba(255, 255, 255, 0.95)"
                    strokeWidth="3"
                  />

                  {/* Full-Screen Product Image Clipped to Hexagon with Framer Motion Transition */}
                  <g clipPath="url(#heroHexagonClip)">
                    <foreignObject x="0" y="0" width="500" height="520">
                      <div style={{ width: "100%", height: "100%", backgroundColor: "var(--white)", position: "relative", overflow: "hidden" }}>
                        {/* 3D Pedestal Spotlight Backdrop */}
                        <div
                          style={{
                            position: "absolute",
                            inset: 0,
                            background: "radial-gradient(circle at 50% 50%, rgba(120, 191, 69, 0.16) 0%, rgba(6, 26, 38, 0.04) 55%, transparent 75%)",
                            pointerEvents: "none",
                          }}
                        />

                        <div
                          key={current}
                          style={{
                            position: "absolute",
                            inset: 0,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            padding: "20px",
                            zIndex: 2,
                          }}
                        >
                          <OptimizedImage
                            src={getOptimizedHeroImage(activeSlide.image)}
                            fallbackSrc={activeSlide.fallbackSrc}
                            onError={() => loadSlideFallback(current)}
                            alt={activeSlide.titleWhite}
                            loading="eager"
                            fetchPriority="high"
                            instant={isFirstRender}
                            showSkeleton={false}
                            width="500"
                            height="500"
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "contain",
                              display: "block",
                              filter: "none",
                            }}
                          />
                        </div>
                      </div>
                    </foreignObject>
                  </g>

                  {/* Inset Green Accent Stroke Frame Overlaid on Image */}
                  <path
                    d="M 250 42 
                       C 270 42, 430 118, 438 131 
                       C 446 144, 446 376, 438 389 
                       C 430 402, 270 478, 250 478 
                       C 230 478, 70 402, 62 389 
                       C 54 376, 54 144, 62 131 
                       C 70 118, 230 42, 250 42 Z"
                    fill="none"
                    stroke="var(--brand)"
                    strokeWidth="2.5"
                  />
                </svg>
              </div>

              {/* Bottom Controls Row: Pagination Dots + Assistance Card */}
              <div className={styles.bottomControlsRow}>
                {/* Pagination Dots */}
                <div className={styles.paginationDots}>
                  <div className={styles.paginationTrack}>
                    {slides.map((slide, idx) => (
                      <button
                        type="button"
                        key={idx}
                        onClick={() => setCurrent(idx)}
                        className={`${styles.paginationDot} transition-transform duration-150 hover:scale-125 active:scale-90 ${
                          idx === current ? styles.paginationDotActive : ""
                        }`}
                        aria-label={`Go to slide ${idx + 1}: ${slide.titleWhite}`}
                        title={slide.titleWhite}
                      />
                    ))}
                  </div>
                </div>

                {/* Floating Assistance Card */}
                <div
                  className={`${styles.assistanceCard} transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-lg)]`}
                >
                  <div className={styles.assistanceIconCircle}>
                    <Icon icon="hugeicons:customer-service" className="w-5 h-5 text-white" />
                  </div>
                  <div className={styles.assistanceTextGroup}>
                    <span className={styles.assistanceLabel}>{c("hero_assistance_title", "Need assistance?")}</span>
                    <span className={styles.assistanceSub}>
                      {c("hero_assistance_sub", "Our team is ready to help you find the right solution.")}
                    </span>
                  </div>
                  <a
                    href={`tel:${cleanedPhone}`}
                    className={`${styles.assistanceBtn} transition-transform duration-150 hover:scale-105 active:scale-95`}
                  >
                    <Icon icon="hugeicons:call" className="w-3.5 h-3.5 text-inherit" />
                    <span>{c("hero_assistance_btn", "Contact us")}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
