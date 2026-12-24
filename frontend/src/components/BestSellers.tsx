import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Sparkles, X, ShoppingBag, MessageCircle, Star } from 'lucide-react';
import { useHomepageCatalog } from '../services/homepageCatalog';
import { fallbackBrokenImage, resolveImage } from '../utils/resolveImage';
import { TouchProductGallery } from './common/TouchProductGallery';
import { FavoriteButton } from './FavoriteButton';
import { useTouchAutoSlide } from '../hooks/useTouchAutoSlide';

export interface BestSellerProduct {
  id: string;
  name: string;
  designer: string;
  category: string;
  categoryLabel: string;
  price: string;
  originalPrice: string;
  discount: string;
  rating: number;
  reviewsCount: number;
  tag: string;
  image: string;
  hoverImage: string;
  images: string[];
  description: string;
  sizes: string[];
  stock?: number;
  sizeStock?: { size: string; stock: number; defaultStock?: boolean }[];
}

type CategoryFilter = string;

export const BestSellers: React.FC = () => {
  const { products, categories } = useHomepageCatalog();
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [selectedProduct, setSelectedProduct] = useState<BestSellerProduct | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [revealedHover, setRevealedHover] = useState<Record<string, boolean>>({});
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const filteredProducts = useMemo<BestSellerProduct[]>(() => products.filter((product) => product.collections?.isBestSeller || product.tag?.toUpperCase() === 'BESTSELLER').filter((product) => activeCategory === 'all' || product.category === activeCategory).map((product) => ({
    id: product.id, name: product.name, designer: product.designer || product.brand || 'KYRAA ATELIER', category: product.category,
    categoryLabel: categories.find((category) => category.slug === product.category)?.name || categories.find((category) => category.slug === product.category)?.title || product.category,
    price: product.price > 0 ? '₹' + product.price.toLocaleString('en-IN') : '',
    originalPrice: product.price > 0 && product.originalPrice > product.price ? '₹' + product.originalPrice.toLocaleString('en-IN') : '',
    discount: product.price > 0 && product.originalPrice > product.price && product.discountPercent > 0 ? product.discountPercent + '% off' : '',
    rating: product.rating, reviewsCount: product.reviewsCount, tag: product.tag || '', image: product.images[0], hoverImage: product.hoverImage || product.images[1] || '', images: [...new Set([product.images[0], product.hoverImage || product.images[1] || '', ...product.images].filter(Boolean))], description: product.description, sizes: product.sizes, stock: product.stock, sizeStock: product.sizeStock
  })), [activeCategory, categories, products]);
  const [displayProducts, setDisplayProducts] = useState(filteredProducts);
  useEffect(() => setDisplayProducts(filteredProducts), [filteredProducts]);
  const advanceProduct = useCallback(() => {
    setDisplayProducts((current) => current.length > 1 ? [...current.slice(1), current[0]] : current);
  }, []);
  const touchLayout = useTouchAutoSlide(scrollContainerRef, displayProducts.length, advanceProduct, displayProducts.length > 1);
  const revealHoverImage = (id: string) => setRevealedHover((prev) => prev[id] ? prev : { ...prev, [id]: true });
  if (!filteredProducts.length) return null;


  const scroll = (direction: 'left' | 'right') => {
    if (!scrollContainerRef.current) return;
    const cardWidth = scrollContainerRef.current.clientWidth >= 1024 ? 300 : 220;
    const scrollAmount = direction === 'left' ? -cardWidth * 2 : cardWidth * 2;
    scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  };

  return (
    <section className="py-10 sm:py-14 lg:py-20 bg-white relative scroll-mt-24" id="best-sellers">
      <div className="wrapperContainer">
        
        {/* ================= 1. SECTION HEADER ================= */}
        <div className="text-center mb-6 sm:mb-8 lg:mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#b38e5d]/10 text-[#8c6b3e] rounded-full text-[11px] font-semibold tracking-wider uppercase mb-2.5">
            <Sparkles className="w-3 h-3 text-[#b38e5d]" />
            Most Coveted Styles
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#1a1a1a] font-normal tracking-tight">
            Best Sellers
          </h2>
          
          {/* Centered Diamond Accent Line */}
          <div className="relative flex items-center justify-center w-28 mx-auto mt-2.5 sm:mt-3">
            <div className="w-full h-px bg-gray-200" />
            <span className="absolute bg-white px-2 text-[#b38e5d] text-[10px]">
              &#9670;
            </span>
          </div>

          <p className="text-xs sm:text-sm text-gray-500 font-light mt-2.5 tracking-wide max-w-lg mx-auto">
            Discover the iconic silhouettes loved by thousands of women across the globe
          </p>

          {/* ================= 2. FILTER PILLS ================= */}
          <div className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap mt-6">
            {[
              { key: 'all', label: 'All Bestsellers' },
              ...categories.map((category) => ({ key: category.slug, label: category.name || category.title || category.slug }))
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveCategory(tab.key as CategoryFilter)}
                className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  activeCategory === tab.key
                    ? 'bg-[#1a1a1a] text-white shadow-xs'
                    : 'bg-gray-100/80 text-gray-700 hover:bg-gray-200/70'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* ================= 3. CAROUSEL WRAPPER WITH ARROWS ================= */}
        <div className="relative group/carousel">
          
          {/* Desktop & Mobile Left Arrow */}
          <button
            onClick={() => scroll('left')}
            aria-label="Previous best sellers"
            title="Previous"
            style={touchLayout ? { display: 'none' } : undefined}
            className="mobile-carousel-arrow absolute -left-3 sm:-left-4 lg:-left-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white text-gray-800 shadow-[0_4px_14px_rgba(0,0,0,0.15)] border border-gray-100 flex items-center justify-center hover:bg-black hover:text-white transition-all cursor-pointer active:scale-95 hover:scale-105"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          {/* Desktop & Mobile Right Arrow */}
          <button
            onClick={() => scroll('right')}
            aria-label="Next best sellers"
            title="Next"
            style={touchLayout ? { display: 'none' } : undefined}
            className="mobile-carousel-arrow absolute -right-3 sm:-right-4 lg:-right-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white text-gray-800 shadow-[0_4px_14px_rgba(0,0,0,0.15)] border border-gray-100 flex items-center justify-center hover:bg-black hover:text-white transition-all cursor-pointer active:scale-95 hover:scale-105"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          {/* Scrollable Track */}
          <div
            ref={scrollContainerRef}
            className="mobile-single-card-track mobile-best-sellers-track flex gap-3 sm:gap-4 lg:gap-6 overflow-x-auto scrollbar-none pb-4 px-1"
          >
            {displayProducts.map((product, idx) => {

              return (
                <div
                  key={product.id}
                  onClick={() => setSelectedProduct(product)}
                  onMouseEnter={() => revealHoverImage(product.id)}
                  className="mobile-touch-product-slide group flex-shrink-0 w-[170px] sm:w-[220px] lg:w-[270px] flex flex-col cursor-pointer select-none bg-white rounded-lg transition-transform duration-300"
                >
                  {/* Image Container with Fabric Detail Hover Swap */}
                  <div className="touch-product-gallery-host relative aspect-[3/4] bg-neutral-100 overflow-hidden rounded-xl border border-gray-100 shadow-xs group-hover:shadow-lg transition-all duration-500">
                    
                    {/* Primary Model Photo */}
                    <img
                      src={resolveImage(product.image, 600)}
                      onError={fallbackBrokenImage}
                      alt={product.name}
                      loading={idx < 2 ? 'eager' : 'lazy'}
                      fetchPriority={idx < 2 ? 'high' : 'low'}
                      decoding="async"
                      className="touch-product-desktop-image product-card-primary-image w-full h-full object-cover object-top transition-opacity duration-700 ease-out"
                    />

                    {/* Secondary Fabric/Cloth Zoom Photo on Hover (deferred until interaction) */}
                    {revealedHover[product.id] && (
                      <img
                        src={resolveImage(product.hoverImage, 600)}
                        onError={fallbackBrokenImage}
                        alt={`${product.name} gallery image`}
                        decoding="async"
                        className="touch-product-desktop-image product-card-hover-image absolute inset-0 w-full h-full object-cover object-top opacity-0 transition-all duration-700 ease-out"
                      />
                    )}
                    <TouchProductGallery images={product.images} alt={product.name} eager={idx < 2} firstImageOnly pressHoldImage={product.hoverImage || product.images[1]} />

                    {/* Tag / Badge */}
                    {product.tag && <div className="mobile-image-product-badge mobile-product-badge-wrap absolute top-2.5 left-2.5 z-10">
                      <span className={`mobile-product-badge px-2 py-0.5 text-[9px] sm:text-[10px] font-bold tracking-wider rounded-xs uppercase shadow-xs ${
                        product.tag === 'BESTSELLER'
                          ? 'bg-[#1a1a1a] text-white'
                          : product.tag === 'READY TO SHIP'
                          ? 'bg-emerald-800 text-white'
                          : product.tag === 'LIMITED EDITION'
                          ? 'bg-[#8c6b3e] text-white'
                          : 'bg-rose-700 text-white'
                      }`}>
                        {product.tag}
                      </span>
                    </div>}

                    {/* Wishlist Heart Icon */}
                    <FavoriteButton productId={product.id} className="absolute right-2.5 top-2.5 z-10 h-8 w-8" />

                    {/* Quick View Pill - Appears on Hover */}
                    <div className="absolute bottom-2.5 inset-x-3 flex justify-center transition-all duration-300 ease-out lg:opacity-0 lg:group-hover:opacity-100 lg:translate-y-1.5 lg:group-hover:translate-y-0 z-10">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedProduct(product);
                        }}
                        className="w-full max-w-[130px] py-1.5 bg-white/95 hover:bg-black hover:text-white text-gray-900 text-[10px] font-semibold uppercase tracking-widest shadow-xs hover:shadow-md transition-all rounded-xs border border-gray-200/80 cursor-pointer text-center"
                      >
                        Quick View
                      </button>
                    </div>
                  </div>

                  {/* Typography & Pricing */}
                  <div className="mt-2.5 sm:mt-3 flex flex-col flex-1">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span className="min-w-0 truncate text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                        {product.designer}
                      </span>
                      {product.tag && <span className="mobile-inline-product-badge shrink-0 rounded-sm bg-rose-700 px-1.5 py-0.5 text-[8px] font-bold tracking-wide text-white">{product.tag}</span>}
                    </div>
                    
                    <h3 className="text-xs sm:text-sm text-gray-900 font-medium mt-0.5 line-clamp-1 group-hover:text-[#b38e5d] transition-colors">
                      {product.name}
                    </h3>

                    {/* Rating */}
                    {product.reviewsCount > 0 && <div className="flex items-center gap-1 mt-1 text-[11px] text-amber-500">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      <span className="font-semibold text-gray-800 text-[11px]">{product.rating}</span>
                      <span className="text-gray-400 text-[10px]">({product.reviewsCount})</span>
                    </div>}

                    {/* Price with discount */}
                    {(product.price || product.originalPrice || product.discount) && <div className="mt-1.5 flex flex-wrap items-baseline gap-1.5 sm:gap-2">
                      {product.price && <span className="text-xs sm:text-sm font-semibold text-gray-950">{product.price}</span>}
                      {product.originalPrice && <span className="text-[10px] sm:text-xs text-gray-400 line-through">{product.originalPrice}</span>}
                      {product.discount && <span className="text-[10px] font-semibold text-emerald-700">{product.discount}</span>}
                    </div>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* ================= 4. QUICK VIEW MODAL ================= */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl relative flex flex-col md:flex-row max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setSelectedProduct(null)}
              aria-label="Close modal"
              className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-white/90 hover:bg-gray-100 flex items-center justify-center text-gray-600 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Product Image Preview */}
            <div className="w-full md:w-1/2 aspect-[3/4] relative bg-neutral-100 overflow-hidden">
              <img
                src={resolveImage(selectedProduct.image, 600)}
                onError={fallbackBrokenImage}
                alt={selectedProduct.name}
                decoding="async"
                className="w-full h-full object-cover object-top"
              />
              {selectedProduct.tag && <div className="absolute top-3 left-3">
                <span className="px-2 py-0.5 text-[10px] font-bold tracking-wider rounded-xs uppercase bg-[#1a1a1a] text-white">
                  {selectedProduct.tag}
                </span>
              </div>}
            </div>

            {/* Modal Content */}
            <div className="w-full md:w-1/2 p-5 sm:p-6 flex flex-col justify-between overflow-y-auto">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#b38e5d]">
                  {selectedProduct.designer}
                </span>
                
                <h3 className="font-serif text-xl text-gray-900 font-medium mt-1">
                  {selectedProduct.name}
                </h3>

                {/* Rating */}
                {selectedProduct.reviewsCount > 0 && <div className="flex items-center gap-1.5 mt-2 text-xs">
                  <div className="flex text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <span className="font-semibold text-gray-800">{selectedProduct.rating}</span>
                  <span className="text-gray-400">({selectedProduct.reviewsCount} customer reviews)</span>
                </div>}

                {/* Price */}
                {(selectedProduct.price || selectedProduct.originalPrice || selectedProduct.discount) && <div className="mt-3 flex items-baseline gap-2.5">
                  {selectedProduct.price && <span className="text-lg font-bold text-gray-950">{selectedProduct.price}</span>}
                  {selectedProduct.originalPrice && <span className="text-xs text-gray-400 line-through">{selectedProduct.originalPrice}</span>}
                  {selectedProduct.discount && <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-xs">{selectedProduct.discount}</span>}
                </div>}

                <p className="text-xs text-gray-600 font-light mt-3 leading-relaxed">
                  {selectedProduct.description}
                </p>

                {/* Size Selector */}
                <div className="mt-4">
                  <label className="text-[11px] font-semibold text-gray-700 uppercase tracking-wider block mb-1.5">
                    Select Size
                  </label>
                  <div className="flex gap-2">
                    {(selectedProduct.sizes || ['XS', 'S', 'M', 'L', 'XL']).map((size) => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        disabled={Number(selectedProduct.sizeStock?.find((entry) => entry.size === size)?.stock ?? selectedProduct.stock ?? 0) <= 0}
                        className={`px-3 py-1 text-xs rounded-xs font-medium border transition-colors cursor-pointer ${
                          selectedSize === size
                            ? 'border-black bg-black text-white'
                            : 'border-gray-200 text-gray-700 hover:border-gray-400'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                  {selectedProduct.sizes.length > 0 && selectedProduct.sizes.every((size) => Number(selectedProduct.sizeStock?.find((entry) => entry.size === size)?.stock ?? selectedProduct.stock ?? 0) <= 0) && <p className="mt-2 text-xs font-medium text-red-700">Out of stock</p>}
                  {selectedSize && <p className="mt-2 text-xs text-gray-600">{Number(selectedProduct.sizeStock?.find((entry) => entry.size === selectedSize)?.stock ?? selectedProduct.stock ?? 0) > 0 ? `${Number(selectedProduct.sizeStock?.find((entry) => entry.size === selectedSize)?.stock ?? selectedProduct.stock ?? 0)} left` : 'Out of stock'}</p>}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 space-y-2 pt-4 border-t border-gray-100">
                <button
                  onClick={() => alert(`Added "${selectedProduct.name}" (Size: ${selectedSize}) to your bag!`)}
                  disabled={Number(selectedProduct.stock || 0) <= 0 || Boolean(selectedSize && Number(selectedProduct.sizeStock?.find((entry) => entry.size === selectedSize)?.stock ?? selectedProduct.stock ?? 0) <= 0)}
                  className="w-full py-2.5 bg-[#1a1a1a] hover:bg-[#333] text-white rounded-xs text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Add To Bag
                </button>
                <a
                  href={`https://wa.me/918754170514?text=Hello%20KYRAA%20Style,%20I%20am%20interested%20in%20${encodeURIComponent(selectedProduct.name)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2 border border-gray-200 hover:border-[#25D366] hover:bg-[#25D366]/5 text-gray-700 rounded-xs text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 text-[#25D366]" />
                  Chat With Stylist on WhatsApp (+91 8754170514)
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

