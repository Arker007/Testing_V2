import { prefetchImage, prefetchModule, isConstrainedConnection } from "../../../shared/utils/prefetch";
import ProductService from "../services/product.service";

export function prefetchProductRoute() {
  return prefetchModule("product-detail", () => import("../../../pages/ProductDetail"));
}

export function prefetchProductsCatalogRoute() {
  return prefetchModule("products-catalog", () => import("../../../pages/Products"));
}

export function prefetchProductDetail(productId, imageUrl) {
  if (isConstrainedConnection()) return;
  prefetchProductRoute();
  if (productId) {
    ProductService.prefetchProductById(productId);
  }
  if (imageUrl) {
    prefetchImage(imageUrl);
  }
}
