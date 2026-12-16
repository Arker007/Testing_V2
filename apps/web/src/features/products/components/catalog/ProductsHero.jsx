import React from "react";
import { useSite } from "../../../../shared/context/SiteContext";
import { PageHero } from "@/shared/ui";
import productsHeroBg from "@assets/images/backgrounds/high_load_capacity_1785866759510.webp";

export default function ProductsHero({ activeCategory }) {
  const { c } = useSite();

  const breadcrumbs = [
    { label: "Home", to: "/" },
    { label: "Products", to: activeCategory && activeCategory !== "All" ? "/products" : undefined },
    ...(activeCategory && activeCategory !== "All" ? [{ label: activeCategory }] : []),
  ];

  return (
    <PageHero
      breadcrumbs={breadcrumbs}
      bgImage={productsHeroBg}
      bgOpacity="opacity-60"
      tag={c("products_hero_tag", "100% Recycled Plastic Products")}
      tagIcon="hugeicons:package"
      title={c("products_hero_title", "Heavy-Duty Pallets, Planks & Outdoor Benches")}
      description={c(
        "products_hero_subtitle",
        "Browse durable recycled plastic pallets, weather-proof lumber profiles, and garden benches built to last a lifetime. 100% rot-proof, termite-proof, and maintenance-free."
      )}
    />
  );
}

