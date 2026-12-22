import { useEffect, useSyncExternalStore } from 'react';
import { useLocation } from 'react-router-dom';
import { API_BASE_URL, apiUrl } from './apiConfig';
import { normalizeProduct } from './productService';
import { CategoryMeta, Product } from '../types/product';

export interface HomepageCatalog {
  products: Product[];
  categories: CategoryMeta[];
  occasionImages: Record<string, string>;
  loading: boolean;
}

const EMPTY_CATALOG: HomepageCatalog = { products: [], categories: [], occasionImages: {}, loading: true };
let catalog = EMPTY_CATALOG;
let requestInFlight: Promise<void> | null = null;
let refreshTimer: number | null = null;
const listeners = new Set<() => void>();

const publish = (next: HomepageCatalog) => {
  catalog = next;
  listeners.forEach((listener) => listener());
};

export const refreshHomepageCatalog = async () => {
  if (requestInFlight) return requestInFlight;
  requestInFlight = Promise.all([
    fetch(apiUrl('/products?limit=200'), { headers: { Accept: 'application/json' }, cache: 'no-store' }),
    fetch(apiUrl('/categories?active=true'), { headers: { Accept: 'application/json' }, cache: 'no-store' }),
    fetch(apiUrl('/homepage-settings'), { headers: { Accept: 'application/json' }, cache: 'no-store' }).catch(() => null)
  ]).then(async ([productsResponse, categoriesResponse, settingsResponse]) => {
    if (!productsResponse.ok || !categoriesResponse.ok) throw new Error('Homepage catalog is unavailable');
    const [productsJson, categoriesJson, settingsJson] = await Promise.all([
      productsResponse.json(), categoriesResponse.json(), settingsResponse?.ok ? settingsResponse.json() : Promise.resolve({})
    ]);
    if (!productsJson.success || !categoriesJson.success || !Array.isArray(productsJson.data) || !Array.isArray(categoriesJson.data)) {
      throw new Error('Homepage catalog response is invalid');
    }

    const categories: CategoryMeta[] = categoriesJson.data
      .filter((category: any) => category.isActive !== false)
      .map((category: any) => ({
        slug: category.slug,
        name: category.name || category.title,
        title: category.title || category.name,
        heroImage: category.image?.url || category.heroImage || '',
        description: category.description || '',
        displayOrder: Number(category.displayOrder || 0),
        isActive: true,
        itemCount: Number(category.productCount ?? category.itemCount ?? 0)
      }));
    const activeCategorySlugs = new Set(categories.map((category) => category.slug));
    const products: Product[] = productsJson.data
      .filter((product: any) => product.status !== 'inactive' && activeCategorySlugs.has(product.category))
      .map(normalizeProduct)
      .sort((a: any, b: any) => {
        const timeDifference = new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        return timeDifference || a.id.localeCompare(b.id);
      });
    publish({ products, categories, occasionImages: settingsJson?.data?.occasionImages || {}, loading: false });
  }).catch((error) => {
    console.warn('[Homepage] Admin catalog request failed:', error);
    publish({ products: [], categories: [], occasionImages: {}, loading: false });
  }).finally(() => {
    requestInFlight = null;
  });
  return requestInFlight;
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  if (!requestInFlight && catalog.loading) void refreshHomepageCatalog();
  if (refreshTimer === null && typeof window !== 'undefined') {
    refreshTimer = window.setInterval(() => { void refreshHomepageCatalog(); }, 45000);
    window.addEventListener('focus', refreshOnFocus);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && refreshTimer !== null) {
      window.clearInterval(refreshTimer);
      window.removeEventListener('focus', refreshOnFocus);
      refreshTimer = null;
    }
  };
};

const refreshOnFocus = () => { void refreshHomepageCatalog(); };

export const useHomepageCatalog = () => {
  const location = useLocation();
  const snapshot = useSyncExternalStore(subscribe, () => catalog, () => EMPTY_CATALOG);
  useEffect(() => { void refreshHomepageCatalog(); }, [location.pathname]);
  return snapshot;
};

const byNewest = (a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime() || a.id.localeCompare(b.id);

export const selectNewArrivals = (products: Product[], limit = 5) => {
  const ordered = [...products].sort(byNewest);
  const selected = ordered.filter((product) => product.tag?.toUpperCase() === 'NEW ARRIVAL').slice(0, limit);
  const ids = new Set(selected.map((product) => product.id));
  for (const product of ordered) {
    if (selected.length >= limit) break;
    if (!ids.has(product.id)) { selected.push(product); ids.add(product.id); }
  }
  return selected;
};

export const interleaveProductsByCategory = (
  products: Product[], categories: CategoryMeta[], limit: number, preferred: (product: Product) => boolean = () => false
) => {
  const uniqueProducts = [...new Map(products.map((product) => [product.id, product])).values()];
  const interleave = (queues: Product[][]) => {
    const result: Product[] = [];
    for (let round = 0; result.length < limit; round += 1) {
      let found = false;
      for (const queue of queues) {
        const product = queue[round];
        if (!product) continue;
        result.push(product);
        found = true;
        if (result.length >= limit) break;
      }
      if (!found) break;
    }
    return result;
  };
  const byCategory = (predicate: (product: Product) => boolean) => categories.map((category) =>
    uniqueProducts.filter((product) => product.category === category.slug && predicate(product)).sort(byNewest)
  );
  const featured = interleave(byCategory(preferred));
  if (featured.length >= limit) return featured;
  const selectedIds = new Set(featured.map((product) => product.id));
  const remaining = interleave(byCategory((product) => !preferred(product))).filter((product) => !selectedIds.has(product.id));
  return [...featured, ...remaining].slice(0, limit);
};
