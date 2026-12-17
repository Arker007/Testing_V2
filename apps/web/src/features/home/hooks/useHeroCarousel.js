import { useState, useEffect, useMemo, useCallback } from "react";
import { useSite } from "@/shared/context/SiteContext";

import recycledPlasticProfiles from "../../../assets/images/marketing/recycled_plastic_profiles_1785866736886.webp";
import highLoadCapacity from "../../../assets/images/backgrounds/high_load_capacity_1785866759510.webp";
import weatherResistantBg from "../../../assets/images/backgrounds/weather_resistant_bg_1785866780021.webp";

export const HERO_ICON_MAP = {
  ShieldCheck: "hugeicons:security-check",
  Link2: "hugeicons:award-01",
  Droplets: "hugeicons:droplet",
  Wrench: "hugeicons:flash",
  Leaf: "hugeicons:recycle-01",
  Check: "hugeicons:checkmark-circle-02",
  Eye: "hugeicons:star",
  Plane: "hugeicons:truck-delivery",
  Waves: "hugeicons:droplet",
};

export function getOptimizedHeroImage(imgSrc) {
  if (!imgSrc) return "";
  if (imgSrc.includes(".webp") && !imgSrc.includes("_medium.webp") && !imgSrc.includes("_thumb.webp")) {
    return imgSrc.replace(".webp", "_medium.webp");
  }
  return imgSrc;
}

export function useHeroCarousel({ intervalMs = 8000, defaultBadge = "100% Rot-Proof & Termite-Free" } = {}) {
  const { c, co, openInquiryModal } = useSite();
  const [isFirstRender, setIsFirstRender] = useState(true);
  const [current, setCurrent] = useState(2);

  useEffect(() => {
    setIsFirstRender(false);
  }, []);

  const slides = useMemo(() => [
    {
      category: c("home_slide1_category", "Recycled Plastic Lumber"),
      badge: c("home_slide1_badge", defaultBadge),
      titleLime: c("home_slide1_title_accent", "RECYCLED"),
      titleWhite: c("home_slide1_title_main", "PLASTIC LUMBER"),
      desc: c(
        "home_slide1_desc",
        "Heavy-duty recycled plastic planks and posts built to replace wood. Never rots, never splinters, and requires zero painting or maintenance for 50+ years of outdoor use."
      ),
      image: "/uploads/products/categories/plastic-lumber-1770446410430-0.webp",
      fallbackSrc: recycledPlasticProfiles,
      features: [
        { icon: "ShieldCheck", title: c("home_slide1_f1_title", "Built to Last"), text: c("home_slide1_f1_desc", "50+ years of outdoor strength without decaying") },
        { icon: "Droplets", title: c("home_slide1_f2_title", "100% Weatherproof"), text: c("home_slide1_f2_desc", "Never rots, swells, or cracks in rain or sun") },
        { icon: "Wrench", title: c("home_slide1_f3_title", "Heavy Strength"), text: c("home_slide1_f3_desc", "Solid load-bearing planks for decks, fences & walkways") },
        { icon: "Leaf", title: c("home_slide1_f4_title", "Eco-Friendly"), text: c("home_slide1_f4_desc", "100% recycled polymer material that saves trees") },
      ],
    },
    {
      category: c("home_slide2_category", "Heavy-Duty Plastic Pallets"),
      badge: c("home_slide2_badge", defaultBadge === "100% Rot-Proof & Termite-Free" ? "Warehouse & Export Ready" : defaultBadge),
      titleLime: c("home_slide2_title_accent", "HEAVY-DUTY"),
      titleWhite: c("home_slide2_title_main", "PLASTIC PALLETS"),
      desc: c(
        "home_slide2_desc",
        "High-strength plastic pallets built for warehouses, cold storage, and export shipping. Zero fumigation delays, splinter-free, and easy to wash clean."
      ),
      image: "/uploads/products/pallets/pallets-1770374237161-67758.webp",
      fallbackSrc: highLoadCapacity,
      features: [
        { icon: "ShieldCheck", title: c("home_slide2_f1_title", "Heavy Duty"), text: c("home_slide2_f1_desc", "Handles up to 4,000 kg static warehouse loads") },
        { icon: "Droplets", title: c("home_slide2_f2_title", "Hose Cleanable"), text: c("home_slide2_f2_desc", "Impermeable to water, oils, and chemical spills") },
        { icon: "Plane", title: c("home_slide2_f3_title", "Export Ready"), text: c("home_slide2_f3_desc", "No bug fumigation needed for international shipping") },
        { icon: "Leaf", title: c("home_slide2_f4_title", "100% Recyclable"), text: c("home_slide2_f4_desc", "Durable multi-year lifespan with scrap buyback value") },
      ],
    },
    {
      category: c("home_slide3_category", "Outdoor Benches & Tables"),
      badge: c("home_slide3_badge", defaultBadge === "100% Rot-Proof & Termite-Free" ? "100% Weatherproof" : defaultBadge),
      titleLime: c("home_slide3_title_accent", "WEATHERPROOF"),
      titleWhite: c("home_slide3_title_main", "GARDEN BENCHES"),
      desc: c(
        "home_slide3_desc",
        "Heavy-duty outdoor benches and picnic tables built for gardens, parks, schools, and commercial properties. Zero splinters, comfortable, and withstands all seasons."
      ),
      image: "/uploads/products/categories/garden-bench-1770446422580-0.webp",
      fallbackSrc: weatherResistantBg,
      features: [
        { icon: "ShieldCheck", title: c("home_slide3_f1_title", "All-Weather"), text: c("home_slide3_f1_desc", "Handles scorching sun, heavy rain, and winter cold") },
        { icon: "Link2", title: c("home_slide3_f2_title", "Zero Maintenance"), text: c("home_slide3_f2_desc", "Never needs painting, varnishing, or termite spray") },
        { icon: "Eye", title: c("home_slide3_f3_title", "Safe & Smooth"), text: c("home_slide3_f3_desc", "Splinter-free surface safe for kids, pets, and visitors") },
        { icon: "Leaf", title: c("home_slide3_f4_title", "Eco-Friendly"), text: c("home_slide3_f4_desc", "Made from clean recycled plastic to protect nature") },
      ],
    },
  ], [c, defaultBadge]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [current, slides.length, intervalMs]);

  const handlePrev = useCallback(() => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  const handleNext = useCallback(() => {
    setCurrent((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const activeSlide = slides[current];
  const heroPhone = c("hero_assistance_phone", co("phone", "+91 98986 86379"));
  const cleanedPhone = heroPhone.replace(/\s+/g, "");

  return {
    c,
    co,
    openInquiryModal,
    isFirstRender,
    slides,
    current,
    setCurrent,
    activeSlide,
    cleanedPhone,
    handlePrev,
    handleNext,
    backdropImage: recycledPlasticProfiles,
  };
}
