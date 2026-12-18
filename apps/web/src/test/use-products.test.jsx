import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, waitFor, screen } from "@testing-library/react";
import { ProductService, useProducts } from "@/features/products";
import { CategoryService } from "@/features/categories";
import { api, API_ENDPOINTS } from "@/shared/api";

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

describe("useProducts hook & boot prefetch adoption", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    ProductService.clearCache();
    CategoryService.invalidateCache();
    delete window.__prefetch;
  });

  afterEach(() => {
    delete window.__prefetch;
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

  it("adopts window.__prefetch once without issuing duplicate api.get calls", async () => {
    const apiGetSpy = vi.spyOn(api, "get");
    window.__prefetch = {
      categories: Promise.resolve({ categories: [{ id: "c1", name: "Benches" }] }),
      products: Promise.resolve({ products: [{ id: "p1", name: "Garden Bench" }] }),
    };

    const [catA, catB, prodA, prodB] = await Promise.all([
      CategoryService.getAll(),
      CategoryService.getAll(),
      ProductService.getProducts(),
      ProductService.getProducts(),
    ]);

    expect(apiGetSpy).not.toHaveBeenCalled();
    expect(catA.categories).toHaveLength(1);
    expect(catB).toEqual(catA);
    expect(prodA.products).toHaveLength(1);
    expect(prodB).toEqual(prodA);
    expect(window.__prefetch.categories).toBeUndefined();
    expect(window.__prefetch.products).toBeUndefined();
  });

  it("falls back to api.get cleanly when window.__prefetch resolves to null", async () => {
    const apiGetSpy = vi.spyOn(api, "get").mockResolvedValue({
      products: [{ id: "p2", name: "Plastic Lumber" }],
    });
    window.__prefetch = {
      products: Promise.resolve(null),
    };

    const res = await ProductService.getProducts();
    expect(apiGetSpy).toHaveBeenCalledWith(API_ENDPOINTS.PRODUCTS, { params: {} });
    expect(res.products).toHaveLength(1);
    expect(res.products[0].id).toBe("p2");
  });
});

