import { useEffect, useSyncExternalStore } from 'react';
import { useLocation } from 'react-router-dom';
import { apiUrl } from './apiConfig';
import { normalizeProduct } from './productService';
import { CategoryMeta, Product } from '../types/product';

export interface HomepageCatalog {
  products: Product[];
  categories: CategoryMeta[];
  occasionImages: Record<string, string>;
  banners: any[];
  featuredProducts: Product[];
  diaries: any[];
  loading: boolean;
}

const EMPTY_CATALOG: HomepageCatalog = { products: [], categories: [], occasionImages: {}, banners: [], featuredProducts: [], diaries: [], loading: true };
const STORAGE_KEY = 'kyraa-home-catalog-v2';
const CATALOG_CACHE_MAX_AGE = 30 * 60 * 1000;
let catalog = EMPTY_CATALOG;
let requestInFlight: Promise<void> | null = null;
let refreshTimer: number | null = null;
let retryTimer: number | null = null;
let initialRetryUsed = false;
let restoredSessionCatalog = false;
const listeners = new Set<() => void>();

const restoreSessionCatalog = () => {
  if (restoredSessionCatalog || typeof window === 'undefined') return;
  restoredSessionCatalog = true;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return;
    const cached = JSON.parse(stored) as { savedAt?: number; catalog?: HomepageCatalog };
    const parsed = cached.catalog;
    if (parsed && Date.now() - Number(cached.savedAt || 0) <= CATALOG_CACHE_MAX_AGE && Array.isArray(parsed.products) && Array.isArray(parsed.categories)) {
      catalog = { ...EMPTY_CATALOG, ...parsed, loading: false };
    }
  } catch {
    // Ignore an old or incomplete browser cache and load the live catalog.
  }
};

const publish = (next: HomepageCatalog) => {
  catalog = next;
  if (!next.loading && typeof window !== 'undefined') {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ savedAt: Date.now(), catalog: next })); } catch { /* browser storage is optional */ }
  }
  listeners.forEach((listener) => listener());
};

export const refreshHomepageCatalog = () => {
  if (requestInFlight) return requestInFlight;
  const loadCatalog = async () => {
    const endpoints = [
      { key: 'products', url: apiUrl('/products?limit=200') },
      { key: 'categories', url: apiUrl('/categories?active=true') },
      { key: 'banners', url: apiUrl('/banners') },
      { key: 'settings', url: apiUrl('/homepage-settings') },
      { key: 'featured', url: apiUrl('/products/collections/featured?limit=12') },
      { key: 'diaries', url: apiUrl('/diaries') }
    ] as const;
    type Payload = { success?: boolean; data?: any; httpStatus?: number };
    type RequestFailure = Error & { status?: number };
    const payloads: Record<string, Payload | null> = {};

    const buildCatalog = (previous: HomepageCatalog): HomepageCatalog => {
      const rawCategories = Array.isArray(payloads.categories?.data) ? payloads.categories.data : null;
      const categories: CategoryMeta[] = rawCategories
        ? rawCategories.map((category: any) => ({
            slug: category.slug,
            name: category.name || category.title,
            title: category.title || category.name,
            heroImage: category.image?.url || category.heroImage || '',
            description: category.description || '',
            displayOrder: Number(category.displayOrder || 0),
            isActive: true,
            itemCount: Number(category.productCount ?? category.itemCount ?? 0)
          })).sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name))
        : previous.categories;
      const categorySlugs = new Set(categories.filter((category) => category.isActive).map((category) => category.slug));
      const rawProducts = Array.isArray(payloads.products?.data) ? payloads.products.data : null;
      const products: Product[] = rawProducts
        ? rawProducts
            .filter((product: any) => product.status !== 'inactive' && (!payloads.categories || categorySlugs.has(product.category)))
            .map(normalizeProduct)
            .sort((a: any, b: any) => {
              const timeDifference = new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
              return timeDifference || a.id.localeCompare(b.id);
            })
        : previous.products;
      const settingsData = payloads.settings?.data;

      return {
        products,
        categories,
        occasionImages: payloads.settings ? settingsData?.occasionImages || {} : previous.occasionImages,
        banners: payloads.banners && Array.isArray(payloads.banners.data) ? payloads.banners.data : previous.banners,
        featuredProducts: payloads.featured && Array.isArray(payloads.featured.data) ? payloads.featured.data.map(normalizeProduct) : previous.featuredProducts,
        diaries: payloads.diaries && Array.isArray(payloads.diaries.data) ? payloads.diaries.data : previous.diaries,
        loading: payloads.categories ? false : previous.loading
      };
    };

    try {
      await Promise.allSettled(endpoints.map(async ({ key, url }) => {
        try {
          const controller = new AbortController();
          const timeout = window.setTimeout(() => controller.abort(), 12000);
          let response: Response;
          try {
            response = await fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-store', signal: controller.signal });
          } finally {
            window.clearTimeout(timeout);
          }
          if (!response.ok) throw Object.assign(new Error(`HTTP ${response.status}`), { status: response.status });
          let payload: Payload;
          try { payload = { ...(await response.json() as Payload), httpStatus: response.status }; }
          catch { throw Object.assign(new Error('Invalid JSON response'), { status: response.status }); }
          if (payload.success === false) throw Object.assign(new Error('API response was unsuccessful'), { status: response.status });
          payloads[key] = payload;
          publish(buildCatalog(catalog));
        } catch (error) {
          const failure = error as RequestFailure;
          console.warn('[Homepage] Request failed', { url: url.toString(), status: failure.status ?? (failure.name === 'AbortError' ? 'timeout' : 'network') });
          payloads[key] = null;
        }
      }));

      const primaryFailed = !payloads.products || !payloads.categories;
      if (primaryFailed && !initialRetryUsed && typeof window !== 'undefined') {
        initialRetryUsed = true;
        if (catalog.loading) publish(catalog);
        retryTimer = window.setTimeout(() => {
          retryTimer = null;
          void refreshHomepageCatalog();
        }, 8000);
        return;
      }
      if (!primaryFailed) initialRetryUsed = false;
      publish(buildCatalog(catalog));
    } finally {
      requestInFlight = null;
    }
  };
  requestInFlight = loadCatalog();
  return requestInFlight;
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  if (!requestInFlight && catalog.loading) void refreshHomepageCatalog();
  if (refreshTimer === null && typeof window !== 'undefined') {
    refreshTimer = window.setInterval(() => { if (document.visibilityState === 'visible') void refreshHomepageCatalog(); }, 60000);
    window.addEventListener('focus', refreshOnFocus);
    document.addEventListener('visibilitychange', refreshOnVisibilityChange);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && refreshTimer !== null) {
      window.clearInterval(refreshTimer);
      window.removeEventListener('focus', refreshOnFocus);
      document.removeEventListener('visibilitychange', refreshOnVisibilityChange);
      refreshTimer = null;
    }
  };
};

const refreshOnFocus = () => { void refreshHomepageCatalog(); };
const refreshOnVisibilityChange = () => { if (document.visibilityState === 'visible') void refreshHomepageCatalog(); };

export const warmHomepageCatalog = () => {
  restoreSessionCatalog();
  void refreshHomepageCatalog();
};

export const useHomepageCatalog = () => {
  const location = useLocation();
  const snapshot = useSyncExternalStore(subscribe, () => { restoreSessionCatalog(); return catalog; }, () => EMPTY_CATALOG);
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
