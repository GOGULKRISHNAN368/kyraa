import React, { useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  Filter,
  SlidersHorizontal,
  X,
  Heart,
  Star,
  Check,
  ShoppingBag,
  Sparkles,
  ArrowUpDown
} from 'lucide-react';
import {
  getProductsByCategory,
  getCategoryMeta,
  CATEGORIES
} from '../data/productsData';
import { Product, ProductCategory, ProductSize } from '../types/product';
import { useCart } from '../context/CartContext';
import { TopStrip } from '../components/TopStrip';
import { HeaderDesktop } from '../components/HeaderDesktop';
import { HeaderMobile } from '../components/HeaderMobile';
import { Footer } from '../components/Footer';

type SortOption = 'recommended' | 'newest' | 'price-low' | 'price-high' | 'bestselling';

export const CategoryPage: React.FC = () => {
  const { category = 'lehengas' } = useParams<{ category: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  // Find category metadata
  const currentCategory = useMemo(() => {
    return getCategoryMeta(category) || CATEGORIES[1];
  }, [category]);

  const rawProducts = useMemo(() => {
    return getProductsByCategory(currentCategory.slug);
  }, [currentCategory]);

  // Filters State
  const [selectedSizes, setSelectedSizes] = useState<ProductSize[]>([]);
  const [selectedOccasions, setSelectedOccasions] = useState<string[]>([]);
  const [selectedFabrics, setSelectedFabrics] = useState<string[]>([]);
  const [selectedPriceRange, setSelectedPriceRange] = useState<string>('all');
  const [selectedAvailability, setSelectedAvailability] = useState<string[]>([]);
  const [minDiscount, setMinDiscount] = useState<number>(0);
  const [sortBy, setSortBy] = useState<SortOption>('recommended');
  
  // Mobile filter drawer
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Wishlist state
  const [wishlist, setWishlist] = useState<Record<string, boolean>>({});

  // Quick View modal state
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [quickViewSize, setQuickViewSize] = useState<ProductSize>('M');

  const toggleWishlist = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setWishlist((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSizeToggle = (size: ProductSize) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const handleOccasionToggle = (occ: string) => {
    setSelectedOccasions((prev) =>
      prev.includes(occ) ? prev.filter((o) => o !== occ) : [...prev, occ]
    );
  };

  const handleFabricToggle = (fab: string) => {
    setSelectedFabrics((prev) =>
      prev.includes(fab) ? prev.filter((f) => f !== fab) : [...prev, fab]
    );
  };

  const clearAllFilters = () => {
    setSelectedSizes([]);
    setSelectedOccasions([]);
    setSelectedFabrics([]);
    setSelectedPriceRange('all');
    setSelectedAvailability([]);
    setMinDiscount(0);
    setSortBy('recommended');
  };

  const activeFilterCount =
    selectedSizes.length +
    selectedOccasions.length +
    selectedFabrics.length +
    (selectedPriceRange !== 'all' ? 1 : 0) +
    selectedAvailability.length +
    (minDiscount > 0 ? 1 : 0);

  // Filtered & Sorted products
  const filteredProducts = useMemo(() => {
    let result = [...rawProducts];

    // Size filter
    if (selectedSizes.length > 0) {
      result = result.filter((p) =>
        selectedSizes.some((s) => p.sizes.includes(s))
      );
    }

    // Occasion filter
    if (selectedOccasions.length > 0) {
      result = result.filter((p) => selectedOccasions.includes(p.occasion));
    }

    // Fabric filter
    if (selectedFabrics.length > 0) {
      result = result.filter((p) =>
        selectedFabrics.some((f) =>
          p.fabric.toLowerCase().includes(f.toLowerCase())
        )
      );
    }

    // Price range
    if (selectedPriceRange !== 'all') {
      if (selectedPriceRange === 'under-15k') {
        result = result.filter((p) => p.price < 15000);
      } else if (selectedPriceRange === '15k-35k') {
        result = result.filter((p) => p.price >= 15000 && p.price <= 35000);
      } else if (selectedPriceRange === '35k-75k') {
        result = result.filter((p) => p.price > 35000 && p.price <= 75000);
      } else if (selectedPriceRange === 'above-75k') {
        result = result.filter((p) => p.price > 75000);
      }
    }

    // Availability
    if (selectedAvailability.length > 0) {
      result = result.filter((p) => selectedAvailability.includes(p.availability));
    }

    // Discount
    if (minDiscount > 0) {
      result = result.filter((p) => p.discountPercent >= minDiscount);
    }

    // Sorting
    if (sortBy === 'price-low') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'newest') {
      result.sort((a, b) => (b.tag === 'NEW ARRIVAL' ? 1 : 0) - (a.tag === 'NEW ARRIVAL' ? 1 : 0));
    } else if (sortBy === 'bestselling') {
      result.sort((a, b) => (b.tag === 'BESTSELLER' ? 1 : 0) - (a.tag === 'BESTSELLER' ? 1 : 0));
    }

    return result;
  }, [
    rawProducts,
    selectedSizes,
    selectedOccasions,
    selectedFabrics,
    selectedPriceRange,
    selectedAvailability,
    minDiscount,
    sortBy
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1a1a1a]">
      {/* 1. Header Bar */}
      <TopStrip />
      <HeaderDesktop />
      <HeaderMobile />

      <main className="flex-1 pb-16">
        
        {/* ================= 2. BREADCRUMBS & HERO ================= */}
        <div className="bg-white border-b border-gray-100">
          <div className="wrapperContainer py-3.5">
            <nav className="flex items-center gap-1.5 text-xs text-gray-500 font-light" aria-label="Breadcrumb">
              <Link to="/" className="hover:text-gray-900 transition-colors">Home</Link>
              <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
              <span>Women</span>
              <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
              <span className="text-gray-950 font-medium">{currentCategory.title}</span>
            </nav>
          </div>
        </div>

        {/* Hero Banner with Title & Description */}
        <div className="bg-white border-b border-gray-200/60 py-8 lg:py-12">
          <div className="wrapperContainer text-center max-w-3xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#b38e5d]/10 text-[#8c6b3e] rounded-full text-[11px] font-semibold tracking-wider uppercase mb-2">
              <Sparkles className="w-3 h-3 text-[#b38e5d]" />
              Haute Couture Edit
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-gray-950 tracking-tight font-normal">
              {currentCategory.title}
            </h1>
            <div className="relative flex items-center justify-center w-24 mx-auto my-2.5">
              <div className="w-full h-px bg-gray-200" />
              <span className="absolute bg-white px-2 text-[#b38e5d] text-[10px]">
                &#9670;
              </span>
            </div>
            <p className="text-xs sm:text-sm text-gray-600 font-light max-w-xl mx-auto leading-relaxed">
              {currentCategory.description}
            </p>

            {/* Horizontal Switcher for all 8 categories */}
            <div className="flex items-center justify-center gap-2 sm:gap-2.5 flex-wrap mt-6 pt-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.slug}
                  onClick={() => {
                    clearAllFilters();
                    navigate(`/collection/women/${cat.slug}`);
                  }}
                  className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                    cat.slug === currentCategory.slug
                      ? 'bg-[#1a1a1a] text-white shadow-xs'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200/80 hover:text-gray-950'
                  }`}
                >
                  {cat.title}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ================= 3. TOOLBAR (Product Count, Mobile Filter Button, Sort) ================= */}
        <div className="bg-white border-b border-gray-100 sticky top-[64px] z-30">
          <div className="wrapperContainer py-3 flex items-center justify-between gap-4">
            
            {/* Left: Product count & active filter chips */}
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-500 font-light">
                Showing <strong className="font-semibold text-gray-900">{filteredProducts.length}</strong> styles in {currentCategory.title}
              </span>
              {activeFilterCount > 0 && (
                <button
                  onClick={clearAllFilters}
                  className="hidden sm:inline-flex items-center gap-1 text-[11px] text-[#8c6b3e] hover:underline cursor-pointer"
                >
                  <X className="w-3 h-3" /> Clear filters ({activeFilterCount})
                </button>
              )}
            </div>

            {/* Right: Mobile Filter Trigger & Sort dropdown */}
            <div className="flex items-center gap-2.5 sm:gap-3.5">
              {/* Mobile Filter Button */}
              <button
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-sm text-xs font-medium transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filters {activeFilterCount > 0 && `(${activeFilterCount})`}</span>
              </button>

              {/* Sort Dropdown */}
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline text-xs text-gray-500 font-light">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-sm text-xs text-gray-800 py-1.5 px-2.5 focus:outline-hidden focus:border-black cursor-pointer font-medium"
                >
                  <option value="recommended">Recommended</option>
                  <option value="newest">Newest Arrivals</option>
                  <option value="bestselling">Best Selling</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
              </div>
            </div>

          </div>
        </div>

        {/* ================= 4. MAIN LAYOUT (Filter Sidebar + Product Grid) ================= */}
        <div className="wrapperContainer pt-6 lg:pt-8">
          <div className="flex gap-6 lg:gap-8 items-start">
            
            {/* ----------------- DESKTOP FILTER SIDEBAR ----------------- */}
            <aside className="hidden lg:block w-64 bg-white p-5 rounded-lg border border-gray-200/70 shadow-xs space-y-6 flex-shrink-0">
              
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div className="flex items-center gap-1.5 font-semibold text-xs uppercase tracking-wider text-gray-900">
                  <Filter className="w-3.5 h-3.5 text-[#8c6b3e]" />
                  Filters
                </div>
                {activeFilterCount > 0 && (
                  <button
                    onClick={clearAllFilters}
                    className="text-[11px] text-[#8c6b3e] hover:underline cursor-pointer"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {/* Price Range Filter */}
              <div>
                <h3 className="text-xs font-semibold text-gray-900 uppercase tracking-wider mb-2.5">
                  Price (INR)
                </h3>
                <div className="space-y-1.5 text-xs text-gray-600 font-light">
                  {[
                    { id: 'all', label: 'All Prices' },
                    { id: 'under-15k', label: 'Under ₹15,000' },
                    { id: '15k-35k', label: '₹15,000 – ₹35,000' },
                    { id: '35k-75k', label: '₹35,000 – ₹75,000' },
                    { id: 'above-75k', label: 'Above ₹75,000' }
                  ].map((range) => (
                    <label key={range.id} className="flex items-center gap-2 cursor-pointer hover:text-gray-950">
                      <input
                        type="radio"
                        name="price-range"
                        checked={selectedPriceRange === range.id}
                        onChange={() => setSelectedPriceRange(range.id)}
                        className="accent-black w-3.5 h-3.5 cursor-pointer"
                      />
                      <span>{range.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Size Filter */}
              <div className="pt-4 border-t border-gray-100">
                <h3 className="text-xs font-semibold text-gray-900 uppercase tracking-wider mb-2.5">
                  Size
                </h3>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['XS', 'S', 'M', 'L', 'XL', 'XXL'] as ProductSize[]).map((size) => {
                    const isSelected = selectedSizes.includes(size);
                    return (
                      <button
                        key={size}
                        onClick={() => handleSizeToggle(size)}
                        className={`py-1.5 text-xs font-medium rounded-xs border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-black text-white border-black'
                            : 'bg-white text-gray-700 border-gray-200 hover:border-gray-400'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Occasion Filter */}
              <div className="pt-4 border-t border-gray-100">
                <h3 className="text-xs font-semibold text-gray-900 uppercase tracking-wider mb-2.5">
                  Occasion
                </h3>
                <div className="space-y-1.5 text-xs text-gray-600 font-light">
                  {['Wedding', 'Reception', 'Sangeet', 'Festive', 'Cocktail', 'Evening', 'Casual'].map((occ) => (
                    <label key={occ} className="flex items-center gap-2 cursor-pointer hover:text-gray-950">
                      <input
                        type="checkbox"
                        checked={selectedOccasions.includes(occ)}
                        onChange={() => handleOccasionToggle(occ)}
                        className="accent-black w-3.5 h-3.5 rounded-xs cursor-pointer"
                      />
                      <span>{occ}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Fabric Filter */}
              <div className="pt-4 border-t border-gray-100">
                <h3 className="text-xs font-semibold text-gray-900 uppercase tracking-wider mb-2.5">
                  Fabric
                </h3>
                <div className="space-y-1.5 text-xs text-gray-600 font-light">
                  {['Raw Silk', 'Organza', 'Georgette', 'Velvet', 'Chanderi', 'Tissue', 'Crepe'].map((fab) => (
                    <label key={fab} className="flex items-center gap-2 cursor-pointer hover:text-gray-950">
                      <input
                        type="checkbox"
                        checked={selectedFabrics.includes(fab)}
                        onChange={() => handleFabricToggle(fab)}
                        className="accent-black w-3.5 h-3.5 rounded-xs cursor-pointer"
                      />
                      <span>{fab}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Discount Filter */}
              <div className="pt-4 border-t border-gray-100">
                <h3 className="text-xs font-semibold text-gray-900 uppercase tracking-wider mb-2.5">
                  Discount
                </h3>
                <div className="space-y-1.5 text-xs text-gray-600 font-light">
                  {[
                    { val: 0, label: 'All Discounts' },
                    { val: 10, label: '10% & Above' },
                    { val: 15, label: '15% & Above' },
                    { val: 20, label: '20% & Above' }
                  ].map((disc) => (
                    <label key={disc.val} className="flex items-center gap-2 cursor-pointer hover:text-gray-950">
                      <input
                        type="radio"
                        name="discount"
                        checked={minDiscount === disc.val}
                        onChange={() => setMinDiscount(disc.val)}
                        className="accent-black w-3.5 h-3.5 cursor-pointer"
                      />
                      <span>{disc.label}</span>
                    </label>
                  ))}
                </div>
              </div>

            </aside>

            {/* ----------------- PRODUCT LISTING GRID ----------------- */}
            <div className="flex-1">
              {filteredProducts.length === 0 ? (
                <div className="bg-white rounded-lg p-12 text-center border border-gray-200/80">
                  <h3 className="font-serif text-2xl text-gray-900 mb-2">No styles match your filters</h3>
                  <p className="text-xs text-gray-500 font-light mb-5 max-w-sm mx-auto">
                    Try clearing or adjusting your selected sizes, prices, or fabrics to view more haute couture pieces.
                  </p>
                  <button
                    onClick={clearAllFilters}
                    className="px-6 py-2.5 bg-[#1a1a1a] hover:bg-[#333] text-white text-xs font-semibold uppercase tracking-wider rounded-xs cursor-pointer transition-colors"
                  >
                    Reset All Filters
                  </button>
                </div>
              ) : (
                /* 4 cols on desktop, 3 on tablet, 2 on mobile */
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
                  {filteredProducts.map((product) => {
                    const isWishlisted = !!wishlist[product.id];

                    return (
                      <div
                        key={product.id}
                        className="group flex flex-col bg-white rounded-lg overflow-hidden border border-gray-100 shadow-xs hover:shadow-xl transition-all duration-300 relative"
                      >
                        {/* Image Container with Hover Swap */}
                        <Link
                          to={`/product/${product.slug}`}
                          className="relative aspect-[3/4] bg-neutral-100 overflow-hidden block select-none"
                        >
                          {/* Main Image */}
                          <img
                            src={product.images[0]}
                            alt={product.name}
                            loading="lazy"
                            className="w-full h-full object-cover object-top transition-opacity duration-500 ease-out group-hover:opacity-0"
                          />

                          {/* Hover Secondary Image */}
                          <img
                            src={product.images[1]}
                            alt={`${product.name} detail`}
                            loading="lazy"
                            className="absolute inset-0 w-full h-full object-cover object-top opacity-0 group-hover:opacity-100 group-hover:scale-104 transition-all duration-700 ease-out"
                          />

                          {/* Tag Badge */}
                          {product.tag && (
                            <div className="absolute top-2 left-2 z-10">
                              <span
                                className={`px-2 py-0.5 text-[9px] font-bold tracking-wider rounded-xs uppercase shadow-xs ${
                                  product.tag === 'BESTSELLER'
                                    ? 'bg-[#1a1a1a] text-white'
                                    : product.tag === 'READY TO SHIP'
                                    ? 'bg-emerald-800 text-white'
                                    : product.tag === 'LIMITED EDITION'
                                    ? 'bg-[#8c6b3e] text-white'
                                    : 'bg-rose-700 text-white'
                                }`}
                              >
                                {product.tag}
                              </span>
                            </div>
                          )}

                          {/* Wishlist Heart Button */}
                          <button
                            aria-label="Add to wishlist"
                            onClick={(e) => toggleWishlist(product.id, e)}
                            className="absolute top-2 right-2 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/85 hover:bg-white flex items-center justify-center text-gray-700 hover:text-red-500 transition-all shadow-xs z-10 cursor-pointer active:scale-90"
                          >
                            <Heart
                              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-colors ${
                                isWishlisted ? 'fill-red-500 text-red-500' : 'text-gray-600'
                              }`}
                            />
                          </button>

                          {/* Quick View Button (Desktop Slide-up) */}
                          <div className="absolute bottom-2.5 inset-x-3 hidden lg:flex justify-center transition-all duration-300 ease-out opacity-0 group-hover:opacity-100 translate-y-1.5 group-hover:translate-y-0 z-10">
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setQuickViewProduct(product);
                              }}
                              className="w-full max-w-[130px] py-1.5 bg-white/95 hover:bg-black hover:text-white text-gray-900 text-[10px] font-semibold uppercase tracking-widest shadow-xs hover:shadow-md transition-all rounded-xs border border-gray-200 cursor-pointer text-center"
                            >
                              Quick View
                            </button>
                          </div>
                        </Link>

                        {/* Product Typography & Info */}
                        <div className="p-3 sm:p-3.5 flex flex-col flex-1 justify-between bg-white">
                          <div>
                            <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-gray-500 line-clamp-1">
                              {product.designer}
                            </span>
                            <Link
                              to={`/product/${product.slug}`}
                              className="text-xs sm:text-sm font-medium text-gray-900 hover:text-[#b38e5d] line-clamp-1 mt-0.5 transition-colors block"
                            >
                              {product.name}
                            </Link>
                            <p className="text-[11px] text-gray-500 font-light line-clamp-1 mt-0.5 hidden sm:block">
                              {product.subtitle}
                            </p>

                            {/* Rating */}
                            <div className="flex items-center gap-1 mt-1 text-[11px] text-amber-500">
                              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                              <span className="font-semibold text-gray-800 text-[11px]">{product.rating}</span>
                              <span className="text-gray-400 text-[10px]">({product.reviewsCount})</span>
                            </div>
                          </div>

                          {/* Pricing */}
                          <div className="mt-2 pt-2 border-t border-gray-50 flex items-baseline gap-1.5 sm:gap-2 flex-wrap">
                            <span className="text-xs sm:text-sm font-semibold text-gray-950">
                              ₹{product.price.toLocaleString('en-IN')}
                            </span>
                            <span className="text-[10px] sm:text-xs text-gray-400 line-through">
                              ₹{product.originalPrice.toLocaleString('en-IN')}
                            </span>
                            <span className="text-[10px] font-semibold text-emerald-700">
                              {product.discountPercent}% off
                            </span>
                          </div>
                        </div>

                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        </div>

      </main>

      {/* ================= 5. MOBILE FILTER DRAWER ================= */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-[140] flex justify-end lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative w-full max-w-xs bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-200">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h2 className="font-serif text-lg text-gray-900 font-medium">Filters</h2>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {/* Mobile Price */}
              <div>
                <h3 className="text-xs font-semibold text-gray-900 uppercase tracking-wider mb-2">Price</h3>
                <div className="space-y-2 text-xs text-gray-600">
                  {[
                    { id: 'all', label: 'All Prices' },
                    { id: 'under-15k', label: 'Under ₹15,000' },
                    { id: '15k-35k', label: '₹15,000 – ₹35,000' },
                    { id: '35k-75k', label: '₹35,000 – ₹75,000' },
                    { id: 'above-75k', label: 'Above ₹75,000' }
                  ].map((range) => (
                    <label key={range.id} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="mobile-price"
                        checked={selectedPriceRange === range.id}
                        onChange={() => setSelectedPriceRange(range.id)}
                        className="accent-black"
                      />
                      <span>{range.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Mobile Size */}
              <div className="pt-4 border-t border-gray-100">
                <h3 className="text-xs font-semibold text-gray-900 uppercase tracking-wider mb-2">Size</h3>
                <div className="grid grid-cols-3 gap-2">
                  {(['XS', 'S', 'M', 'L', 'XL', 'XXL'] as ProductSize[]).map((size) => (
                    <button
                      key={size}
                      onClick={() => handleSizeToggle(size)}
                      className={`py-1.5 text-xs font-medium rounded-xs border ${
                        selectedSizes.includes(size) ? 'bg-black text-white border-black' : 'border-gray-200'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mobile Occasion */}
              <div className="pt-4 border-t border-gray-100">
                <h3 className="text-xs font-semibold text-gray-900 uppercase tracking-wider mb-2">Occasion</h3>
                <div className="space-y-2 text-xs text-gray-600">
                  {['Wedding', 'Reception', 'Sangeet', 'Festive', 'Cocktail', 'Evening'].map((occ) => (
                    <label key={occ} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedOccasions.includes(occ)}
                        onChange={() => handleOccasionToggle(occ)}
                        className="accent-black"
                      />
                      <span>{occ}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-gray-100 flex gap-2">
              <button
                onClick={clearAllFilters}
                className="flex-1 py-2.5 border border-gray-200 text-gray-700 text-xs font-semibold uppercase rounded-xs"
              >
                Reset
              </button>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="flex-1 py-2.5 bg-black text-white text-xs font-semibold uppercase rounded-xs"
              >
                Apply ({filteredProducts.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= 6. QUICK VIEW MODAL ================= */}
      {quickViewProduct && (
        <div
          className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setQuickViewProduct(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl relative flex flex-col md:flex-row max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setQuickViewProduct(null)}
              aria-label="Close quick view"
              className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-white/90 hover:bg-gray-100 flex items-center justify-center text-gray-600 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-full md:w-1/2 aspect-[3/4] relative bg-neutral-100 overflow-hidden">
              <img
                src={quickViewProduct.images[0]}
                alt={quickViewProduct.name}
                className="w-full h-full object-cover object-top"
              />
              {quickViewProduct.tag && (
                <div className="absolute top-3 left-3">
                  <span className="px-2 py-0.5 text-[10px] font-bold tracking-wider rounded-xs uppercase bg-[#1a1a1a] text-white">
                    {quickViewProduct.tag}
                  </span>
                </div>
              )}
            </div>

            <div className="w-full md:w-1/2 p-6 flex flex-col justify-between overflow-y-auto">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#b38e5d]">
                  {quickViewProduct.designer}
                </span>
                <h3 className="font-serif text-xl text-gray-900 font-medium mt-1">
                  {quickViewProduct.name}
                </h3>
                <div className="mt-2.5 flex items-baseline gap-2">
                  <span className="text-lg font-bold text-gray-950">
                    ₹{quickViewProduct.price.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs text-gray-400 line-through">
                    ₹{quickViewProduct.originalPrice.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-xs">
                    {quickViewProduct.discountPercent}% off
                  </span>
                </div>

                <p className="text-xs text-gray-600 font-light mt-3 leading-relaxed">
                  {quickViewProduct.description}
                </p>

                <div className="mt-4">
                  <label className="text-[11px] font-semibold text-gray-700 uppercase tracking-wider block mb-1.5">
                    Select Size
                  </label>
                  <div className="flex gap-1.5 flex-wrap">
                    {quickViewProduct.sizes.map((sz) => (
                      <button
                        key={sz}
                        onClick={() => setQuickViewSize(sz)}
                        className={`px-3 py-1 text-xs rounded-xs font-medium border transition-colors cursor-pointer ${
                          quickViewSize === sz
                            ? 'border-black bg-black text-white'
                            : 'border-gray-200 text-gray-700 hover:border-gray-400'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-2 pt-4 border-t border-gray-100">
                <button
                  onClick={() => {
                    addToCart(quickViewProduct, quickViewSize);
                    setQuickViewProduct(null);
                  }}
                  className="w-full py-2.5 bg-[#6B1D2F] hover:bg-[#521422] text-white rounded-xs text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Add To Bag
                </button>
                <Link
                  to={`/product/${quickViewProduct.slug}`}
                  onClick={() => setQuickViewProduct(null)}
                  className="w-full py-2 border border-gray-200 hover:border-gray-400 text-gray-700 rounded-xs text-xs font-medium flex items-center justify-center transition-colors cursor-pointer text-center block"
                >
                  View Full Product Details →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7. Footer */}
      <Footer />
    </div>
  );
};
