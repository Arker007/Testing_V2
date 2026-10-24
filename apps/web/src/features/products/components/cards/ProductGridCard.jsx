import React from "react";
import ProductCard from "./ProductCard";

function ProductGridCard(props) {
  return <ProductCard variant="grid" {...props} />;
}

export default React.memo(ProductGridCard);
