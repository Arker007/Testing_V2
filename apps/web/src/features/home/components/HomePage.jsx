import React, { lazy, Suspense } from "react";
import useDocumentTitle from "../../../shared/hooks/useDocumentTitle";
import useMediaQuery from "../../../shared/hooks/useMediaQuery";
import { useSite } from "../../../shared/context/SiteContext";
import styles from "../home.module.css";
import HomeHero from "./Hero/HomeHero";
import TrustedBySection from "./TrustedBy/TrustedBySection";
import ProductsShowcase from "./ProductsShowcase";
import { SectionHeader } from "@/shared/ui";

const HomeHeroMobile = lazy(() => import("./Hero/HomeHeroMobile"));
const PlasticVsWoodComparison = lazy(() => import("./Comparison/PlasticVsWoodComparison"));
const FeaturesSection = lazy(() => import("./Features/FeaturesSection"));
const IndustriesGrid = lazy(() => import("./Industries/IndustriesGrid"));
const HomeCtaSection = lazy(() => import("./Cta/HomeCtaSection"));

export default function HomePage() {
  const { c, co } = useSite();
  const isMobile = useMediaQuery("(max-width: 767px)");

  useDocumentTitle(
    c("meta_home_title", `${co("name", "VISHAL ENTERPRISE")} | Recycled Plastic Manufacturer India`),
    c(
      "meta_home_desc",
      "India's leading manufacturer of recycled plastic pallets, HDPE granules, plastic lumber & industrial containers. GST Registered."
    )
  );

  return (
    <div className={styles.main}>
      {isMobile ? (
        <Suspense fallback={<div className="min-h-[520px] bg-[var(--neutral-950)]" />}>
          <HomeHeroMobile />
        </Suspense>
      ) : (
        <HomeHero />
      )}
      <TrustedBySection />

      {/* Product Categories Grid */}
      {c("show_categories", "1") !== "0" && (
        <section className={styles.categoriesSection}>
          <div className="container">
            <SectionHeader
              eyebrow={c("categories_eyebrow", "Product Ecosystem")}
              title={c("categories_title", "High-Performance Recycled Alternatives")}
              subtitle={c(
                "categories_subtitle",
                "Replacing conventional lumber, steel, and concrete with carbon-negative structural materials that require absolutely zero maintenance."
              )}
            />
            <ProductsShowcase />
          </div>
        </section>
      )}

      {/* Below-the-fold sections lazy-loaded to keep initial Home bundle and INP minimal */}
      <Suspense fallback={null}>
        <PlasticVsWoodComparison />

        <div className={styles.belowFoldSection}>
          <FeaturesSection />
          <IndustriesGrid />
          <HomeCtaSection />
        </div>
      </Suspense>
    </div>
  );
}
