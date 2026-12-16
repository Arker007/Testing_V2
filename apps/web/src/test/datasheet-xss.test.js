import { describe, it, expect } from "vitest";
import {
  escapeHtml,
  buildHeaderDatasheetHtml,
  buildTabsDatasheetHtml,
} from "../features/products/detail/utils/datasheetHtml";

describe("datasheetHtml XSS sanitization", () => {
  it("escapes special HTML characters and template backticks", () => {
    const raw = `<script>alert("xss")</script>'&\``;
    const escaped = escapeHtml(raw);
    expect(escaped).toBe(
      "&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;&#39;&amp;&#96;"
    );
    expect(escapeHtml(null)).toBe("");
    expect(escapeHtml(undefined)).toBe("");
  });

  it("neutralizes XSS payloads in buildHeaderDatasheetHtml", () => {
    const xssPayload = `<img src=x onerror="alert(1)"><script>evil()</script>`;
    const html = buildHeaderDatasheetHtml({
      productName: xssPayload,
      itemCode: `VE"><script>1</script>`,
      categoryLabel: `Pallets<svg onload=alert(2)>`,
      descriptionText: `Safe & <iframe src="javascript:alert(3)">`,
      specs: {
        "<b onmouseover=alert(4)>Load</b>": "<script>5</script>",
      },
      moqValue: "50<script>",
      leadTimeValue: "7 days",
      handlingValue: "4-Way",
    });

    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img src=x");
    expect(html).not.toContain("<svg onload");
    expect(html).not.toContain("<iframe");
    expect(html).toContain("&lt;script&gt;evil()&lt;/script&gt;");
    expect(html).toContain("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
  });

  it("neutralizes XSS payloads in buildTabsDatasheetHtml", () => {
    const html = buildTabsDatasheetHtml({
      productName: `<script>alert("tab")</script>`,
      unit: `metric"><script>1</script>`,
      rows: [
        { param: `<img src=x onerror=alert(9)>`, value: `100 & <bad>` },
      ],
    });

    expect(html).not.toContain("<script>alert");
    expect(html).not.toContain("<img src=x");
    expect(html).toContain("&lt;script&gt;alert(&quot;tab&quot;)&lt;/script&gt;");
    expect(html).toContain("100 &amp; &lt;bad&gt;");
  });
});
