import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { Icon } from "@iconify/react";
import { OptimizedImage } from "@/shared/ui";
import {
  HERO_ICON_MAP as iconMap,
  getOptimizedHeroImage as getOptimizedMobileHeroImage,
  useHeroCarousel,
} from "../../hooks/useHeroCarousel";
import styles from "./Hero.module.css";

export default function HomeHeroMobile() {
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
  } = useHeroCarousel({ intervalMs: 7000, defaultBadge: "MANUFACTURER & SUPPLIER" });

  const heroRef = useRef(null);
  const hexagonCardRef = useRef(null);

  if (c("show_hero", "1") === "0") return null;

  return (
    <section
      ref={heroRef}
      className="relative w-full dark-context min-h-screen flex flex-col pt-8 pb-8 font-sans overflow-x-hidden"
      style={{ background: "var(--hero-gradient, linear-gradient(135deg, var(--neutral-950) 0%, var(--neutral-950) 55%, var(--neutral-800) 100%))" }}
      id="home-hero-mobile"
    >
      {/* Thematic Industrial Background Image */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden select-none" aria-hidden="true">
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
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--neutral-950)]/60 via-transparent to-[var(--neutral-950)]/60 pointer-events-none" />
      </div>

      {/* Top right dots pattern */}
      <div className="absolute top-4 right-4 grid grid-cols-4 gap-2 opacity-10 pointer-events-none z-0">
        {Array.from({ length: 16 }).map((_, i) => (
          <div key={i} className="w-1 h-1 bg-white rounded-full"></div>
        ))}
      </div>

      <div className="w-full max-w-[1280px] px-5 sm:px-6 md:px-8 mx-auto relative z-10 flex flex-col">
        
        {/* Responsive Grid Layout to maximize space usage and maintain visual structure */}
        <div className={`mb-4 pt-4 items-center ${styles.mobileGrid}`}>
          
          {/* Left Column: Badge, Title, Underline, and Description/Button (only for screens >= 615px) */}
          <div className="flex flex-col">
            {/* Badge */}
            <div className="inline-flex items-center gap-[0.75rem] bg-[var(--neutral-950)] border border-white/12 py-2 pl-3 pr-5 mb-5 w-fit shadow-[var(--shadow-md)] backdrop-blur-md rounded-[8px]">
              <div className="flex items-center justify-center bg-transparent text-[var(--brand)] pr-3 border-r border-white/12 rounded-none">
                <Icon icon="hugeicons:factory" className="w-6 h-6" />
              </div>
              <span className="text-[0.8rem] font-extrabold tracking-[0.05em] text-white uppercase">{activeSlide.badge}</span>
            </div>

            <div key={current} className="flex flex-col w-full">
              {/* Title */}
              <h1 className="text-[32px] sm:text-4xl font-black uppercase leading-[1.05] mb-4 tracking-tight">
                <span className="text-[var(--brand)] block mb-1">
                  {activeSlide.titleLime}
                </span>
                <span className="text-white block">
                  {activeSlide.titleWhite}
                </span>
              </h1>

              {/* Headline Underline Accent */}
              <div className="flex items-center gap-2 mt-1 mb-6">
                <span className="h-[3px] w-[90px] bg-[var(--brand)] rounded-sm" />
                <span className="h-[7px] w-[7px] bg-[var(--brand)] rounded-full" />
              </div>

              {/* Description (visible on screens >= 615px) */}
              <p className={`text-[13px] text-slate-200 leading-relaxed mb-6 pr-2 font-medium ${styles.descDesktop}`}>
                {activeSlide.desc}
              </p>

              {/* Button (visible on screens >= 615px) */}
              <div className={`justify-start w-full mt-2 ${styles.btnDesktop}`}>
                <div className="inline-block w-fit transition-transform duration-150 hover:scale-[1.03] active:scale-[0.97]">
                  <Link to="/products" className="exploreBtnGlobal">
                    <span>{c("hero_cta_primary", "Explore products")}</span>
                    <span className="inline-flex items-center">
                      <Icon icon="hugeicons:arrow-right-02" className="exploreBtnArrowGlobal" />
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Hexagon Card + Pagination Capsule */}
          <div className="flex flex-col items-center justify-center w-full">
            <div key={current} className="flex flex-col w-full items-center justify-center">
              {/* Centered Hexagon Product Card with Navigation Chevrons */}
              <div className={`flex justify-center items-center my-6 h-[260px] w-full z-10 ${styles.hexagonContainer}`}>
                <div
                  ref={hexagonCardRef}
                  id="mobile-hero-product-hexagon-frame"
                  className="relative mx-auto w-[250px] h-[260px] flex items-center justify-center"
                >
                  {/* Navigation Chevron Buttons stuck directly to hexagon sides */}
                  <button
                    id="mobile-hero-chevron-prev"
                    type="button"
                    onClick={handlePrev}
                    className={`${styles.chevronBtn} ${styles.chevronBtnLeft} ${styles.hexagonSideBtn}`}
                    aria-label="Previous Slide"
                  >
                    <Icon icon="hugeicons:arrow-left-01" className="w-5 h-5 text-white" />
                  </button>
                  <button
                    id="mobile-hero-chevron-next"
                    type="button"
                    onClick={handleNext}
                    className={`${styles.chevronBtn} ${styles.chevronBtnRight} ${styles.hexagonSideBtn}`}
                    aria-label="Next Slide"
                  >
                    <Icon icon="hugeicons:arrow-right-01" className="w-5 h-5 text-white" />
                  </button>

                  <svg
                    className="w-full h-full drop-shadow-2xl pointer-events-none"
                    viewBox="0 0 500 520"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                      <defs>
                        <radialGradient id="stageSpotlight" cx="50%" cy="52%" r="50%">
                          <stop offset="0%" stopColor="var(--brand-green)" stopOpacity="0.14" />
                          <stop offset="50%" stopColor="var(--brand-navy)" stopOpacity="0.04" />
                          <stop offset="100%" stopColor="var(--bg-primary)" stopOpacity="0" />
                        </radialGradient>
                        <clipPath id="heroHexagonClipMobile">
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
                      {/* Outer White Hexagonal Card */}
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
                      {/* Specular Inner Top Highlight Line */}
                      <path
                        d="M 50 120
                            C 60 108, 225 24, 250 24
                            C 275 24, 440 108, 450 120"
                        fill="none"
                        stroke="rgba(255, 255, 255, 0.95)"
                        strokeWidth="3"
                      />
                      {/* Full-Screen Product Image Clipped to Hexagon with Framer Motion */}
                      <g clipPath="url(#heroHexagonClipMobile)">
                        <foreignObject x="0" y="0" width="500" height="520">
                          <div className="w-full h-full bg-white relative overflow-hidden">
                            <div
                              style={{
                                position: "absolute",
                                inset: 0,
                                background: "radial-gradient(circle at 50% 50%, rgba(152, 209, 42, 0.16) 0%, rgba(11, 47, 99, 0.04) 55%, transparent 75%)",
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
                                src={getOptimizedMobileHeroImage(activeSlide.image)}
                                fallbackSrc={activeSlide.fallbackSrc}
                                onError={() => loadSlideFallback(current)}
                                alt={activeSlide.titleWhite}
                                loading="eager"
                                fetchPriority="high"
                                instant={isFirstRender}
                                showSkeleton={false}
                                width="500"
                                height="520"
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
                      {/* Inset Green Accent Stroke Frame */}
                      <path
                        d="M 250 42
                            C 270 42, 430 118, 438 131
                            C 446 144, 446 376, 438 389
                            C 430 402, 270 478, 250 478
                            C 230 478, 70 402, 62 389
                            C 54 376, 54 144, 62 131
                            C 70 118, 230 42, 250 42 Z"
                        fill="none"
                        stroke="var(--brand-primary)"
                        strokeWidth="2.5"
                      />
                    </svg>
                  </div>
                </div>

                {/* Pagination Capsule matching desktop */}
                <div className="flex justify-center items-center mb-6 w-full">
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
                </div>
              </div>
            </div>

        </div>

        {/* Description & Button (only visible on true portrait mobile < 615px, rendered below the hexagon to maintain stacking order) */}
        <div key={`desc-${current}`} className={`flex flex-col w-full mb-6 ${styles.descMobile}`}>
          {/* Description */}
          <p className="text-[13px] text-slate-200 leading-relaxed mb-6 pr-2 font-medium">
            {activeSlide.desc}
          </p>

          {/* Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 w-full mt-2">
            <div className="inline-block w-fit transition-transform duration-150 hover:scale-[1.03] active:scale-[0.97]">
              <Link to="/products" className="exploreBtnGlobal">
                <span>{c("hero_cta_primary", "Explore products")}</span>
                <span className="inline-flex items-center">
                  <Icon icon="hugeicons:arrow-right-02" className="exploreBtnArrowGlobal" />
                </span>
              </Link>
            </div>
            <button
              type="button"
              onClick={() =>
                openInquiryModal({
                  source: "Home Hero Mobile Quick RFQ",
                  productName: activeSlide.category,
                })
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-white/20 text-white text-xs font-bold uppercase tracking-wider rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Quick RFQ</span>
            </button>
          </div>
        </div>

        {/* Features Grid */}
        <div key={`feat-${current}`} className="mb-10 w-full">
          <div className="grid grid-cols-2 gap-0 border-t border-b border-white/5 py-1">
            {activeSlide.features.slice(0, 4).map((feat, idx) => {
              const iconName = iconMap[feat.icon] || "hugeicons:security-check";
              return (
                <div
                  key={idx}
                  className="p-4 sm:p-5 flex flex-col items-center text-center gap-2 bg-transparent"
                  style={{
                    borderBottom: (idx === 0 || idx === 1) ? "1px solid var(--border-on-dark, rgba(255, 255, 255, 0.12))" : "none",
                    borderRight: (idx % 2 === 0) ? "1px solid var(--border-on-dark, rgba(255, 255, 255, 0.12))" : "none",
                  }}
                >
                  <div className="w-[34px] h-[34px] shrink-0 rounded-full border-2 border-[var(--brand-primary)] bg-transparent flex items-center justify-center text-[var(--brand-primary)] mb-1">
                    <Icon icon={iconName} className="w-[16px] h-[16px]" style={{ color: "var(--brand-primary)" }} />
                  </div>
                  <div className="flex flex-col items-center justify-center w-full">
                    <span className="text-white text-[11px] font-bold uppercase tracking-wider leading-tight text-center">{feat.title}</span>
                    <span className="text-slate-300 text-[10px] font-medium leading-normal mt-1.5 max-w-[140px] text-center">{feat.text}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Floating Assistance Card */}
        <div className="flex flex-row items-center justify-between gap-2 bg-white border border-[var(--color-split)] py-3 px-3.5 rounded-[8px] shadow-[0_10px_30px_rgba(0,0,0,0.08)] mb-8 w-full max-w-full transition-transform duration-200 hover:-translate-y-0.5">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-[38px] h-[38px] rounded-[8px] bg-[var(--brand)] shrink-0">
              <Icon icon="hugeicons:customer-service" className="w-[20px] h-[20px] text-white" />
            </div>
            
            <div className="flex flex-col gap-0.5">
              <span className="text-[var(--brand-navy)] text-[11px] font-bold tracking-normal">{c("hero_assistance_title", "Need assistance?")}</span>
              <span className="text-slate-500 text-[9.5px] font-medium leading-snug max-w-[140px]">
                {c("hero_assistance_sub", "Our team is ready to help you find the right solution.")}
              </span>
            </div>
          </div>
          
          <a
            href={`tel:${cleanedPhone}`}
            className="flex items-center justify-center gap-1.5 bg-[var(--brand-navy)] border border-[var(--brand-navy)] !text-white py-2 px-3 rounded-[8px] text-[10px] font-bold uppercase transition-all active:scale-95 hover:bg-[var(--brand)] hover:border-[var(--brand)] hover:!text-[var(--brand-navy)] shrink-0"
          >
            <Icon icon="hugeicons:call" className="w-3.5 h-3.5 !text-white" />
            <span className="!text-white">{c("hero_assistance_btn", "Contact us")}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
