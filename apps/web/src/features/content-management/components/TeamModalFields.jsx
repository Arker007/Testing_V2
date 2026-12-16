import React from "react";
import { Icon } from "@iconify/react";
import { Input } from "@/shared/ui";
import cStyles from "../styles/SiteContent.module.css";

const COLOR_PRESETS = [
  { label: "Emerald", value: "var(--accent-emerald-600)" },
  { label: "Navy", value: "var(--navy-900)" },
  { label: "Royal Blue", value: "var(--accent-blue-600)" },
  { label: "Teal", value: "var(--accent-teal-600)" },
  { label: "Indigo", value: "var(--accent-indigo-500)" },
  { label: "Rose", value: "var(--accent-rose-600)" },
  { label: "Amber", value: "var(--accent-amber-600)" },
  { label: "Purple", value: "var(--accent-purple-600)" },
];

const resolveColorInputValue = (colorValue) => {
  if (typeof colorValue === "string" && /^#[0-9a-fA-F]{6}$/.test(colorValue)) {
    return colorValue;
  }
  if (typeof window === "undefined") return "";
  const rootStyle = getComputedStyle(document.documentElement);
  const varMatch = typeof colorValue === "string" ? colorValue.match(/^var\((--[^)]+)\)$/) : null;
  const raw = varMatch
    ? rootStyle.getPropertyValue(varMatch[1]).trim()
    : rootStyle.getPropertyValue("--accent-emerald-600").trim();
  if (/^#[0-9a-fA-F]{6}$/.test(raw)) return raw;
  const rgb = raw.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (rgb) {
    const hexBody = [rgb[1], rgb[2], rgb[3]]
      .map((n) => Number(n).toString(16).padStart(2, "0"))
      .join("");
    return `${String.fromCharCode(35)}${hexBody}`;
  }
  return "";
};

export const TeamModalFields = React.memo(function TeamModalFields({ data, onChange }) {
  const activeColor = data.color || "var(--accent-emerald-600)";
  const pickerValue = resolveColorInputValue(activeColor);
  const initials = data.init || (data.name ? data.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) : "TM");

  return (
    <>
      {/* Live Preview Card */}
      <div style={{ display: "flex", alignItems: "center", gap: "14px", padding: "12px 16px", background: "var(--bg-page)", borderRadius: "var(--radius-admin, 8px)", border: "1px solid var(--border)" }}>
        <div
          className={cStyles.avatarLivePreview}
          style={{ background: activeColor }}
        >
          {initials}
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--ink)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {data.name || "Member Name Preview"}
          </div>
          <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {data.role || "Role Title Preview"}
          </div>
        </div>
      </div>

      <div className={cStyles.formGroup}>
        <label htmlFor="team-member-name" className={cStyles.formLabel}>
          <Icon icon="hugeicons:user" className="w-3.5 h-3.5 text-emerald-600 inline mr-0.5 opacity-80" />
          <span>Full Representative Name</span>
          <span className="text-red-500 font-bold ml-0.5">*</span>
        </label>
        <Input
          id="team-member-name"
          required
          value={data.name || ""}
          onChange={(e) => {
            const newName = e.target.value;
            onChange("name", newName);
            // Suggest initials if not already customized
            if (!data.init && newName) {
              const parts = newName.trim().split(" ");
              const suggested = parts.length > 1 ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase() : newName.slice(0, 2).toUpperCase();
              onChange("init", suggested);
            }
          }}
          placeholder="e.g. Dr. Rajesh Sharma"
          leftIcon="hugeicons:user"
        />
      </div>

      <div className={cStyles.formGroup}>
        <label htmlFor="team-member-role" className={cStyles.formLabel}>
          <Icon icon="hugeicons:briefcase-01" className="w-3.5 h-3.5 text-emerald-600 inline mr-0.5 opacity-80" />
          <span>Functional Role Title</span>
          <span className="text-red-500 font-bold ml-0.5">*</span>
        </label>
        <Input
          id="team-member-role"
          required
          value={data.role || ""}
          onChange={(e) => onChange("role", e.target.value)}
          placeholder="e.g. Senior Polymer Materials Lead"
          leftIcon="hugeicons:briefcase-01"
        />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
        <div className={cStyles.formGroup}>
          <label htmlFor="team-member-init" className={cStyles.formLabel}>
            <Icon icon="hugeicons:tag-01" className="w-3.5 h-3.5 text-emerald-600 inline mr-0.5 opacity-80" />
            <span>Avatar Initials (Max 2)</span>
            <span className="text-red-500 font-bold ml-0.5">*</span>
          </label>
          <Input
            id="team-member-init"
            required
            maxLength={2}
            value={data.init || ""}
            onChange={(e) => onChange("init", e.target.value.toUpperCase().slice(0, 2))}
            placeholder="e.g. RS"
            leftIcon="hugeicons:catalogue"
          />
        </div>

        <div className={cStyles.formGroup}>
          <label className={cStyles.formLabel}>
            <Icon icon="hugeicons:paint-board" className="w-3.5 h-3.5 text-emerald-600 inline mr-1" />
            Custom Color (Hex/Var) *
          </label>
          <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
            <input
              type="color"
              value={pickerValue}
              onChange={(e) => onChange("color", e.target.value)}
              style={{ width: "36px", height: "36px", borderRadius: "var(--radius-admin, 8px)", border: "1px solid var(--border)", padding: "2px", cursor: "pointer", background: "none" }}
              title="Pick color"
            />
            <div className="flex-1">
              <Input
                required
                value={data.color || ""}
                onChange={(e) => onChange("color", e.target.value)}
                placeholder="e.g. var(--accent-emerald-600)"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Preset Swatches */}
      <div>
        <span style={{ fontSize: "0.72rem", fontWeight: 650, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
          Preset Swatches
        </span>
        <div className={cStyles.colorPresetsRow}>
          {COLOR_PRESETS.map((p) => (
            <button
              key={p.value}
              type="button"
              className={`${cStyles.colorPresetBtn} ${activeColor === p.value ? cStyles.colorPresetBtnActive : ""}`}
              style={{ background: p.value }}
              onClick={() => onChange("color", p.value)}
              title={p.label}
            />
          ))}
        </div>
      </div>
    </>
  );
});
