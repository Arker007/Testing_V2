/**
 * Escapes untrusted text before interpolating into HTML document strings.
 */
export function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/`/g, "&#96;");
}

function readTokenColor(varName, fallbackRgb) {
  if (typeof window === "undefined" || !window.getComputedStyle) {
    return fallbackRgb;
  }
  const value = window
    .getComputedStyle(document.documentElement)
    .getPropertyValue(varName)
    .trim();
  return value || fallbackRgb;
}

function getPrintPalette() {
  return {
    ink: readTokenColor("--neutral-950", "rgb(6, 26, 38)"),
    inkStrong: readTokenColor("--neutral-700", "rgb(51, 65, 85)"),
    inkSecondary: readTokenColor("--neutral-600", "rgb(71, 85, 105)"),
    inkMuted: readTokenColor("--neutral-500", "rgb(100, 116, 139)"),
    brandDeep: readTokenColor("--brand-green-deep", "rgb(36, 93, 21)"),
    border: readTokenColor("--color-split", "rgb(226, 232, 240)"),
    borderStrong: readTokenColor("--neutral-400", "rgb(203, 213, 225)"),
    surfaceSubtle: readTokenColor("--neutral-100", "rgb(248, 250, 252)"),
    surfaceHeader: readTokenColor("--bg-surface-tertiary", "rgb(241, 245, 249)"),
    white: readTokenColor("--white", "rgb(255, 255, 255)"),
  };
}

export function buildHeaderDatasheetHtml({
  productName,
  itemCode,
  categoryLabel,
  descriptionText,
  specs = {},
  staticLoad,
  dynamicLoad,
  rackLoad,
  moqValue,
  leadTimeValue,
  handlingValue,
}) {
  const c = getPrintPalette();
  const safeName = escapeHtml(productName || "Industrial Product");
  const safeCode = escapeHtml(itemCode || "");
  const safeCategory = escapeHtml(categoryLabel || "");
  const safeDescription = escapeHtml(descriptionText || "");
  const safeMoq = escapeHtml(moqValue || "");
  const safeLeadTime = escapeHtml(leadTimeValue || "");
  const safeHandling = escapeHtml(handlingValue || "");

  const specEntries = Object.entries(specs || {});
  const defaultRows = [
    ["Static Load Rating", staticLoad],
    ["Dynamic Load Rating", dynamicLoad],
    ["Racking Load Rating", rackLoad],
    ["Material Composition", "100% Recycled HDPE / PP Blend"],
    ["Phytosanitary Certification", "ISPM-15 Exempt (No Fumigation Required)"],
  ];
  const rowsToRender = specEntries.length > 0 ? specEntries : defaultRows;

  const specRowsHtml = rowsToRender
    .map(
      ([k, v]) =>
        `<tr><td class="spec-key">${escapeHtml(k)}</td><td class="spec-val">${escapeHtml(v)}</td></tr>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Technical Datasheet - ${safeName}</title>
    <style>
      @page { size: A4; margin: 18mm; }
      body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif; font-variant-numeric: tabular-nums; color: ${c.ink}; margin: 0; padding: 24px; font-size: 14px; line-height: 22px; }
      .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid ${c.brandDeep}; padding-bottom: 16px; margin-bottom: 20px; }
      .brand { font-size: 20px; font-weight: 800; color: ${c.brandDeep}; letter-spacing: -0.5px; }
      .sub { font-size: 11px; color: ${c.inkMuted}; margin-top: 3px; }
      .doc-type { font-size: 13px; font-weight: 700; color: ${c.brandDeep}; text-transform: uppercase; letter-spacing: 0.5px; text-align: right; }
      .doc-ref { font-size: 11px; color: ${c.inkMuted}; font-weight: normal; }
      .product-title { font-size: 22px; font-weight: 800; margin: 0 0 8px 0; color: ${c.ink}; }
      .category { font-size: 12px; font-weight: 700; color: ${c.brandDeep}; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px; }
      .desc { font-size: 13px; color: ${c.inkSecondary}; line-height: 1.6; margin-bottom: 20px; }
      .highlights { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; background: ${c.surfaceSubtle}; border: 1px solid ${c.border}; border-radius: 8px; padding: 14px; margin-bottom: 20px; }
      .highlight-item strong { display: block; font-size: 13px; color: ${c.brandDeep}; }
      .highlight-item span { font-size: 11px; color: ${c.inkMuted}; }
      .section-heading { font-size: 14px; margin-bottom: 10px; color: ${c.ink}; }
      table { width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 13px; }
      th { background: ${c.surfaceHeader}; padding: 10px 14px; text-align: left; font-size: 12px; font-weight: 700; text-transform: uppercase; color: ${c.inkSecondary}; border-bottom: 2px solid ${c.borderStrong}; }
      td { padding: 10px 14px; border-bottom: 1px solid ${c.border}; }
      td.spec-key { font-weight: 600; color: ${c.inkStrong}; width: 40%; }
      td.spec-val { color: ${c.ink}; }
      .meta-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; border-top: 2px solid ${c.border}; padding-top: 16px; margin-bottom: 28px; }
      .meta-item label { display: block; font-size: 11px; color: ${c.inkMuted}; text-transform: uppercase; margin-bottom: 4px; font-weight: 600; }
      .meta-item span { font-size: 14px; font-weight: 700; color: ${c.ink}; }
      .footer { border-top: 1px solid ${c.border}; padding-top: 14px; display: flex; justify-content: space-between; font-size: 11px; color: ${c.inkMuted}; }
    </style>
  </head>
  <body>
    <div class="header">
      <div>
        <div class="brand">VISHAL ENTERPRISE</div>
        <div class="sub">Industrial Recycled Plastic Manufacturing &amp; Fabrication</div>
        <div class="sub">GIDC Industrial Estate, Ankleshwar, Gujarat, India</div>
      </div>
      <div class="doc-type">
        Technical Datasheet<br>
        <span class="doc-ref">REF: ${safeCode}</span>
      </div>
    </div>

    <div class="category">${safeCategory}</div>
    <h1 class="product-title">${safeName}</h1>
    <p class="desc">${safeDescription}</p>

    <div class="highlights">
      <div class="highlight-item">
        <strong>High Load Capacity</strong>
        <span>Tested for heavy industrial duty</span>
      </div>
      <div class="highlight-item">
        <strong>Durable &amp; Long Lasting</strong>
        <span>Impact, weather &amp; chemical resistant</span>
      </div>
      <div class="highlight-item">
        <strong>Sustainable &amp; Recycled</strong>
        <span>100% Eco-friendly circular polymer</span>
      </div>
    </div>

    <h3 class="section-heading">Engineering &amp; Material Specifications</h3>
    <table>
      <thead>
        <tr><th>Parameter</th><th>Specification Rating</th></tr>
      </thead>
      <tbody>
        ${specRowsHtml}
      </tbody>
    </table>

    <div class="meta-grid">
      <div class="meta-item">
        <label>Min. Order (MOQ)</label>
        <span>${safeMoq}</span>
      </div>
      <div class="meta-item">
        <label>Lead Time</label>
        <span>${safeLeadTime}</span>
      </div>
      <div class="meta-item">
        <label>Handling / Entry</label>
        <span>${safeHandling}</span>
      </div>
    </div>

    <div class="footer">
      <div>Vishal Enterprise &middot; www.vishalplastic.com &middot; sales@vishalplastic.com</div>
      <div>Official B2B Engineering Specification Sheet</div>
    </div>
  </body>
</html>`;
}

export function buildTabsDatasheetHtml({ productName, unit = "metric", rows = [] }) {
  const c = getPrintPalette();
  const safeName = escapeHtml(productName || "Industrial Composite Product");
  const safeUnit = escapeHtml(String(unit).toUpperCase());
  const rowsHtml = rows
    .map(
      (r) =>
        `<tr><td><strong>${escapeHtml(r.param)}</strong></td><td>${escapeHtml(r.value)}</td></tr>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Technical Datasheet - ${safeName}</title>
    <style>
      body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif; font-variant-numeric: tabular-nums; padding: 24px; color: ${c.ink}; font-size: 14px; line-height: 22px; }
      h1 { font-size: 20px; line-height: 28px; color: ${c.brandDeep}; margin-bottom: 4px; }
      h2 { font-size: 16px; line-height: 24px; color: ${c.inkStrong}; margin-top: 0; }
      table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 14px; font-variant-numeric: tabular-nums; }
      th { background: ${c.brandDeep}; color: ${c.white}; padding: 10px 14px; text-align: left; }
      td { padding: 10px 14px; border-bottom: 1px solid ${c.border}; font-variant-numeric: tabular-nums; }
    </style>
  </head>
  <body>
    <h1>VISHAL ENTERPRISE &middot; TECHNICAL SPECIFICATIONS</h1>
    <h2>${safeName}</h2>
    <table>
      <thead><tr><th>Parameter</th><th>Specification (${safeUnit})</th></tr></thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>
  </body>
</html>`;
}
