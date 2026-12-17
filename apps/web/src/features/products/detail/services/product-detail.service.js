import { CategoryService } from "@/features/categories";
import { ProductService } from "../../services/product.service";

export async function fetchProductById(id, { useCache = true } = {}) {
  return ProductService.getProductById(id, { useCache });
}

export async function fetchProductCategories() {
  try {
    const data = await CategoryService.getAll();
    return data?.categories || [];
  } catch {
    return [];
  }
}

export async function fetchRelatedProducts(currentProductId, categoryId, limit = 4) {
  try {
    const data = await ProductService.getProducts();
    const all = Array.isArray(data?.products) ? data.products : [];

    const others = all.filter((p) => String(p.id) !== String(currentProductId));
    if (!categoryId) return others.slice(0, limit);

    const sameCategory = others.filter((p) => String(p.category) === String(categoryId));
    return (sameCategory.length >= limit ? sameCategory : others).slice(0, limit);
  } catch {
    return [];
  }
}

export function clearProductDetailCache(id) {
  ProductService.clearCache(id);
}
