import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, waitFor, screen } from "@testing-library/react";
import { ProductService, useProducts } from "@/features/products";
import { CategoryService } from "@/features/categories";

function TestProductsHarness() {
  const { products, categories, loading, error } = useProducts();
  return (
    <div>
      <span data-testid="loading">{String(loading)}</span>
      <span data-testid="error">{error || ""}</span>
      <span data-testid="counts">{`${products.length}:${categories.length}`}</span>
    </div>
  );
}

describe("useProducts hook", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    ProductService.clearCache();
    CategoryService.invalidateCache();
  });

  it("loads products and categories via ProductService and CategoryService", async () => {
    vi.spyOn(ProductService, "getProducts").mockResolvedValue({
      products: [{ id: "p1", name: "Heavy Pallet" }],
    });
    vi.spyOn(CategoryService, "getAll").mockResolvedValue({
      categories: [{ id: "c1", name: "Pallets" }],
    });

    render(<TestProductsHarness />);

    await waitFor(() => {
      expect(screen.getByTestId("loading").textContent).toBe("false");
    });

    expect(screen.getByTestId("error").textContent).toBe("");
    expect(screen.getByTestId("counts").textContent).toBe("1:1");
  });
});
