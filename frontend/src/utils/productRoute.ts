type ProductRouteData = {
  slug?: string | null;
  id?: string | null;
  productId?: string | null;
  _id?: string | null;
};

export const productPagePath = (product: ProductRouteData): string => {
  const identifier = product.slug || product.productId || product.id || product._id;
  return identifier ? `/product/${encodeURIComponent(identifier)}` : '/product/not-found';
};
