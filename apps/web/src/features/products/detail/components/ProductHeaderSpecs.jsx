import React, { useState } from "react";
import { Icon } from "@iconify/react";
import { Button } from "@/shared/ui";
import { buildHeaderDatasheetHtml } from "../utils/datasheetHtml";

export default function ProductHeaderSpecs({
  product = {},
  sku = "",
  sizeOptions = [],
  setShowInquiry,
}) {
  const [selectedSize, setSelectedSize] = useState(sizeOptions[0] || "");

  // Detect industrial category profile
  const cat = (product.category || product.category_name || "").toLowerCase();
  const name = (product.name || "").toLowerCase();
  const isPallet = cat.includes("pallet") || name.includes("pallet") || (!cat && !name);
  const isLumber = cat.includes("lumber") || name.includes("lumber") || cat.includes("profile");

  // Dynamic values matching the engineering structure
  const categoryLabel = (
    product.category_name ||
    product.category ||
    (isPallet ? "Plastic Pallets" : isLumber ? "Plastic Lumber" : "Industrial Plastics")
  ).toUpperCase();

  const itemCode =
    sku ||
    product.sku ||
    product.item_code ||
    product.code ||
    (isPallet ? "VE-PALLET" : isLumber ? "VE-LUMBER" : "VE-PROD");

  const _certBadge =
    product.certification ||
    product.specs?.["Certification"] ||
    product.specs?.["Phytosanitary Certification"] ||
    (isPallet ? "ISPM-15 Exempt" : isLumber ? "Zero Chemical Treatment" : "ISO Compliant");

  const descriptionText =
    product.description ||
    product.technical_blurb ||
    (isPallet
      ? "Engineered for high-bay warehouse racking and automated AS/RS systems. Built with 3 steel-reinforced runners and anti-skid rubber grommets for maximum safety."
      : isLumber
      ? "Engineered composite recycled plastic profiles for extreme outdoor, marine, and industrial structural installations. 100% waterproof and maintenance-free."
      : "Engineered high-density recycled polymer solution designed for superior durability, heavy-duty load handling, and environmental resistance.");

  const moqValue =
    product.moq || (isPallet ? "50 Units" : isLumber ? "20 Profiles" : "10 Units");
  const leadTimeValue = product.dispatch || "Ready Stock Dispatch";

  const staticLoad = product.static_load || product.specs?.["Static Load"] || product.capacity || "5,000 kg";
  const dynamicLoad = product.dynamic_load || product.specs?.["Dynamic Load"] || "1,500 kg";
  const rackLoad = product.racking_load || product.specs?.["Racking Load"] || "1,000 kg";

  const _capacityValue = isPallet
    ? `Static ${staticLoad.includes("kg") ? staticLoad : `${staticLoad} kg`} | Dynamic ${dynamicLoad.includes("kg") ? dynamicLoad : `${dynamicLoad} kg`} | Racking ${rackLoad.includes("kg") ? rackLoad : `${rackLoad} kg`}`
    : product.capacity || product.specs?.["Capacity"] || "Heavy Industrial Load Rating";

  const handlingValue =
    product.handling ||
    product.specs?.["Forklift Handling"] ||
    product.specs?.["Entry"] ||
    (isPallet ? "4-way Entry" : isLumber ? "Standard Saw & Drill Tools" : "Standard Handling");

  const highlights = [
    {
      icon: "hugeicons:package",
      line1: isPallet ? "High Load" : isLumber ? "High Impact" : "Heavy Duty",
      line2: isPallet ? "Capacity" : isLumber ? "Strength" : "Performance",
    },
    {
      icon: "hugeicons:shield-check",
      line1: "Durable &",
      line2: "Long Lasting",
    },
    {
      icon: "hugeicons:leaf-01",
      line1: "Sustainable",
      line2: "& Recycled",
    },
  ];

  const handleDownloadDatasheet = () => {
    try {
      // Create or reuse a hidden iframe for seamless, popup-blocker-proof printing
      let printFrame = document.getElementById("datasheet-print-frame");
      if (!printFrame) {
        printFrame = document.createElement("iframe");
        printFrame.id = "datasheet-print-frame";
        printFrame.style.position = "fixed";
        printFrame.style.right = "0";
        printFrame.style.bottom = "0";
        printFrame.style.width = "0";
        printFrame.style.height = "0";
        printFrame.style.border = "none";
        document.body.appendChild(printFrame);
      }

      const htmlContent = buildHeaderDatasheetHtml({
        productName: product.name,
        itemCode,
        categoryLabel,
        descriptionText,
        specs: product.specs || {},
        staticLoad,
        dynamicLoad,
        rackLoad,
        moqValue,
        leadTimeValue,
        handlingValue,
      });

      const frameDoc = printFrame.contentWindow || printFrame.contentDocument;
      const doc = frameDoc.document || frameDoc;
      doc.open();
      doc.write(htmlContent);
      doc.close();

      setTimeout(() => {
        try {
          printFrame.contentWindow?.focus();
          printFrame.contentWindow?.print();
        } catch {
          setShowInquiry?.(true);
        }
      }, 250);
    } catch {
      setShowInquiry?.(true);
    }
  };

  return (
    <div
      id="product-detail-panel"
      className="flex flex-col justify-between h-full py-1 space-y-5"
    >
      <div>
        {/* 1. Category Eyebrow */}
        <div className="text-[var(--text-brand)] font-extrabold text-xs tracking-widest uppercase mb-1.5">
          {categoryLabel}
        </div>

        {/* 2. Main Product Title */}
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[var(--text-primary)] leading-tight tracking-tight mb-2">
          {product.name || "Heavy-Duty Rackable Plastic Pallet 1200x1000"}
        </h1>

        {/* 3. Subtitle Tagline */}
        <div className="text-[11px] sm:text-xs font-mono font-bold tracking-widest text-[var(--text-muted)] uppercase mb-3.5">
          ENGINEERED FOR INDUSTRIAL PERFORMANCE
        </div>

        {/* 4. Product Description */}
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed mb-6 max-w-2xl">
          {descriptionText}
        </p>

        {/* 5. Three Feature Highlights with Green Outline Icons */}
        <div className="grid grid-cols-3 gap-3 my-5">
          {highlights.map((item, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2.5 p-1"
            >
              <div className="w-9 h-9 rounded-[var(--radius-card,8px)] bg-transparent border border-[var(--border-brand)] text-[var(--text-brand)] flex items-center justify-center shrink-0">
                <Icon
                  icon={item.icon}
                  className="w-5 h-5 text-[var(--text-brand)] shrink-0"
                />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-bold text-xs text-[var(--text-primary)] leading-snug truncate">
                  {item.line1}
                </span>
                <span className="font-semibold text-xs text-[var(--text-secondary)] leading-snug truncate">
                  {item.line2}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Size Selector if multiple options */}
        {sizeOptions?.length > 1 && (
          <div className="flex items-center gap-2.5 my-3 pt-1">
            <span className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
              Size:
            </span>
            <div className="flex flex-wrap gap-2">
              {sizeOptions.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setSelectedSize(option)}
                  className={`px-3 py-1 rounded-[var(--radius-card,8px)] text-xs font-semibold border transition-all cursor-pointer ${
                    selectedSize === option
                      ? "bg-[var(--brand-soft)] border-[var(--border-brand)] text-[var(--text-brand)] font-bold shadow-xs"
                      : "bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-default)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 6. Two Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 my-5">
          <Button
            type="button"
            variant="primary"
            onClick={() => setShowInquiry?.(true)}
            className="sm:col-span-7 min-h-[48px] !w-full font-bold text-sm shadow-sm"
            showArrow
          >
            Request a Quote
          </Button>

          <button
            type="button"
            onClick={handleDownloadDatasheet}
            className="sm:col-span-5 min-h-[48px] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-secondary)] text-[var(--text-primary)] hover:text-[var(--text-brand)] font-bold text-xs sm:text-sm px-4 rounded-[var(--radius-btn,6px)] flex items-center justify-center gap-2 border border-[var(--border-default)] transition-all cursor-pointer shadow-2xs hover:border-[var(--border-brand)]"
          >
            <Icon
              icon="hugeicons:download-01"
              className="w-4 h-4 text-[var(--text-brand)] shrink-0"
            />
            <span>Product Specs (PDF)</span>
          </button>
        </div>
      </div>

      {/* 7. Bottom Three Spec Indicators with Vertical Dividers */}
      <div className="pt-4 border-t border-[var(--border-subtle)] grid grid-cols-3 divide-x divide-[var(--border-subtle)]">
        {/* Item 1: MOQ */}
        <div className="flex items-center gap-2.5 px-2 first:pl-0">
          <div className="w-8 h-8 rounded-[var(--radius-card,8px)] border border-[var(--border-subtle)] text-[var(--text-muted)] flex items-center justify-center shrink-0">
            <Icon icon="hugeicons:package" className="w-4 h-4" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[11px] font-semibold text-[var(--text-muted)] truncate">Min. Order (MOQ)</span>
            <span className="text-xs font-bold text-[var(--text-primary)] truncate">{moqValue}</span>
          </div>
        </div>

        {/* Item 2: Lead Time */}
        <div className="flex items-center gap-2.5 px-3">
          <div className="w-8 h-8 rounded-[var(--radius-card,8px)] border border-[var(--border-subtle)] text-[var(--text-muted)] flex items-center justify-center shrink-0">
            <Icon icon="hugeicons:clock-01" className="w-4 h-4" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[11px] font-semibold text-[var(--text-muted)] truncate">Lead Time</span>
            <span className="text-xs font-bold text-[var(--text-primary)] truncate">{leadTimeValue}</span>
          </div>
        </div>

        {/* Item 3: Forklift Entry */}
        <div className="flex items-center gap-2.5 px-3">
          <div className="w-8 h-8 rounded-[var(--radius-card,8px)] border border-[var(--border-subtle)] text-[var(--text-muted)] flex items-center justify-center shrink-0">
            <Icon icon="hugeicons:delivery-truck-01" className="w-4 h-4" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[11px] font-semibold text-[var(--text-muted)] truncate">Forklift Entry</span>
            <span className="text-xs font-bold text-[var(--text-primary)] truncate">{handlingValue}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
