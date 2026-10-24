import React, { useState } from "react";
import { Icon } from "@iconify/react";
import { useSite } from "../../../../shared/context/SiteContext";
import { COMPARISON_CATEGORIES } from "./comparisonData";
import { SectionHeader } from "@/shared/ui";
import styles from "./Comparison.module.css";

export default function PlasticVsWoodComparison() {
  const { c, openInquiryModal } = useSite();
  const [activeTab, setActiveTab] = useState(COMPARISON_CATEGORIES[0].id);

  if (c("show_spec_comparison", "1") === "0") return null;

  const currentCategory =
    COMPARISON_CATEGORIES.find((cat) => cat.id === activeTab) ||
    COMPARISON_CATEGORIES[0];

  return (
    <section
      id="technical-comparison"
      className={styles.comparisonSection}
      aria-label="Product Comparison: Recycled Plastic vs Traditional Wood"
    >
      <div className="container">
        {/* Section Header */}
        <SectionHeader
          eyebrow={c("comparison_eyebrow", "Why Choose Recycled Plastic Over Wood")}
          eyebrowIcon="hugeicons:analytics-01"
          title={c("comparison_title", "Why Buyers Replace Wood with Recycled Plastic")}
          subtitle={c(
            "comparison_subtitle",
            "Compare real-world durability, maintenance savings, and safety between conventional wood and 100% recycled plastic."
          )}
          size="lg"
          align="center"
          className="mx-auto mb-10"
        />

        {/* Tab Switcher (Warehouse/Logistics vs Civil/Contractors) */}
        <div className={styles.tabContainer}>
          <div className={styles.tabSegmentedBar} role="tablist" aria-label="Comparison View">
            {COMPARISON_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                role="tab"
                aria-selected={activeTab === cat.id}
                className={`${styles.tabBtn} ${
                  activeTab === cat.id ? styles.tabBtnActive : ""
                }`}
                onClick={() => setActiveTab(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <p className={styles.audienceNotice}>
          Made for: <strong>{currentCategory.targetAudience}</strong> · {currentCategory.summary}
        </p>

        {/* Matrix Table */}
        <div className={styles.tableWrapper}>
          <table className={styles.comparisonTable}>
            <thead>
              <tr>
                <th scope="col">Feature & Everyday Benefit</th>
                <th scope="col" className={styles.thPlastic}>
                  Vishal Recycled Plastic
                </th>
                <th scope="col">Traditional Wood / Timber</th>
              </tr>
            </thead>
            <tbody>
              {currentCategory.rows.map((row, idx) => (
                <tr key={idx}>
                  <td className={styles.paramCell}>{row.parameter}</td>
                  <td className={styles.plasticCell}>
                    <div className={styles.plasticContent}>
                      <Icon
                        icon="hugeicons:tick-02"
                        className={styles.iconSuccess}
                        width="18"
                        height="18"
                      />
                      <div>
                        <span>{row.plastic}</span>
                        <span className={styles.advantageTag}>
                          Advantage: {row.advantage}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className={styles.woodCell}>
                    <div className={styles.woodContent}>
                      <Icon
                        icon={row.isWinner ? "hugeicons:cancel-01" : "hugeicons:information-circle"}
                        className={row.isWinner ? styles.iconAlert : styles.iconNeutral}
                        width="18"
                        height="18"
                      />
                      <span>{row.wood}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Action Strip */}
        <div className={styles.footerStrip}>
          <div className={styles.footerNote}>
            <strong>Need custom sizes, colors, or bulk order pricing?</strong> Our factory team
            crafts custom dimensions and delivers test samples for your home or project.
          </div>
          <button
            type="button"
            className={styles.actionBtn}
            onClick={() =>
              openInquiryModal({
                source: "Product Comparison Matrix",
                productName: activeTab === "pallets" ? "Heavy-Duty Recycled Pallet" : "Recycled Plastic Lumber Profiles",
                category: activeTab === "pallets" ? "Pallets" : "Lumber",
              })
            }
          >
            <Icon icon="hugeicons:document-attachment" width="18" height="18" />
            <span>Request Details & Price Quote</span>
          </button>
        </div>
      </div>
    </section>
  );
}
