import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  ChevronLeft,
  Star,
  Check,
  Truck,
  RotateCcw,
  ShieldCheck,
  Banknote,
  Ruler,
  Share2,
  Sparkles,
  ShoppingBag,
  Zap,
  MessageCircle,
  ChevronDown,
  Info,
  Clock,
  ArrowRight
} from 'lucide-react';
import { productService } from '../services/productService';
import { fallbackBrokenImage, resolveImage } from '../utils/resolveImage';
import { Product, ProductSize, ProductColor } from '../types/product';
import { useCart } from '../context/CartContext';
import { SizeGuideModal } from '../components/common/SizeGuideModal';
import { TopStrip } from '../components/TopStrip';
import { HeaderDesktop } from '../components/HeaderDesktop';
import { HeaderMobile } from '../components/HeaderMobile';
import { Footer } from '../components/Footer';
import { TouchProductGallery } from '../components/common/TouchProductGallery';
import { FavoriteButton } from '../components/FavoriteButton';

const RECENTLY_VIEWED_KEY = 'kyraa_recently_viewed_slugs';
const EMPTY_PRODUCT: Product = {
  id: '', slug: '', name: '', category: '', categoryTitle: '', designer: '', subtitle: '', price: 0, originalPrice: 0,
  discountPercent: 0, rating: 0, reviewsCount: 0, images: [], sizes: [], colours: [], description: '', fabric: '', details: [],
  specifications: [], washCare: '', fit: '', availability: 'In Stock', occasion: 'Casual'
};

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addToCart, openCart } = useCart();

  const [product, setProduct] = useState<Product>(EMPTY_PRODUCT);
  const [productLoaded, setProductLoaded] = useState(false);
  const [productFound, setProductFound] = useState(false);
  const [apiRelated, setApiRelated] = useState<Product[] | null>(null);

  // Sync with MongoDB backend API
  useEffect(() => {
    let isMounted = true;
    setProductLoaded(false);
    setProductFound(false);
    setProduct(EMPTY_PRODUCT);
    setApiRelated(null);
    if (slug) {
      productService.getProductBySlug(slug).then((fetched) => {
        if (isMounted) setProductLoaded(true);
        if (isMounted && fetched) {
          setProduct(fetched);
          setProductFound(true);
          productService.getRelatedProducts(fetched.id, 8).then((rel) => {
            if (isMounted) setApiRelated(rel);
          });
        }
      }).catch(() => { if (isMounted) setProductLoaded(true); });
    }
    return () => {
      isMounted = false;
    };
  }, [slug]);

  // Gallery State
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isZooming, setIsZooming] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 50, y: 50 });
  const imageContainerRef = useRef<HTMLDivElement>(null);

  // Selection States
  const [selectedSize, setSelectedSize] = useState<ProductSize | null>(null);
  const [sizeError, setSizeError] = useState(false);
  const [selectedColor, setSelectedColor] = useState<ProductColor | null>(null);
  const [quantity, setQuantity] = useState(1);
  const selectedSizeStock = Number(product.sizeStock?.find((entry) => entry.size === selectedSize)?.stock ?? product.stock ?? 0);
  useEffect(() => { setQuantity((current) => Math.min(current, Math.max(1, selectedSizeStock))); }, [selectedSize, selectedSizeStock]);
  const [isAddingToBag, setIsAddingToBag] = useState(false);
  const [isBuyingNow, setIsBuyingNow] = useState(false);
  const [colorError, setColorError] = useState(false);

  // Modals & Pincode
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState<{
    checked: boolean;
    valid: boolean;
    message: string;
    date?: string;
  } | null>(null);

  // Accordions open states
  const [openAccordion, setOpenAccordion] = useState<string>('description');

  // Recently viewed products
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>([]);

  // Reset states when slug changes
  useEffect(() => {
    if (!productLoaded) return;
    setSelectedImageIndex(0);
    setSelectedSize(null);
    setSizeError(false);
    setSelectedColor(null);
    setColorError(false);
    setQuantity(1);
    setPincodeStatus(null);
    window.scrollTo({ top: 0, behavior: 'instant' });

    // Track recently viewed in localStorage
    try {
      const stored = localStorage.getItem(RECENTLY_VIEWED_KEY);
      let slugs: string[] = stored ? JSON.parse(stored) : [];
      slugs = [product.slug, ...slugs.filter((s) => s !== product.slug)].slice(0, 8);
      localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(slugs));

      let active = true;
      void Promise.all(slugs.filter((s) => s !== product.slug).slice(0, 4).map((recentSlug) => productService.getProductBySlug(recentSlug)))
        .then((items) => { if (active) setRecentlyViewed(items.filter((item): item is Product => Boolean(item))); });
      return () => { active = false; };
    } catch (e) {
      console.error('Error tracking recently viewed', e);
    }
  }, [product, productLoaded]);

  // Related products from the public API.
  const relatedProducts = useMemo(() => {
    if (apiRelated && apiRelated.length > 0) return apiRelated;
    return apiRelated || [];
  }, [apiRelated]);

  // Image zoom tracking
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imageContainerRef.current) return;
    const { left, top, width, height } = imageContainerRef.current.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomPosition({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  };

  const handleNextImage = () => {
    setSelectedImageIndex((prev) => (prev + 1) % product.images.length);
  };

  const handlePrevImage = () => {
    setSelectedImageIndex((prev) => (prev - 1 + product.images.length) % product.images.length);
  };

  // Add to Bag action
  const handleAddToBag = async () => {
    if (!selectedSize || !selectedColor) {
      setSizeError(!selectedSize);
      setColorError(!selectedColor);
      const el = document.getElementById(!selectedColor ? 'colour-selector-section' : 'size-selector-section');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setSizeError(false);
    setColorError(false);
    setIsAddingToBag(true);
    try {
      const added = await addToCart(product, selectedSize, selectedColor, quantity);
      if (!added) openCart();
    } finally {
      setIsAddingToBag(false);
    }
  };

  // Buy Now action
  const handleBuyNow = async () => {
    if (!selectedSize || !selectedColor) {
      setSizeError(!selectedSize);
      setColorError(!selectedColor);
      const el = document.getElementById(!selectedColor ? 'colour-selector-section' : 'size-selector-section');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setSizeError(false);
    setColorError(false);
    setIsBuyingNow(true);
    try {
      const added = await addToCart(product, selectedSize, selectedColor, quantity);
      openCart();
    } finally {
      setIsBuyingNow(false);
    }
  };

  // Pincode validation
  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPin = pincode.trim();
    if (!/^\d{6}$/.test(cleanPin)) {
      setPincodeStatus({
        checked: true,
        valid: false,
        message: 'Please enter a valid 6-digit Indian delivery pincode.'
      });
      return;
    }

    // Demo delivery date 4 days from today
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 4);
    const dateStr = deliveryDate.toLocaleDateString('en-IN', {
      weekday: 'long',
      month: 'short',
      day: 'numeric'
    });

    setPincodeStatus({
      checked: true,
      valid: true,
      date: dateStr,
      message: `Delivery by ${dateStr} • Free Express Air Shipping`
    });
  };

  const toggleAccordion = (name: string) => {
    setOpenAccordion((prev) => (prev === name ? '' : name));
  };

  if (!productLoaded || !productFound) return (
    <div className="min-h-screen flex flex-col bg-white text-[#1a1a1a]">
      <TopStrip />
      <HeaderDesktop />
      <HeaderMobile />
      <main className="wrapperContainer flex-1 py-16 text-center text-sm text-gray-500" role="status">
        {productLoaded ? 'Product not found. Please check the product link and try again.' : 'Loading product…'}
      </main>
      <Footer />
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1a1a1a]">
      {/* 1. Topstrip & Headers */}
      <TopStrip />
      <HeaderDesktop />
      <HeaderMobile />

      <main className="flex-1 pb-16 sm:pb-24">
        {/* ================= 2. BREADCRUMBS ================= */}
        <div className="border-b border-gray-100 bg-[#FAF8F5]">
          <div className="wrapperContainer py-3">
            <nav className="flex items-center gap-1.5 text-xs text-gray-500 font-light overflow-x-auto whitespace-nowrap" aria-label="Breadcrumb">
              <Link to="/" className="cursor-pointer hover:text-black transition-colors">Home</Link>
              <ChevronRight className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
              <Link to="/collection/women/lehengas" className="cursor-pointer hover:text-black transition-colors">Women</Link>
              <ChevronRight className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
              <Link
                to={`/collection/women/${product.category}`}
                className="hover:text-gray-900 transition-colors"
              >
                {product.categoryTitle}
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
              <span className="text-gray-950 font-medium truncate max-w-xs">{product.name}</span>
            </nav>
          </div>
        </div>

        {/* ================= 3. MAIN PRODUCT DETAIL LAYOUT ================= */}
        <div className="wrapperContainer pt-6 lg:pt-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            
            {/* ----------------- LEFT: IMAGE GALLERY (7 cols on desktop) ----------------- */}
            <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-3 sm:gap-4 select-none">
              
              {/* Vertical Thumbnail Strip on Left */}
              <div className="flex sm:flex-col gap-2.5 overflow-x-auto sm:overflow-y-auto sm:max-h-[620px] scrollbar-none py-1 flex-shrink-0">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImageIndex(idx)}
                    aria-label={`View image angle ${idx + 1}`}
                    className={`relative w-16 h-20 sm:w-20 sm:h-26 rounded-md overflow-hidden border-2 transition-all cursor-pointer flex-shrink-0 bg-neutral-100 ${
                      selectedImageIndex === idx
                        ? 'border-[#6B1D2F] shadow-sm ring-1 ring-[#6B1D2F]/30'
                        : 'border-transparent opacity-75 hover:opacity-100 hover:border-gray-300'
                    }`}
                  >
                    <img
                      src={resolveImage(img, 240)}
                      onError={fallbackBrokenImage}
                      alt={`${product.name} angle ${idx + 1}`}
                      loading={idx < 5 ? 'eager' : 'lazy'}
                      decoding="async"
                      className="w-full h-full object-cover object-top"
                    />
                    <span className="absolute bottom-1 right-1 bg-black/60 text-white text-[8px] font-mono px-1 rounded-xs">
                      {idx + 1}
                    </span>
                  </button>
                ))}
              </div>

              {/* Main Large Product Image with Interactive Zoom */}
              <div className="flex-1 relative aspect-[3/4] bg-neutral-100 rounded-xl overflow-hidden border border-gray-100 shadow-sm">
                
                <div
                  ref={imageContainerRef}
                  onMouseEnter={() => setIsZooming(true)}
                  onMouseLeave={() => setIsZooming(false)}
                  onMouseMove={handleMouseMove}
                  className="w-full h-full cursor-crosshair overflow-hidden relative"
                >
                  <img
                    id="main-product-image"
                    src={resolveImage(product.images[selectedImageIndex], 1200)}
                    onError={fallbackBrokenImage}
                    alt={product.name}
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    className={`w-full h-full object-cover object-top transition-transform duration-200 ease-out ${
                      isZooming ? 'scale-175' : 'scale-100'
                    }`}
                    style={
                      isZooming
                        ? { transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%` }
                        : undefined
                    }
                  />
                </div>

                {/* Tag Badge */}
                {product.tag && (
                  <div className="mobile-image-product-badge absolute top-3.5 left-3.5 z-10 pointer-events-none">
                    <span className={`px-2.5 py-1 text-[10px] font-bold tracking-wider rounded-xs uppercase shadow-sm ${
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
                  </div>
                )}

                {/* Floating Wishlist Button */}
                <FavoriteButton productId={product.id} className="absolute right-3.5 top-3.5 z-10 shadow-md" />

                {/* Prev & Next Image Navigation Chevrons */}
                <button
                  onClick={handlePrevImage}
                  aria-label="Previous view"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 hover:bg-white text-gray-800 flex items-center justify-center shadow-md transition-all cursor-pointer z-10 hover:scale-105 active:scale-95"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={handleNextImage}
                  aria-label="Next view"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 hover:bg-white text-gray-800 flex items-center justify-center shadow-md transition-all cursor-pointer z-10 hover:scale-105 active:scale-95"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>

                {/* Zoom Hint Indicator */}
                <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-xs text-white text-[10px] font-light px-2.5 py-1 rounded-full pointer-events-none flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-[#b38e5d]" />
                  <span>Roll over image to zoom</span>
                </div>
              </div>

            </div>

            {/* ----------------- RIGHT: PRODUCT INFORMATION (5 cols on desktop) ----------------- */}
            <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-24">
              
              {/* Designer & Title */}
              <div id="colour-selector-section" className="scroll-mt-28">
                <div className="flex items-center justify-between">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="min-w-0 truncate text-xs font-semibold uppercase tracking-widest text-[#8c6b3e] flex items-center gap-1">
                      {product.designer}
                      <Check className="w-3 h-3 shrink-0 text-emerald-600" />
                    </span>
                    {product.tag && <span className="mobile-inline-product-badge shrink-0 rounded-sm bg-rose-700 px-1.5 py-0.5 text-[8px] font-bold tracking-wide text-white">{product.tag}</span>}
                  </div>
                  <button
                    onClick={() => {
                      if (navigator.share) {
                        navigator.share({ title: product.name, url: window.location.href });
                      } else {
                        navigator.clipboard.writeText(window.location.href);
                        alert('Product link copied to clipboard!');
                      }
                    }}
                    className="text-gray-400 hover:text-gray-800 transition-colors p-1"
                    title="Share dress"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>

                <h1 className="font-serif text-2xl sm:text-3xl lg:text-3xl text-gray-950 font-normal tracking-tight mt-1">
                  {product.name}
                </h1>
                
                <p className="text-xs text-gray-500 font-light mt-1">
                  {product.subtitle}
                </p>

                {/* Rating & Reviews */}
                {product.reviewsCount > 0 && <div className="flex items-center gap-2 mt-2.5 text-xs">
                  <div className="flex text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <span className="font-semibold text-gray-800">{product.rating}</span>
                  <span className="text-gray-400 font-light">({product.reviewsCount} customer reviews)</span>
                  <span className="text-emerald-700 bg-emerald-50 text-[10px] font-semibold px-2 py-0.5 rounded-full ml-auto">
                    {product.availability}
                  </span>
                </div>}
              </div>

              {/* Pricing Box */}
              <div className="p-4 bg-[#FAF8F5] rounded-lg border border-gray-200/60">
                <div className="flex items-baseline gap-3">
                  <span className="text-2xl sm:text-3xl font-bold text-gray-950 font-sans tracking-tight">
                    ₹{product.price.toLocaleString('en-IN')}
                  </span>
                  {product.discountPercent > 0 && <span className="text-sm text-gray-400 line-through font-light">
                    ₹{product.originalPrice.toLocaleString('en-IN')}
                  </span>}
                  {product.discountPercent > 0 && <span className="text-xs font-semibold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-xs">
                    {product.discountPercent}% OFF
                  </span>}
                </div>
                <p className="text-[11px] text-gray-500 font-light mt-1.5 flex items-center gap-1">
                  <Info className="w-3 h-3 text-gray-400" />
                  <span>Price inclusive of all luxury couture taxes & customs duties.</span>
                </p>
                <p className="mt-1 text-[11px] text-gray-500">
                  Shipping: ₹{Number(product.shippingAmount ?? 0).toLocaleString('en-IN')} per item · Complimentary on orders above ₹5,000
                </p>
              </div>

              {/* Colour Selection */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-800">
                    Colour: <strong className="text-gray-950 font-bold">{selectedColor?.name || 'Select a colour'}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  {product.colours.map((color) => (
                    <button
                      key={color.name}
                      onClick={() => {
                        setSelectedColor(color);
                        setColorError(false);
                      }}
                      className={`group relative w-8 h-8 rounded-full border-2 transition-all cursor-pointer flex items-center justify-center ${
                        selectedColor?.name === color.name
                          ? 'border-[#6B1D2F] scale-110 shadow-xs ring-2 ring-[#6B1D2F]/20'
                          : 'border-gray-300 hover:scale-105'
                      }`}
                      style={{ backgroundColor: color.hex }}
                      title={color.name}
                    >
                      {selectedColor?.name === color.name && (
                        <Check className="w-3.5 h-3.5 text-white drop-shadow-sm" />
                      )}
                    </button>
                  ))}
                </div>
                {colorError && <p role="alert" className="mt-3 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm font-semibold text-red-800 shadow-sm"><Info className="h-4 w-4 shrink-0" />Please select a colour before adding to bag.</p>}
              </div>

              {/* Size Selection with Active State & Validation */}
              <div id="size-selector-section" className="pt-2">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-800">
                    Select Size
                  </span>
                  <button
                    onClick={() => setIsSizeGuideOpen(true)}
                    className="inline-flex items-center gap-1 text-xs text-[#8c6b3e] hover:underline font-medium cursor-pointer"
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    <span>Size Guide</span>
                  </button>
                </div>

                {/* Circular Size Buttons */}
                <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
                  {product.sizes.map((size) => {
                    const isSelected = selectedSize === size;
                    return (
                      <button
                        key={size}
                        disabled={Number(product.sizeStock?.find((entry) => entry.size === size)?.stock ?? product.stock ?? 0) <= 0}
                        onClick={() => {
                          setSelectedSize(size);
                          setSizeError(false);
                        }}
                        className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center justify-center border disabled:opacity-40 disabled:line-through disabled:cursor-not-allowed ${
                          isSelected
                            ? 'bg-[#1a1a1a] text-white border-[#1a1a1a] shadow-md scale-105 ring-2 ring-black/20'
                            : 'bg-white text-gray-800 border-gray-300 hover:border-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
                {product.sizes.length > 0 && product.sizes.every((size) => Number(product.sizeStock?.find((entry) => entry.size === size)?.stock ?? product.stock ?? 0) <= 0) && <p className="mt-2 text-xs font-medium text-red-700">Out of stock</p>}
                {selectedSize && <p className="mt-2 text-xs text-gray-600">{selectedSizeStock > 0 ? `${selectedSizeStock} left` : 'Out of stock'}</p>}

                {/* Validation Error Prompt */}
                {sizeError && (
                  <p className="text-xs text-red-600 font-medium mt-2 flex items-center gap-1 animate-pulse">
                    <Info className="w-3.5 h-3.5" /> Please select a size before adding to bag.
                  </p>
                )}
              </div>

              {/* Quantity Selector */}
              <div className="flex items-center gap-3 pt-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-700">Quantity</span>
                <div className="flex items-center border border-gray-300 rounded-sm bg-white">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-8 h-8 flex items-center justify-center text-gray-700 hover:bg-gray-100 text-sm font-medium cursor-pointer"
                  >
                    -
                  </button>
                  <span className="w-9 text-center text-xs font-semibold text-gray-900">{quantity}</span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(selectedSizeStock || 1, q + 1))}
                    disabled={Boolean(selectedSize && quantity >= selectedSizeStock)}
                    className="w-8 h-8 flex items-center justify-center text-gray-700 hover:bg-gray-100 text-sm font-medium cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Primary Action Buttons (Deep Burgundy Theme) */}
              <div className="space-y-2.5 pt-2">
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={handleAddToBag}
                    disabled={isAddingToBag || isBuyingNow || Boolean(selectedSize && selectedSizeStock <= 0) || Number(product.stock || 0) <= 0}
                    className="w-full py-3.5 bg-[#6B1D2F] hover:bg-[#521422] text-white text-xs font-semibold uppercase tracking-widest rounded-xs flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-98"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>{isAddingToBag ? 'Adding...' : 'Add To Bag'}</span>
                  </button>

                  <button
                    onClick={handleBuyNow}
                    disabled={isAddingToBag || isBuyingNow || Boolean(selectedSize && selectedSizeStock <= 0) || Number(product.stock || 0) <= 0}
                    className="w-full py-3.5 bg-[#1a1a1a] hover:bg-[#333] text-white text-xs font-semibold uppercase tracking-widest rounded-xs flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-98"
                  >
                    <Zap className="w-4 h-4 text-amber-400 fill-amber-400" />
                    <span>{isBuyingNow ? 'Adding...' : 'Buy Now'}</span>
                  </button>
                </div>

                <a
                  href={`https://wa.me/918754170514?text=Hello%20KYRAA%20Style,%20I%20am%20interested%20in%20${encodeURIComponent(product.name)}%20(${product.id})`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 border border-gray-300 hover:border-[#25D366] hover:bg-[#25D366]/5 text-gray-800 text-xs font-medium rounded-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 text-[#25D366]" />
                  <span>Consult Personal Stylist on WhatsApp (+91 8754170514)</span>
                </a>
              </div>

              {/* Delivery Pincode Checker */}
              <div className="p-4 bg-[#FAF8F5] rounded-lg border border-gray-200/60 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-900">
                  <Truck className="w-4 h-4 text-[#8c6b3e]" />
                  <span>Check Delivery Date & COD Availability</span>
                </div>
                
                <form onSubmit={handleCheckPincode} className="flex gap-2">
                  <input
                    type="text"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 6-digit Pincode (e.g. 110001)"
                    className="flex-1 bg-white border border-gray-300 rounded-sm text-xs px-3 py-2 text-gray-900 focus:outline-hidden focus:border-black font-mono"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-black hover:bg-gray-800 text-white text-xs font-semibold uppercase tracking-wider rounded-sm transition-colors cursor-pointer"
                  >
                    Check
                  </button>
                </form>

                {pincodeStatus && (
                  <p className={`text-xs font-medium flex items-center gap-1.5 ${
                    pincodeStatus.valid ? 'text-emerald-700' : 'text-rose-600'
                  }`}>
                    {pincodeStatus.valid ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Info className="w-3.5 h-3.5 text-rose-600" />
                    )}
                    <span>{pincodeStatus.message}</span>
                  </p>
                )}
              </div>

              {/* Service Benefits Ribbon */}
              <div className="grid grid-cols-2 gap-2.5 pt-2 text-xs text-gray-700">
                <div className="flex items-center gap-2 p-2.5 bg-gray-50 rounded-sm border border-gray-100">
                  <Truck className="w-4 h-4 text-[#8c6b3e] flex-shrink-0" />
                  <span className="font-light">Free Express Shipping</span>
                </div>
                <div className="flex items-center gap-2 p-2.5 bg-gray-50 rounded-sm border border-gray-100">
                  <RotateCcw className="w-4 h-4 text-[#8c6b3e] flex-shrink-0" />
                  <span className="font-light">7-Day Hassle-free Returns</span>
                </div>
                <div className="flex items-center gap-2 p-2.5 bg-gray-50 rounded-sm border border-gray-100">
                  <ShieldCheck className="w-4 h-4 text-[#8c6b3e] flex-shrink-0" />
                  <span className="font-light">Assured Handloom Quality</span>
                </div>
                <div className="flex items-center gap-2 p-2.5 bg-gray-50 rounded-sm border border-gray-100">
                  <Banknote className="w-4 h-4 text-[#8c6b3e] flex-shrink-0" />
                  <span className="font-light">Cash on Delivery Available</span>
                </div>
              </div>

              {/* Collapsible Accordions: Description, Fabric, Wash Care, Returns */}
              <div className="border-t border-gray-200 divide-y divide-gray-100 pt-3">
                
                {/* Description */}
                <div>
                  <button
                    onClick={() => toggleAccordion('description')}
                    className="w-full py-3 flex items-center justify-between text-left text-xs font-semibold uppercase tracking-wider text-gray-900 cursor-pointer"
                  >
                    <span>Product Story & Design Inspiration</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${openAccordion === 'description' ? 'rotate-180' : ''}`} />
                  </button>
                  {openAccordion === 'description' && (
                    <div className="pb-4 text-xs text-gray-600 font-light leading-relaxed space-y-2">
                      <p>{product.description}</p>
                      <ul className="list-disc pl-4 space-y-1 text-gray-700">
                        {product.details.map((detail, idx) => (
                          <li key={idx}>{detail}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Fabric & Specifications */}
                <div>
                  <button
                    onClick={() => toggleAccordion('fabric')}
                    className="w-full py-3 flex items-center justify-between text-left text-xs font-semibold uppercase tracking-wider text-gray-900 cursor-pointer"
                  >
                    <span>Fabric, Weave & Specifications</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${openAccordion === 'fabric' ? 'rotate-180' : ''}`} />
                  </button>
                  {openAccordion === 'fabric' && (
                    <div className="pb-4 text-xs text-gray-600 font-light space-y-2">
                      <p><strong className="font-semibold text-gray-800">Primary Fabric:</strong> {product.fabric}</p>
                      <div className="border border-gray-200 rounded-sm overflow-hidden mt-2">
                        <table className="w-full text-xs">
                          <tbody className="divide-y divide-gray-100">
                            {product.specifications.map((spec) => (
                              <tr key={spec.label} className="hover:bg-amber-50/30">
                                <td className="py-2 px-3 font-medium text-gray-500 bg-gray-50 w-2/5">{spec.label}</td>
                                <td className="py-2 px-3 text-gray-900 font-light">{spec.value}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>

                {/* Wash Care & Fit */}
                <div>
                  <button
                    onClick={() => toggleAccordion('care')}
                    className="w-full py-3 flex items-center justify-between text-left text-xs font-semibold uppercase tracking-wider text-gray-900 cursor-pointer"
                  >
                    <span>Wash Care, Fit & Longevity</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${openAccordion === 'care' ? 'rotate-180' : ''}`} />
                  </button>
                  {openAccordion === 'care' && (
                    <div className="pb-4 text-xs text-gray-600 font-light space-y-2">
                      <p><strong className="font-semibold text-gray-800">Wash Care:</strong> {product.washCare}</p>
                      <p><strong className="font-semibold text-gray-800">Fit Note:</strong> {product.fit}</p>
                    </div>
                  )}
                </div>

                {/* Shipping & Returns */}
                <div>
                  <button
                    onClick={() => toggleAccordion('shipping')}
                    className="w-full py-3 flex items-center justify-between text-left text-xs font-semibold uppercase tracking-wider text-gray-900 cursor-pointer"
                  >
                    <span>Shipping, Delivery & Returns Policy</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${openAccordion === 'shipping' ? 'rotate-180' : ''}`} />
                  </button>
                  {openAccordion === 'shipping' && (
                    <div className="pb-4 text-xs text-gray-600 font-light space-y-1.5 leading-relaxed">
                      {(product.shippingPolicy && product.shippingPolicy.length > 0
                        ? product.shippingPolicy
                        : [
                            'Complimentary air express shipping on all domestic orders across India.',
                            'Ready to ship garments dispatch within 24 to 48 business hours.',
                            'Made to Order couture takes 10 to 14 days for hand-embroidery and tailoring.',
                            'Return or exchange within 7 days of delivery with original tags intact.'
                          ]
                      ).map((point, idx) => (
                        <p key={idx}>• {point.replace(/^[•\s-]+/, '')}</p>
                      ))}
                    </div>
                  )}
                </div>

              </div>

            </div>

          </div>
        </div>

        {/* ================= 4. YOU MAY ALSO LIKE (Related Products) ================= */}
        {relatedProducts.length > 0 && (
          <section className="mt-16 sm:mt-24 pt-12 border-t border-gray-200/80 bg-[#FAF8F5] py-12">
            <div className="wrapperContainer">
              <div className="text-center mb-8 sm:mb-10">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#b38e5d]/10 text-[#8c6b3e] rounded-full text-[11px] font-semibold tracking-wider uppercase mb-2">
                  <Sparkles className="w-3 h-3 text-[#b38e5d]" />
                  Curated For You
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl text-gray-950 font-normal tracking-tight">
                  You May Also Like
                </h2>
                <div className="relative flex items-center justify-center w-20 mx-auto my-2">
                  <div className="w-full h-px bg-gray-200" />
                  <span className="absolute bg-[#FAF8F5] px-2 text-[#b38e5d] text-[10px]">&#9670;</span>
                </div>
                <p className="text-xs text-gray-500 font-light max-w-md mx-auto">
                  Similar handcrafted silhouettes from the {product.categoryTitle} collection
                </p>
              </div>

              {/* 4 Cards Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
                {relatedProducts.map((rel) => (
                  <Link
                    key={rel.id}
                    to={`/product/${rel.slug}`}
                    className="group bg-white rounded-lg overflow-hidden border border-gray-100 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col"
                  >
                    <div className="touch-product-gallery-host aspect-[3/4] bg-neutral-100 overflow-hidden relative">
                      <img
                        src={resolveImage(rel.images[0], 600)}
                        onError={fallbackBrokenImage}
                        alt={rel.name}
                        loading="lazy"
                        decoding="async"
                        className="touch-product-desktop-image w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      />
                      <TouchProductGallery images={rel.images} alt={rel.name} eager={false} fadeMs={500} />
                      {rel.tag && (
                        <span className="mobile-image-product-badge mobile-product-badge absolute top-2 left-2 bg-[#1a1a1a] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-xs uppercase">
                          {rel.tag}
                        </span>
                      )}
                    </div>
                    <div className="p-3 sm:p-3.5 flex flex-col flex-1 justify-between">
                      <div>
                        <div className="flex min-w-0 items-center gap-1.5">
                          <span className="min-w-0 truncate text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                            {rel.designer}
                          </span>
                          {rel.tag && <span className="mobile-inline-product-badge shrink-0 rounded-sm bg-rose-700 px-1.5 py-0.5 text-[8px] font-bold tracking-wide text-white">{rel.tag}</span>}
                        </div>
                        <h3 className="text-xs sm:text-sm font-medium text-gray-900 group-hover:text-[#b38e5d] line-clamp-1 mt-0.5 transition-colors">
                          {rel.name}
                        </h3>
                      </div>
                      <div className="mt-2 pt-2 border-t border-gray-50 flex items-baseline gap-1.5 flex-wrap">
                        <span className="text-xs sm:text-sm font-semibold text-gray-950">
                          ₹{rel.price.toLocaleString('en-IN')}
                        </span>
                        {rel.discountPercent > 0 && <span className="text-[10px] text-gray-400 line-through">
                          ₹{rel.originalPrice.toLocaleString('en-IN')}
                        </span>}
                        {rel.discountPercent > 0 && <span className="text-[10px] font-semibold text-emerald-700">
                          {rel.discountPercent}% off
                        </span>}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ================= 5. RECENTLY VIEWED PRODUCTS ================= */}
        {recentlyViewed.length > 0 && (
          <section className="mt-12 bg-white py-12 border-t border-gray-100">
            <div className="wrapperContainer">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="font-serif text-xl sm:text-2xl text-gray-900 font-normal">
                    Recently Viewed
                  </h2>
                  <p className="text-xs text-gray-500 font-light mt-0.5">
                    Items you previously browsed
                  </p>
                </div>
                <Link
                  to={`/collection/women/${product.category}`}
                  className="text-xs text-[#8c6b3e] hover:underline font-medium inline-flex items-center gap-1"
                >
                  <span>View All in {product.categoryTitle}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
                {recentlyViewed.map((item) => (
                  <Link
                    key={item.id}
                    to={`/product/${item.slug}`}
                    className="group bg-white rounded-lg overflow-hidden border border-gray-100 shadow-xs hover:shadow-lg transition-all flex flex-col"
                  >
                    <div className="touch-product-gallery-host aspect-[3/4] bg-neutral-100 overflow-hidden relative">
                      <img
                        src={resolveImage(item.images[0], 600)}
                        onError={fallbackBrokenImage}
                        alt={item.name}
                        loading="lazy"
                        decoding="async"
                        className="touch-product-desktop-image w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                      />
                      <TouchProductGallery images={item.images} alt={item.name} fadeMs={300} />
                    </div>
                    <div className="p-3">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 block line-clamp-1">
                        {item.designer}
                      </span>
                      <h3 className="text-xs font-medium text-gray-900 line-clamp-1 mt-0.5 group-hover:text-[#b38e5d] transition-colors">
                        {item.name}
                      </h3>
                      <div className="mt-1 text-xs font-semibold text-gray-950">
                        ₹{item.price.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

      </main>

      {/* ================= 6. MOBILE STICKY BOTTOM BAR ================= */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200 px-4 py-2.5 flex items-center justify-between shadow-[0_-4px_12px_rgba(0,0,0,0.08)]">
        <div>
          <div className="text-xs font-semibold text-gray-950">
            ₹{product.price.toLocaleString('en-IN')}
          </div>
          <div className="text-[10px] text-gray-500 font-light">
            {selectedSize ? `Size: ${selectedSize}` : 'Select a size'}
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleAddToBag}
            disabled={isAddingToBag || isBuyingNow}
            className="px-5 py-2.5 bg-[#6B1D2F] text-white text-xs font-semibold uppercase tracking-wider rounded-xs flex items-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{isAddingToBag ? 'Adding...' : 'Add To Bag'}</span>
          </button>
        </div>
      </div>

      {/* Size Guide Modal */}
      <SizeGuideModal
        isOpen={isSizeGuideOpen}
        onClose={() => setIsSizeGuideOpen(false)}
      />

      {/* Footer */}
      <Footer />
    </div>
  );
};
