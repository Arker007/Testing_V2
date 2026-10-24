import React from "react";
import useDocumentTitle from "../../../shared/hooks/useDocumentTitle";
import { useSite } from "../../../shared/context/SiteContext";
import { ProcessSection } from "../../home";
import { Icon } from "@iconify/react";
import { CtaCard, QuoteButton, PageHero, Badge } from "@/shared/ui";
import mfgHeroBg from "@assets/images/backgrounds/custom_manufacturing_bg_1785866818566.jpg";

export default function ManufacturingPage() {
  const { c, co } = useSite();

  useDocumentTitle(
    c("meta_manufacturing_title", `Manufacturing Process | ${co("name", "VISHAL ENTERPRISE")}`),
    c(
      "meta_manufacturing_desc",
      "Discover our advanced eco-friendly plastic recycling and high-pressure extrusion process. GST registered production."
    )
  );

  return (
    <main className="bg-[var(--bg-canvas)] text-[var(--text-primary)] min-h-screen pb-16 overflow-x-hidden">
      {/* Page Hero */}
      <PageHero
        breadcrumbs={[
          { label: "Home", to: "/" },
          { label: "Manufacturing" },
        ]}
        bgImage={mfgHeroBg}
        bgOpacity="opacity-60"
        tag={c("mfg_hero_tag", "Direct Factory Manufacturing")}
        tagIcon="hugeicons:settings-01"
        title={c("mfg_hero_title", "How We Turn Recycled Plastic Into High-Strength Products")}
        description={c(
          "mfg_hero_sub",
          "At our Gujarat manufacturing facility, we clean, melt, and mold recycled plastic into solid, heavy-duty pallets and lumber that outperform wood in every environment."
        )}
      />


      {/* Embedded Process Section */}
      <div className="relative z-10 mt-0 pt-0">
        <ProcessSection />
      </div>

      {/* Manufacturing Advantages / Tech Stats */}
      <section className="py-16 px-4 bg-[var(--bg-surface-secondary)] border-t border-[var(--border-subtle)]">
        <div className="container">
          <div className="text-center mb-12">
            <div className="mb-4">
              <Badge variant="eyebrow" size="lg" icon="hugeicons:star">
                Quality & Testing
              </Badge>
            </div>
            <h2 className="text-3xl font-black text-[var(--text-primary)] tracking-tight">Built Strong, Tested for Everyday Reliability</h2>
            <p className="text-[var(--text-secondary)] text-sm max-w-lg mx-auto mt-2">
              Every production batch is tested for maximum weight capacity, weather durability, and smooth finish before leaving our facility.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="feature-card-item">
              <div className="feature-card-media">
                <img
                  src="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=800&auto=format&fit=crop"
                  alt="Automated computerized extrusion and thermal processing"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="feature-card-top">
                <div className="feature-icon-wrapper">
                  <Icon icon="hugeicons:cpu" className="w-6 h-6" />
                </div>
                <span className="feature-tag">High Precision</span>
              </div>
              <h3>Consistent Solid Core</h3>
              <p>
                Advanced molding ensures solid, bubble-free plastic profiles and pallets with uniform density that won't crack or warp under heavy loads.
              </p>
            </div>

            <div className="feature-card-item">
              <div className="feature-card-media">
                <img
                  src="https://images.unsplash.com/photo-1581092335397-9583fe92d232?q=80&w=800&auto=format&fit=crop"
                  alt="Standardized testing protocols for structural tolerance"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="feature-card-top">
                <div className="feature-icon-wrapper">
                  <Icon icon="hugeicons:award-01" className="w-6 h-6" />
                </div>
                <span className="feature-tag">Quality Tested</span>
              </div>
              <h3>Rigorous Load Testing</h3>
              <p>
                Every batch is verified for drop resistance, load limits, and all-weather outdoor performance under extreme monsoon rain and hot sun.
              </p>
            </div>

            <div className="feature-card-item">
              <div className="feature-card-media">
                <img
                  src="https://images.unsplash.com/photo-1500651230702-0e2d8a49d4ad?q=80&w=800&auto=format&fit=crop"
                  alt="Non-toxic chemical-free agricultural recycled lumber"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="feature-card-top">
                <div className="feature-icon-wrapper">
                  <Icon icon="hugeicons:shield-check" className="w-6 h-6" />
                </div>
                <span className="feature-tag">Non-Toxic</span>
              </div>
              <h3>100% Chemical & Toxin Free</h3>
              <p>
                Unlike chemically-treated timber that leaches toxins into soil, our recycled plastic contains no harmful chemicals and is safe for gardens, farms, and food handling.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="container pt-8 pb-12 cta-section">
        <CtaCard
          badge="Direct Factory Supply"
          badgeVariant="brand"
          badgeIcon="hugeicons:building-05"
          title="Have Questions or Need a Custom Quote?"
          subtitle="Speak directly with our factory team in Ankleshwar for custom dimensions, sample pieces, or bulk orders."
        >
          <QuoteButton
            to="/contact?source=manufacturing"
            text="Get Direct Factory Quote"
            className="shadow-sm"
          />
          <a
            href="tel:+919825125164"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[var(--radius-btn,6px)] border border-[var(--border-subtle)] bg-[var(--bg-surface-secondary)] hover:bg-[var(--bg-surface-tertiary)] hover:border-[var(--border-default)] text-[var(--text-primary)] text-sm font-bold transition-all shadow-2xs whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          >
            <Icon icon="hugeicons:call" className="w-4 h-4 text-[var(--brand-primary,#059669)] shrink-0" />
            <span>Call Factory Direct</span>
          </a>
        </CtaCard>
      </section>
    </main>
  );
}
