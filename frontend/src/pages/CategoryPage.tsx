import React, { useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  SlidersHorizontal,
  X,
  Star,
  Check,
  ShoppingBag,
  Sparkles,
  ArrowUpDown,
  Grid3X3,
  LayoutGrid,
  ChevronDown,
  ChevronUp,
  RotateCcw
} from 'lucide-react';
import { productService } from '../services/productService';
import { useHomepageCatalog } from '../services/homepageCatalog';
import { TouchProductGallery } from '../components/common/TouchProductGallery';
import { FavoriteButton } from '../components/FavoriteButton';
import { fallbackBrokenImage, resolveImage } from '../utils/resolveImage';
import { Product, ProductCategory, ProductColor, ProductSize } from '../types/product';
import { useCart } from '../context/CartContext';
import { TopStrip } from '../components/TopStrip';
import { HeaderDesktop } from '../components/HeaderDesktop';
import { HeaderMobile } from '../components/HeaderMobile';
import { Footer } from '../components/Footer';
import { useTouchLayout } from '../hooks/useTouchAutoSlide';

type SortOption = 'recommended' | 'newest' | 'price-low' | 'price-high' | 'bestselling';

export const CategoryPage: React.FC = () => {
  const touchLayout = useTouchLayout();
  const { category = 'lehengas' } = useParams<{ category: string }>();
  const navigate = useNavigate();
  const { addToCart, openCart } = useCart();
  const { categories } = useHomepageCatalog();

  // Category Metadata
  const currentCategory = useMemo(() => {
    const meta = categories.find((item) => item.slug === category);
    return { slug: category, title: meta?.name || meta?.title || category.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()), description: meta?.description || '' };
  }, [category, categories]);

  const [rawProducts, setRawProducts] = useState<Product[]>([]);

  // Sync with MongoDB backend API
  React.useEffect(() => {
    let isMounted = true;
    setRawProducts([]);
    const request = currentCategory.slug === 'sale'
      ? productService.getProducts({ discount: 1, limit: 200 })
      : productService.getProducts({ category: currentCategory.slug });
    request.then((items) => {
      if (isMounted) setRawProducts(items);
    });
    return () => {
      isMounted = false;
    };
  }, [currentCategory.slug]);

  // Filters State
  const [selectedSizes, setSelectedSizes] = useState<ProductSize[]>([]);
  const [selectedOccasions, setSelectedOccasions] = useState<string[]>([]);
  const [selectedFabrics, setSelectedFabrics] = useState<string[]>([]);
  const [selectedPriceRange, setSelectedPriceRange] = useState<string>('all');
  const [selectedAvailability, setSelectedAvailability] = useState<string[]>([]);
  const [minDiscount, setMinDiscount] = useState<number>(0);
  const [sortBy, setSortBy] = useState<SortOption>('recommended');

  // UI state
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [desktopFilterVisible, setDesktopFilterVisible] = useState(true);
  const [gridCols, setGridCols] = useState<3 | 4>(4);
  const [revealedHover, setRevealedHover] = useState<Record<string, boolean>>({});

  const revealHoverImage = (id: string) => {
    setRevealedHover((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [quickViewSize, setQuickViewSize] = useState<ProductSize | null>(null);
  const [quickViewColor, setQuickViewColor] = useState<ProductColor | null>(null);
  const [quickViewError, setQuickViewError] = useState(false);

  // Accordion open/close state for sidebar sections
  const [openSections, setOpenSections] = useState<{ [key: string]: boolean }>({
    price: true,
    size: true,
    occasion: true,
    fabric: true,
    discount: false,
    availability: false
  });

  const toggleSection = (section: string) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };


  const handleSizeToggle = (size: ProductSize) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const handleOccasionToggle = (occasion: string) => {
    setSelectedOccasions((prev) =>
      prev.includes(occasion) ? prev.filter((o) => o !== occasion) : [...prev, occasion]
    );
  };

  const handleFabricToggle = (fabric: string) => {
    setSelectedFabrics((prev) =>
      prev.includes(fabric) ? prev.filter((f) => f !== fabric) : [...prev, fabric]
    );
  };

  const handleAvailabilityToggle = (avail: string) => {
    setSelectedAvailability((prev) =>
      prev.includes(avail) ? prev.filter((a) => a !== avail) : [...prev, avail]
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
      if (selectedPriceRange === 'under-25k') {
        result = result.filter((p) => p.price < 25000);
      } else if (selectedPriceRange === '25k-50k') {
        result = result.filter((p) => p.price >= 25000 && p.price <= 50000);
      } else if (selectedPriceRange === '50k-100k') {
        result = result.filter((p) => p.price > 50000 && p.price <= 100000);
      } else if (selectedPriceRange === 'above-100k') {
        result = result.filter((p) => p.price > 100000);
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

    // Sort
    if (sortBy === 'newest') {
      result.reverse();
    } else if (sortBy === 'price-low') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'bestselling') {
      result.sort((a, b) => b.reviewsCount - a.reviewsCount);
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

  // Occasion list
  const availableOccasions = useMemo(() => {
    const occs = new Set<string>();
    rawProducts.forEach((p) => occs.add(p.occasion));
    return Array.from(occs);
  }, [rawProducts]);

  // Fabric list
  const availableFabrics = [
    'Handloom Raw Silk',
    'Banarasi Katan Silk',
    'Tissue Organza',
    'Silk Velvet',
    'Chanderi Brocade',
    'Georgette'
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1a1a1a]">
      {/* 1. Header Bar */}
      <TopStrip />
      <HeaderDesktop />
      <HeaderMobile />

      <main className="flex-1 pb-20">
        
        {/* ================= 2. CLEAN BREADCRUMB ================= */}
        <div className="bg-white border-b border-gray-100">
          <div className="wrapperContainer py-3">
            <nav className="flex items-center gap-2 text-xs text-gray-500 font-light" aria-label="Breadcrumb">
              <Link to="/" className="cursor-pointer hover:text-black transition-colors">Home</Link>
              <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
              <Link to="/" className="cursor-pointer hover:text-black transition-colors">Women</Link>
              <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
              <span className="text-gray-900 font-medium">{currentCategory.title}</span>
            </nav>
          </div>
        </div>

        {/* ================= 3. EDITORIAL CATEGORY HEADER ================= */}
        <div className="wrapperContainer pt-6 pb-2">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="font-serif text-3xl sm:text-4xl text-gray-950 font-normal tracking-tight">
                {currentCategory.title}
              </h1>
              <p className="text-xs text-gray-500 font-light mt-1">
                {currentCategory.description}
              </p>
            </div>

            <div className="text-xs text-gray-500 font-light self-start md:self-end">
              <span className="font-medium text-gray-900">{filteredProducts.length}</span> styles available
            </div>
          </div>

          {/* Minimalist Horizontal Category Tabs (Underline Style) */}
          <div className="mt-6 border-b border-gray-200 overflow-x-auto scrollbar-none">
            <nav className="flex items-center gap-6 sm:gap-8 min-w-max text-xs sm:text-sm">
              {categories.map((cat) => {
                const isActive = cat.slug === currentCategory.slug;
                return (
                  <button
                    key={cat.slug}
                    onClick={() => {
                      clearAllFilters();
                      navigate(`/collection/women/${cat.slug}`);
                    }}
                    className={`pb-3 border-b-2 font-medium transition-all cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'border-black text-black font-semibold'
                        : 'border-transparent text-gray-500 hover:text-black hover:border-gray-300'
                    }`}
                  >
                    {cat.name || cat.title || cat.slug}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* ================= 4. STREAMLINED TOOLBAR ================= */}
        <div className="sticky top-[64px] z-30 bg-white/95 backdrop-blur-md border-b border-gray-100 py-3">
          <div className="wrapperContainer flex items-center justify-between gap-4">
            
            {/* Left: Desktop Hide/Show Filter & Mobile Trigger */}
            <div className="flex items-center gap-3">
              {/* Desktop Filter Toggle Button */}
              <button
                onClick={() => setDesktopFilterVisible(!desktopFilterVisible)}
                className="hidden lg:inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-900 hover:text-[#c04c36] transition-colors cursor-pointer py-1"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>{desktopFilterVisible ? 'Hide Filters' : 'Show Filters'}</span>
                {activeFilterCount > 0 && (
                  <span className="bg-[#6B1D2F] text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {/* Mobile Filter Button */}
              <button
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 rounded-xs text-xs font-medium text-gray-800 hover:border-black transition-colors"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filters {activeFilterCount > 0 && `(${activeFilterCount})`}</span>
              </button>

              {/* Clear filters pill */}
              {activeFilterCount > 0 && (
                <button
                  onClick={clearAllFilters}
                  className="inline-flex items-center gap-1 text-xs text-[#c04c36] hover:underline cursor-pointer ml-1"
                >
                  <RotateCcw className="w-3 h-3" /> Clear All ({activeFilterCount})
                </button>
              )}
            </div>

            {/* Right: Grid Switcher + Sort Dropdown */}
            <div className="flex items-center gap-4">
              {/* Desktop Column Toggle */}
              <div className="hidden xl:flex items-center gap-1 border-r border-gray-200 pr-4">
                <button
                  onClick={() => setGridCols(3)}
                  className={`p-1 rounded-xs transition-colors cursor-pointer ${
                    gridCols === 3 ? 'text-black bg-gray-100' : 'text-gray-400 hover:text-gray-700'
                  }`}
                  title="3 Columns"
                >
                  <Grid3X3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setGridCols(4)}
                  className={`p-1 rounded-xs transition-colors cursor-pointer ${
                    gridCols === 4 ? 'text-black bg-gray-100' : 'text-gray-400 hover:text-gray-700'
                  }`}
                  title="4 Columns"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
              </div>

              {/* Sort By Dropdown */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400 hidden sm:inline">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="bg-transparent border-0 text-xs font-semibold text-gray-900 focus:outline-none cursor-pointer py-1 pr-2"
                >
                  <option value="recommended">Recommended</option>
                  <option value="newest">Newest First</option>
                  <option value="bestselling">Best Sellers</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
              </div>
            </div>

          </div>
        </div>

        {/* ================= 5. MAIN CONTENT LAYOUT ================= */}
        <div className="wrapperContainer pt-6">
          <div className="flex gap-8 xl:gap-10 items-start">
            
            {/* ----------------- CLEAN BORDERLESS DESKTOP FILTER RAIL ----------------- */}
            {desktopFilterVisible && (
              <aside className="hidden lg:block w-56 xl:w-60 flex-shrink-0 select-none">
                
                {/* 1. PRICE ACCORDION */}
                <div className="border-b border-gray-200 py-4">
                  <button
                    onClick={() => toggleSection('price')}
                    className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-wider text-gray-900 hover:text-black cursor-pointer"
                  >
                    <span>Price</span>
                    {openSections.price ? <ChevronUp className="w-3.5 h-3.5 text-gray-400" /> : <ChevronDown className="w-3.5 h-3.5 text-gray-400" />}
                  </button>

                  {openSections.price && (
                    <div className="mt-3 space-y-2 text-xs text-gray-600 font-light">
                      {[
                        { id: 'all', label: 'All Prices' },
                        { id: 'under-25k', label: 'Under ₹25,000' },
                        { id: '25k-50k', label: '₹25,000 – ₹50,000' },
                        { id: '50k-100k', label: '₹50,000 – ₹1,00,000' },
                        { id: 'above-100k', label: 'Above ₹1,00,000' }
                      ].map((range) => (
                        <label key={range.id} className="flex items-center gap-2.5 cursor-pointer hover:text-black">
                          <input
                            type="radio"
                            name="desktop-price"
                            checked={selectedPriceRange === range.id}
                            onChange={() => setSelectedPriceRange(range.id)}
                            className="accent-black w-3.5 h-3.5 cursor-pointer"
                          />
                          <span className={selectedPriceRange === range.id ? 'font-medium text-black' : ''}>
                            {range.label}
                          </span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>

                {/* 2. SIZE ACCORDION */}
                <div className="border-b border-gray-200 py-4">
                  <button
                    onClick={() => toggleSection('size')}
                    className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-wider text-gray-900 hover:text-black cursor-pointer"
                  >
                    <span>Size</span>
                    {openSections.size ? <ChevronUp className="w-3.5 h-3.5 text-gray-400" /> : <ChevronDown className="w-3.5 h-3.5 text-gray-400" />}
                  </button>

                  {openSections.size && (
                    <div className="mt-3 grid grid-cols-3 gap-1.5">
                      {(['XS', 'S', 'M', 'L', 'XL', 'XXL'] as ProductSize[]).map((size) => {
                        const isSelected = selectedSizes.includes(size);
                        return (
                          <button
                            key={size}
                            onClick={() => handleSizeToggle(size)}
                            className={`py-1.5 text-xs font-medium rounded-xs border transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-black text-white border-black'
                                : 'border-gray-200 text-gray-700 hover:border-black'
                            }`}
                          >
                            {size}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* 3. OCCASION ACCORDION */}
                <div className="border-b border-gray-200 py-4">
                  <button
                    onClick={() => toggleSection('occasion')}
                    className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-wider text-gray-900 hover:text-black cursor-pointer"
                  >
                    <span>Occasion</span>
                    {openSections.occasion ? <ChevronUp className="w-3.5 h-3.5 text-gray-400" /> : <ChevronDown className="w-3.5 h-3.5 text-gray-400" />}
                  </button>

                  {openSections.occasion && (
                    <div className="mt-3 space-y-2 text-xs text-gray-600 font-light">
                      {availableOccasions.map((occ) => {
                        const isSelected = selectedOccasions.includes(occ);
                        return (
                          <label key={occ} className="flex items-center gap-2.5 cursor-pointer hover:text-black">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => handleOccasionToggle(occ)}
                              className="accent-black w-3.5 h-3.5 rounded-xs cursor-pointer"
                            />
                            <span className={isSelected ? 'font-medium text-black' : ''}>{occ}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* 4. FABRIC ACCORDION */}
                <div className="border-b border-gray-200 py-4">
                  <button
                    onClick={() => toggleSection('fabric')}
                    className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-wider text-gray-900 hover:text-black cursor-pointer"
                  >
                    <span>Fabric</span>
                    {openSections.fabric ? <ChevronUp className="w-3.5 h-3.5 text-gray-400" /> : <ChevronDown className="w-3.5 h-3.5 text-gray-400" />}
                  </button>

                  {openSections.fabric && (
                    <div className="mt-3 space-y-2 text-xs text-gray-600 font-light">
                      {availableFabrics.map((fabric) => {
                        const isSelected = selectedFabrics.includes(fabric);
                        return (
                          <label key={fabric} className="flex items-center gap-2.5 cursor-pointer hover:text-black">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => handleFabricToggle(fabric)}
                              className="accent-black w-3.5 h-3.5 rounded-xs cursor-pointer"
                            />
                            <span className={isSelected ? 'font-medium text-black' : ''}>{fabric}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* 5. DISCOUNT ACCORDION */}
                <div className="border-b border-gray-200 py-4">
                  <button
                    onClick={() => toggleSection('discount')}
                    className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-wider text-gray-900 hover:text-black cursor-pointer"
                  >
                    <span>Discount</span>
                    {openSections.discount ? <ChevronUp className="w-3.5 h-3.5 text-gray-400" /> : <ChevronDown className="w-3.5 h-3.5 text-gray-400" />}
                  </button>

                  {openSections.discount && (
                    <div className="mt-3 space-y-2 text-xs text-gray-600 font-light">
                      {[10, 15, 20].map((pct) => (
                        <label key={pct} className="flex items-center gap-2.5 cursor-pointer hover:text-black">
                          <input
                            type="radio"
                            name="desktop-discount"
                            checked={minDiscount === pct}
                            onChange={() => setMinDiscount(minDiscount === pct ? 0 : pct)}
                            className="accent-black w-3.5 h-3.5 cursor-pointer"
                          />
                          <span>{pct}% &amp; above</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>

                {/* 6. AVAILABILITY ACCORDION */}
                <div className="py-4">
                  <button
                    onClick={() => toggleSection('availability')}
                    className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-wider text-gray-900 hover:text-black cursor-pointer"
                  >
                    <span>Availability</span>
                    {openSections.availability ? <ChevronUp className="w-3.5 h-3.5 text-gray-400" /> : <ChevronDown className="w-3.5 h-3.5 text-gray-400" />}
                  </button>

                  {openSections.availability && (
                    <div className="mt-3 space-y-2 text-xs text-gray-600 font-light">
                      {['Ready to Ship', 'Made to Order'].map((status) => {
                        const isSelected = selectedAvailability.includes(status);
                        return (
                          <label key={status} className="flex items-center gap-2.5 cursor-pointer hover:text-black">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => handleAvailabilityToggle(status)}
                              className="accent-black w-3.5 h-3.5 rounded-xs cursor-pointer"
                            />
                            <span className={isSelected ? 'font-medium text-black' : ''}>{status}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>

              </aside>
            )}

            {/* ----------------- EDITORIAL PRODUCT GRID ----------------- */}
            <div className="flex-1">
              {filteredProducts.length === 0 ? (
                <div className="text-center py-20 bg-gray-50 rounded-sm">
                  <p className="text-sm text-gray-500 font-light">{rawProducts.length === 0 ? 'New styles are coming soon.' : 'No garments match your selected filters.'}</p>
                  <button
                    onClick={clearAllFilters}
                    className="mt-4 px-5 py-2 bg-black text-white text-xs font-semibold uppercase tracking-wider rounded-xs hover:bg-[#6B1D2F] transition-colors"
                  >
                    Reset All Filters
                  </button>
                </div>
              ) : (
                <div
                  className={`grid grid-cols-2 ${
                    gridCols === 3
                      ? 'md:grid-cols-3'
                      : desktopFilterVisible
                      ? 'md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4'
                      : 'md:grid-cols-3 xl:grid-cols-4'
                  } gap-x-4 sm:gap-x-6 gap-y-8 sm:gap-y-10`}
                >
                  {filteredProducts.map((product, idx) => {
                    const isAboveFold = idx < 4;
                    return (
                      <div
                        key={product.id}
                        onMouseEnter={() => revealHoverImage(product.id)}
                        className="group flex flex-col cursor-pointer select-none"
                      >
                        {/* Image Container with Tall Portrait Aspect Ratio & Clean Hover Swap */}
                        <div className="touch-product-gallery-host relative aspect-[1/1.45] bg-[#f5f5f5] overflow-hidden rounded-xs">
                          <Link to={`/product/${product.slug}`} className="block w-full h-full">
                            {/* Primary Image */}
                            <img
                              src={resolveImage(product.images[0], 600)}
                              onError={fallbackBrokenImage}
                              alt={product.name}
                              loading={isAboveFold ? 'eager' : 'lazy'}
                              fetchPriority={idx < (touchLayout ? 2 : 1) ? 'high' : 'low'}
                              decoding="async"
                              className="touch-product-desktop-image product-card-primary-image w-full h-full object-cover object-top transition-opacity duration-500 ease-out"
                            />

                            {/* Secondary Image on Hover (deferred until interaction) */}
                            {revealedHover[product.id] && (
                              <img
                                src={resolveImage(product.clothImage || product.images[1] || product.images[0], 600)}
                                onError={fallbackBrokenImage}
                                alt={`${product.name} alternate view`}
                                decoding="async"
                                className="touch-product-desktop-image product-card-hover-image absolute inset-0 w-full h-full object-cover object-top opacity-0 transition-all duration-700 ease-out"
                              />
                            )}
                            <TouchProductGallery images={[product.images[0], product.clothImage || product.images[1], ...product.images.filter((image) => image !== product.images[0] && image !== product.clothImage)].filter(Boolean)} alt={product.name} eager={touchLayout ? idx < 2 : idx === 0} fadeMs={500} firstImageOnly pressHoldImage={product.clothImage || product.images[1]} />
                          </Link>

                          {/* Tag / Badge */}
                          {product.tag && (
                            <div className="mobile-image-product-badge mobile-product-badge-wrap absolute top-2.5 left-2.5 pointer-events-none z-10">
                              <span
                                className={`mobile-product-badge px-2 py-0.5 text-[9px] font-bold tracking-wider uppercase ${
                                  product.tag === 'BESTSELLER'
                                    ? 'bg-black text-white'
                                    : product.tag === 'READY TO SHIP'
                                    ? 'bg-emerald-800 text-white'
                                    : 'bg-[#6B1D2F] text-white'
                                }`}
                              >
                                {product.tag}
                              </span>
                            </div>
                          )}

                          {/* Floating Wishlist Heart */}
                          <FavoriteButton productId={product.id} className="absolute right-2.5 top-2.5 z-10 h-8 w-8" />

                          {/* Signature White "QUICK VIEW" Bar (Slide up on hover) */}
                          <div className="absolute bottom-3 inset-x-3 hidden lg:flex justify-center transition-all duration-300 ease-out opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 z-10">
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setQuickViewProduct(product);
                                setQuickViewSize(null);
                                setQuickViewColor(null);
                                setQuickViewError(false);
                              }}
                              className="w-full py-2 bg-white text-black text-[11px] font-bold uppercase tracking-widest shadow-md hover:bg-black hover:text-white transition-colors cursor-pointer text-center"
                            >
                              QUICK VIEW
                            </button>
                          </div>
                        </div>

                        {/* Product Information Directly Below Image (Pure Whitespace, No Box) */}
                        <div className="mt-3 flex flex-col flex-1">
                          {/* Designer Name in tracked uppercase */}
                          <div className="flex min-w-0 items-center gap-1.5">
                            <span className="min-w-0 truncate text-[11px] font-bold uppercase tracking-widest text-gray-600">
                              {product.designer}
                            </span>
                            {product.tag && <span className="mobile-inline-product-badge shrink-0 rounded-sm bg-rose-700 px-1.5 py-0.5 text-[8px] font-bold tracking-wide text-white">{product.tag}</span>}
                          </div>

                          {/* Product Title */}
                          <Link
                            to={`/product/${product.slug}`}
                            className="text-xs sm:text-[13px] font-normal text-gray-900 hover:text-[#c04c36] line-clamp-1 mt-0.5 transition-colors"
                          >
                            {product.name}
                          </Link>

                          {/* Price Row: INR, strikethrough, discount */}
                          <div className="mt-1.5 flex items-baseline gap-2 flex-wrap">
                            <span className="text-xs sm:text-sm font-bold text-gray-950">
                              ₹{product.price.toLocaleString('en-IN')}
                            </span>
                            <span className="text-[11px] text-gray-400 line-through">
                              ₹{product.originalPrice.toLocaleString('en-IN')}
                            </span>
                            <span className="text-[11px] font-medium text-[#c04c36]">
                              ({product.discountPercent}% off)
                            </span>
                          </div>

                          {/* Subtle available sizes indicator on hover/desktop */}
                          <div className="mt-1 text-[10px] text-gray-400 hidden sm:block">
                            Sizes: {product.sizes.join(' · ')}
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

      {/* ================= 6. MOBILE FILTER DRAWER ================= */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-[140] flex justify-end lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 transition-opacity"
            onClick={() => setMobileFilterOpen(false)}
          />

          <div className="relative w-full max-w-xs bg-white h-full flex flex-col shadow-2xl z-10 overflow-y-auto">
            {/* Drawer Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <span className="font-bold text-sm uppercase tracking-wider text-gray-900">
                Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
              </span>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="p-1 text-gray-500 hover:text-black"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mobile Filter Options */}
            <div className="p-4 space-y-6 flex-1">
              {/* Price */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900 mb-2.5">Price</h4>
                <div className="space-y-2 text-xs text-gray-700">
                  {[
                    { id: 'all', label: 'All Prices' },
                    { id: 'under-25k', label: 'Under ₹25,000' },
                    { id: '25k-50k', label: '₹25,000 – ₹50,000' },
                    { id: '50k-100k', label: '₹50,000 – ₹1,00,000' },
                    { id: 'above-100k', label: 'Above ₹1,00,000' }
                  ].map((range) => (
                    <label key={range.id} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="mobile-price"
                        checked={selectedPriceRange === range.id}
                        onChange={() => setSelectedPriceRange(range.id)}
                        className="accent-black w-4 h-4"
                      />
                      <span>{range.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Sizes */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900 mb-2.5">Sizes</h4>
                <div className="grid grid-cols-3 gap-2">
                  {(['XS', 'S', 'M', 'L', 'XL', 'XXL'] as ProductSize[]).map((size) => (
                    <button
                      key={size}
                      onClick={() => handleSizeToggle(size)}
                      className={`py-2 text-xs font-semibold rounded-xs border ${
                        selectedSizes.includes(size)
                          ? 'bg-black text-white border-black'
                          : 'border-gray-300 text-gray-800'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Occasion */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900 mb-2.5">Occasion</h4>
                <div className="space-y-2 text-xs text-gray-700">
                  {availableOccasions.map((occ) => (
                    <label key={occ} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedOccasions.includes(occ)}
                        onChange={() => handleOccasionToggle(occ)}
                        className="accent-black w-4 h-4"
                      />
                      <span>{occ}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="p-4 border-t border-gray-200 bg-gray-50 flex gap-3">
              <button
                onClick={clearAllFilters}
                className="flex-1 py-2.5 text-xs font-semibold uppercase tracking-wider border border-gray-400 text-gray-800 hover:bg-gray-100"
              >
                Reset
              </button>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="flex-1 py-2.5 text-xs font-semibold uppercase tracking-wider bg-black text-white hover:bg-gray-900"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= 7. QUICK VIEW MODAL ================= */}
      {quickViewProduct && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setQuickViewProduct(null)}
          />

          <div className="relative bg-white max-w-2xl w-full rounded-sm shadow-2xl z-10 overflow-hidden flex flex-col md:flex-row">
            {/* Close button */}
            <button
              onClick={() => setQuickViewProduct(null)}
              className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-white/80 hover:bg-white flex items-center justify-center text-gray-600 hover:text-black cursor-pointer shadow-xs"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Left Image */}
            <div className="md:w-1/2 aspect-[3/4] bg-neutral-100 relative">
              <img
                src={resolveImage(quickViewProduct.images[0], 900)}
                onError={fallbackBrokenImage}
                alt={quickViewProduct.name}
                decoding="async"
                className="w-full h-full object-cover object-top"
              />
            </div>

            {/* Right Information */}
            <div className="p-6 md:w-1/2 flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-gray-500">
                  {quickViewProduct.designer}
                </span>
                <h3 className="font-serif text-lg text-gray-900 mt-1 font-medium">
                  {quickViewProduct.name}
                </h3>

                {/* Price */}
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-base font-bold text-gray-950">
                    ₹{quickViewProduct.price.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs text-gray-400 line-through">
                    ₹{quickViewProduct.originalPrice.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs font-medium text-[#c04c36]">
                    ({quickViewProduct.discountPercent}% off)
                  </span>
                </div>

                <p className="text-xs text-gray-600 font-light mt-3 line-clamp-3">
                  {quickViewProduct.description}
                </p>

                <div className="mt-4">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-gray-900">
                    Colour{quickViewColor ? `: ${quickViewColor.name}` : ''}
                  </span>
                  <div className="flex items-center gap-2 mt-2">
                    {quickViewProduct.colours.map((color) => (
                      <button
                        key={color.name}
                        type="button"
                        onClick={() => {
                          setQuickViewColor(color);
                          setQuickViewError(false);
                        }}
                        aria-label={`Select ${color.name}`}
                        className={`w-7 h-7 rounded-full border-2 flex items-center justify-center ${
                          quickViewColor?.name === color.name ? 'border-[#6B1D2F] ring-2 ring-[#6B1D2F]/20' : 'border-gray-300'
                        }`}
                        style={{ backgroundColor: color.hex }}
                      >
                        {quickViewColor?.name === color.name && <Check className="w-3 h-3 text-white drop-shadow" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Size Selector */}
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-gray-900">
                      Select Size
                    </span>
                    {quickViewError && <span className="text-[10px] text-red-600 font-medium">* Choose a colour and size</span>}
                  </div>
                  <div className="flex gap-1.5 flex-wrap">
                    {quickViewProduct.sizes.map((sz) => (
                      <button
                        key={sz}
                        disabled={Number(quickViewProduct.sizeStock?.find((entry) => entry.size === sz)?.stock ?? quickViewProduct.stock ?? 0) <= 0}
                        onClick={() => {
                          setQuickViewSize(sz);
                          setQuickViewError(false);
                        }}
                        className={`w-9 h-9 text-xs rounded-xs font-semibold border transition-colors cursor-pointer ${
                          quickViewSize === sz
                            ? 'bg-black text-white border-black'
                            : 'border-gray-200 text-gray-800 hover:border-black'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                  {quickViewProduct.sizes.length > 0 && quickViewProduct.sizes.every((size) => Number(quickViewProduct.sizeStock?.find((entry) => entry.size === size)?.stock ?? quickViewProduct.stock ?? 0) <= 0) && <p className="text-xs font-medium text-red-700 mt-2">Out of stock</p>}
                  {quickViewSize && <p className="text-xs text-gray-600 mt-2">{Number(quickViewProduct.sizeStock?.find((entry) => entry.size === quickViewSize)?.stock ?? quickViewProduct.stock ?? 0) > 0 ? `${Number(quickViewProduct.sizeStock?.find((entry) => entry.size === quickViewSize)?.stock ?? quickViewProduct.stock ?? 0)} left` : 'Out of stock'}</p>}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 space-y-2 pt-4 border-t border-gray-100">
                <button
                  onClick={() => {
                    if (!quickViewSize || !quickViewColor) {
                      setQuickViewError(true);
                      return;
                    }
                    void addToCart(quickViewProduct, quickViewSize, quickViewColor).then((added) => {
                      if (added) {
                        setQuickViewProduct(null);
                        openCart();
                      } else {
                        openCart();
                      }
                    });
                  }}
                  className="w-full py-2.5 bg-[#6B1D2F] hover:bg-[#521624] text-white rounded-xs text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Add to Bag
                </button>
                <Link
                  to={`/product/${quickViewProduct.slug}`}
                  onClick={() => setQuickViewProduct(null)}
                  className="w-full py-2 text-center text-xs font-medium text-gray-800 hover:text-black uppercase tracking-wider block"
                >
                  View Full Product Details &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 8. Footer */}
      <Footer />
    </div>
  );
};

export default CategoryPage;
