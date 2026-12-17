import React from "react";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import OptimizedImage from "../shared/ui/media/OptimizedImage";
import OfflineIndicator from "../shared/ui/feedback/OfflineIndicator";
import NavbarSearch from "../features/navigation/components/NavbarSearch";
import { isConstrainedConnection } from "../shared/utils/prefetch";

function LocationDisplay() {
  const { pathname, search } = useLocation();
  return <div data-testid="location-display">{`${pathname}${search}`}</div>;
}

describe("Amazon.in Speed & Repeat-Visit Optimization Patterns", () => {
  const originalConnection = navigator.connection;
  const originalOnLine = navigator.onLine;

  beforeEach(() => {
    Object.defineProperty(navigator, "onLine", { value: true, configurable: true });
  });

  afterEach(() => {
    Object.defineProperty(navigator, "connection", {
      value: originalConnection,
      configurable: true,
    });
    Object.defineProperty(navigator, "onLine", {
      value: originalOnLine,
      configurable: true,
    });
  });

  it("renders hero image at full opacity with no fade delay in instant mode", () => {
    render(
      <OptimizedImage
        src="/uploads/products/pallets/pallet-1_medium.webp"
        alt="Hero Pallet"
        instant
        fetchPriority="high"
      />
    );
    const img = screen.getByAltText("Hero Pallet");
    expect(img.className).toContain("opacity-100");
    expect(img.getAttribute("decoding")).toBe("sync");
  });

  it("downgrades upload images to compact _thumb.webp when Save-Data is enabled", () => {
    Object.defineProperty(navigator, "connection", {
      value: { saveData: true, effectiveType: "2g" },
      configurable: true,
    });
    expect(isConstrainedConnection()).toBe(true);

    render(
      <OptimizedImage
        src="/uploads/products/pallets/pallet-1.webp"
        alt="Data Saver Pallet"
      />
    );
    const img = screen.getByAltText("Data Saver Pallet");
    expect(img.getAttribute("src")).toBe("/uploads/products/pallets/pallet-1_thumb.webp");
    expect(img.getAttribute("srcset")).toBeNull();
  });

  it("navigates NavbarSearch autocomplete selection via ArrowDown + Enter to /products/:id", async () => {
    const sampleProducts = [
      { id: 42, name: "Heavy-Duty Plastic Pallet", category: "pallets", sku: "VE-PLT-42" },
      { id: 88, name: "Recycled Plastic Lumber", category: "lumber", sku: "VE-LMB-88" },
    ];

    render(
      <MemoryRouter initialEntries={["/"]}>
        <NavbarSearch products={sampleProducts} isExpanded />
        <LocationDisplay />
      </MemoryRouter>
    );

    const input = screen.getByRole("combobox", { name: /search products/i });
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "Pallet" } });

    const option = await screen.findByText(/Heavy-Duty Plastic/i);
    expect(option).toBeTruthy();

    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(screen.getByTestId("location-display").textContent).toBe("/products/42");
  });

  it("displays OfflineIndicator banner when browser goes offline and hides when online", () => {
    Object.defineProperty(navigator, "onLine", { value: false, configurable: true });
    render(<OfflineIndicator />);
    expect(screen.getByRole("status").textContent).toContain("Offline Mode");

    fireEvent(window, new Event("online"));
    expect(screen.queryByRole("status")).toBeNull();
  });
});
