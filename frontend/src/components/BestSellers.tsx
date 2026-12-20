import React, { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Heart, Sparkles, X, ShoppingBag, MessageCircle, Star } from 'lucide-react';
import { productService } from '../services/productService';
import { optimizeCloudinaryUrl } from '../utils/cloudinaryImage';

export interface BestSellerProduct {
  id: string;
  name: string;
  designer: string;
  category: 'anarkalis' | 'gowns' | 'salwars' | 'kurtis';
  categoryLabel: string;
  price: string;
  originalPrice: string;
  discount: string;
  rating: number;
  reviewsCount: number;
  tag: 'BESTSELLER' | 'READY TO SHIP' | 'TRENDING' | 'LIMITED EDITION';
  image: string;
  hoverImage: string;
  description: string;
}

const BEST_SELLERS: BestSellerProduct[] = [
  {
    id: 'midnight-garden-suit',
    name: 'Midnight Garden Embroidered Suit',
    designer: 'KYRAA ATELIER',
    category: 'salwars',
    categoryLabel: 'Salwar & Churidar Sets',
    price: '₹8,490',
    originalPrice: '₹10,990',
    discount: '23% off',
    rating: 4.9,
    reviewsCount: 148,
    tag: 'BESTSELLER',
    image: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869789/kyraastyle/bestsellers/newarrival1.jpg',
    hoverImage: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869788/kyraastyle/bestsellers/newarrival1-cloth.jpg',
    description: 'A deeply considered embroidered suit from the Kyraa flagship edit featuring intricate zardozi needlework on midnight slub silk.'
  },
  {
    id: 'ruby-heirloom-gown',
    name: 'Ruby Heirloom Evening Gown',
    designer: 'VARUN CHAKKILAM',
    category: 'gowns',
    categoryLabel: 'Full Frocks & Gowns',
    price: '₹12,990',
    originalPrice: '₹16,500',
    discount: '21% off',
    rating: 5.0,
    reviewsCount: 92,
    tag: 'TRENDING',
    image: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869793/kyraastyle/bestsellers/newarrival2.jpg',
    hoverImage: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869792/kyraastyle/bestsellers/newarrival2-cloth.jpg',
    description: 'A rich evening silhouette crafted in deep crimson silk velvet, adorned with handcrafted dabka work and an imperial flared trail.'
  },
  {
    id: 'emerald-garden-anarkali',
    name: 'Emerald Garden Anarkali',
    designer: 'PAULMI & HARSH',
    category: 'anarkalis',
    categoryLabel: 'Anarkali Suits',
    price: '₹11,490',
    originalPrice: '₹14,200',
    discount: '19% off',
    rating: 4.8,
    reviewsCount: 115,
    tag: 'BESTSELLER',
    image: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869795/kyraastyle/bestsellers/newarrival3.jpg',
    hoverImage: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869794/kyraastyle/bestsellers/newarrival3-cloth.jpg',
    description: 'A fluid bottle green pure raw silk Anarkali paired with a gossamer organza dupatta and heritage antique gold thread accents.'
  },
  {
    id: 'sapphire-embroidered-gown',
    name: 'Sapphire Embroidered Gown',
    designer: 'SEEMA GUJRAL',
    category: 'gowns',
    categoryLabel: 'Evening Gowns',
    price: '₹13,990',
    originalPrice: '₹17,500',
    discount: '20% off',
    rating: 4.9,
    reviewsCount: 210,
    tag: 'BESTSELLER',
    image: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869797/kyraastyle/bestsellers/newarrival4.jpg',
    hoverImage: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869797/kyraastyle/bestsellers/newarrival4-cloth.jpg',
    description: 'A midnight sapphire statement gown with hand-applied micro-sequins, structured corset bodice, and cascading pleated flare.'
  },
  {
    id: 'golden-hour-suit',
    name: 'Golden Hour Celebration Suit',
    designer: 'TARUN TAHILIANI',
    category: 'salwars',
    categoryLabel: 'Salwar Suits',
    price: '₹9,990',
    originalPrice: '₹12,800',
    discount: '22% off',
    rating: 4.9,
    reviewsCount: 134,
    tag: 'READY TO SHIP',
    image: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869799/kyraastyle/bestsellers/newarrival5.jpg',
    hoverImage: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869798/kyraastyle/bestsellers/newarrival5-cloth.webp',
    description: 'Warm champagne-gold raw silk kurta and flared palazzo set, tailored with refined scalloped hems and gota patti marodi embroidery.'
  },
  {
    id: 'teal-blossom-anarkali',
    name: 'Teal Blossom Anarkali',
    designer: 'RIDHI MEHRA',
    category: 'anarkalis',
    categoryLabel: 'Anarkali Suits',
    price: '₹10,990',
    originalPrice: '₹13,500',
    discount: '18% off',
    rating: 5.0,
    reviewsCount: 86,
    tag: 'BESTSELLER',
    image: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869802/kyraastyle/bestsellers/newarrival6.jpg',
    hoverImage: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869800/kyraastyle/bestsellers/newarrival6-cloth.jpg',
    description: 'Timeless jewel-toned teal Anarkali crafted from handloom chanderi silk with delicate pearl and resham thread embellishments.'
  },
  {
    id: 'lavender-dream-gown',
    name: 'Lavender Dream Cascading Gown',
    designer: 'MAHIMA MAHAJAN',
    category: 'gowns',
    categoryLabel: 'Full Frocks & Gowns',
    price: '₹12,490',
    originalPrice: '₹15,900',
    discount: '21% off',
    rating: 4.9,
    reviewsCount: 167,
    tag: 'LIMITED EDITION',
    image: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869804/kyraastyle/bestsellers/newarrival7.jpg',
    hoverImage: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869803/kyraastyle/bestsellers/newarrival7-cloth.jpg',
    description: 'Ethereal lavender layered organza gown with subtle crystal accents, designed for grand receptions and celebratory cocktail evenings.'
  },
  {
    id: 'coral-garden-look',
    name: 'Coral Garden Festive Look',
    designer: 'DEVNAAGRI',
    category: 'kurtis',
    categoryLabel: 'Short Tops & Sets',
    price: '₹11,990',
    originalPrice: '₹14,900',
    discount: '19% off',
    rating: 4.8,
    reviewsCount: 79,
    tag: 'TRENDING',
    image: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869806/kyraastyle/bestsellers/newarrival8.jpg',
    hoverImage: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869805/kyraastyle/bestsellers/newarrival8-cloth.jpg',
    description: 'Fresh coral silk silhouette with botanical hand-embroidery, tailored pants, and a light-as-air printed floral organza drape.'
  },
  {
    id: 'ivory-lumiere-set',
    name: 'Ivory Lumière Embroidered Set',
    designer: 'CONTRAST BY PARTH',
    category: 'kurtis',
    categoryLabel: 'Kurti Sets',
    price: '₹14,990',
    originalPrice: '₹18,500',
    discount: '19% off',
    rating: 5.0,
    reviewsCount: 104,
    tag: 'BESTSELLER',
    image: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869808/kyraastyle/bestsellers/newarrival9.jpg',
    hoverImage: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869807/kyraastyle/bestsellers/newarrival9-cloth.jpg',
    description: 'Understated opulence in pure ivory silk, intricately embellished with tone-on-tone resham embroidery and delicate gold highlights.'
  },
  {
    id: 'plum-royale-anarkali',
    name: 'Plum Royale Anarkali Suit',
    designer: 'RITU KUMAR',
    category: 'anarkalis',
    categoryLabel: 'Anarkali Suits',
    price: '₹13,490',
    originalPrice: '₹16,800',
    discount: '20% off',
    rating: 4.9,
    reviewsCount: 193,
    tag: 'BESTSELLER',
    image: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869791/kyraastyle/bestsellers/newarrival10.jpg',
    hoverImage: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869790/kyraastyle/bestsellers/newarrival10-cloth.jpg',
    description: 'Majestic royal plum velvet and georgette Anarkali set, rich with antique gold zardozi motifs and a companion embroidered shawl.'
  }
];

type CategoryFilter = 'all' | 'anarkalis' | 'gowns' | 'salwars' | 'kurtis';

export const BestSellers: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [wishlist, setWishlist] = useState<Record<string, boolean>>({});
  const [selectedProduct, setSelectedProduct] = useState<BestSellerProduct | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [apiProducts, setApiProducts] = useState<BestSellerProduct[] | null>(null);
  const [revealedHover, setRevealedHover] = useState<Record<string, boolean>>({});
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const revealHoverImage = (id: string) => {
    setRevealedHover((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  // Sync with MongoDB collections API
  useEffect(() => {
    let isMounted = true;
    productService.getBestSellers(activeCategory).then((items) => {
      if (isMounted && items && items.length > 0) {
        const mapped: BestSellerProduct[] = items.map((p) => {
          let catKey: 'anarkalis' | 'gowns' | 'salwars' | 'kurtis' = 'anarkalis';
          const c = (p.category || '').toLowerCase();
          if (c.includes('gown')) catKey = 'gowns';
          else if (c.includes('salwar') || c.includes('sharara')) catKey = 'salwars';
          else if (c.includes('kurta') || c.includes('dress')) catKey = 'kurtis';
          else if (c.includes('anarkali')) catKey = 'anarkalis';

          return {
            id: p.slug || p.id,
            name: p.name,
            designer: p.designer || p.brand || 'KYRAA ATELIER',
            category: catKey,
            categoryLabel: p.categoryTitle || p.category,
            price: `₹${p.price.toLocaleString('en-IN')}`,
            originalPrice: `₹${p.originalPrice.toLocaleString('en-IN')}`,
            discount: p.discountPercent > 0 ? `${p.discountPercent}% off` : '',
            rating: p.rating,
            reviewsCount: p.reviewsCount,
            tag: (p.tag as any) || 'BESTSELLER',
            image: p.images[0] || '',
            hoverImage: p.clothImage || p.hoverImage || p.images[1] || p.images[0] || '',
            description: p.description
          };
        });
        setApiProducts(mapped);
      } else if (isMounted && items && items.length === 0 && activeCategory !== 'all') {
        setApiProducts([]);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [activeCategory]);

  const filteredProducts = apiProducts !== null
    ? (activeCategory === 'all'
        ? apiProducts
        : apiProducts.filter((p) => p.category === activeCategory))
    : (activeCategory === 'all'
        ? BEST_SELLERS
        : BEST_SELLERS.filter((p) => p.category === activeCategory));

  const toggleWishlist = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setWishlist((prev) => ({ ...prev, [id]: !prev[id] }));
  };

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
              { key: 'anarkalis', label: 'Anarkali Suits' },
              { key: 'gowns', label: 'Evening Gowns' },
              { key: 'salwars', label: 'Salwar Sets' },
              { key: 'kurtis', label: 'Kurti Sets' }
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
            className="absolute -left-3 sm:-left-4 lg:-left-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white text-gray-800 shadow-[0_4px_14px_rgba(0,0,0,0.15)] border border-gray-100 flex items-center justify-center hover:bg-black hover:text-white transition-all cursor-pointer active:scale-95 hover:scale-105"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          {/* Desktop & Mobile Right Arrow */}
          <button
            onClick={() => scroll('right')}
            aria-label="Next best sellers"
            title="Next"
            className="absolute -right-3 sm:-right-4 lg:-right-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white text-gray-800 shadow-[0_4px_14px_rgba(0,0,0,0.15)] border border-gray-100 flex items-center justify-center hover:bg-black hover:text-white transition-all cursor-pointer active:scale-95 hover:scale-105"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          {/* Scrollable Track */}
          <div
            ref={scrollContainerRef}
            className="flex gap-3 sm:gap-4 lg:gap-6 overflow-x-auto scrollbar-none scroll-smooth pb-4 px-1"
          >
            {filteredProducts.map((product) => {
              const isWishlisted = !!wishlist[product.id];

              return (
                <div
                  key={product.id}
                  onClick={() => setSelectedProduct(product)}
                  onMouseEnter={() => revealHoverImage(product.id)}
                  onTouchStart={() => revealHoverImage(product.id)}
                  onFocus={() => revealHoverImage(product.id)}
                  className="group flex-shrink-0 w-[170px] sm:w-[220px] lg:w-[270px] flex flex-col cursor-pointer select-none bg-white rounded-lg transition-transform duration-300"
                >
                  {/* Image Container with Fabric Detail Hover Swap */}
                  <div className="relative aspect-[3/4] bg-neutral-100 overflow-hidden rounded-xl border border-gray-100 shadow-xs group-hover:shadow-lg transition-all duration-500">
                    
                    {/* Primary Model Photo */}
                    <img
                      src={optimizeCloudinaryUrl(product.image, 640)}
                      alt={product.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-top transition-opacity duration-700 ease-out group-hover:opacity-0"
                    />

                    {/* Secondary Fabric/Cloth Zoom Photo on Hover (deferred until interaction) */}
                    {revealedHover[product.id] && (
                      <img
                        src={optimizeCloudinaryUrl(product.hoverImage, 640)}
                        alt={`${product.name} fabric detail`}
                        decoding="async"
                        className="absolute inset-0 w-full h-full object-cover object-top opacity-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700 ease-out"
                      />
                    )}

                    {/* Tag / Badge */}
                    <div className="absolute top-2.5 left-2.5 z-10">
                      <span className={`px-2 py-0.5 text-[9px] sm:text-[10px] font-bold tracking-wider rounded-xs uppercase shadow-xs ${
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

                    {/* Wishlist Heart Icon */}
                    <button
                      aria-label="Add to wishlist"
                      onClick={(e) => toggleWishlist(product.id, e)}
                      className="absolute top-2.5 right-2.5 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/85 hover:bg-white flex items-center justify-center text-gray-700 hover:text-red-500 transition-all shadow-xs z-10 cursor-pointer active:scale-90"
                    >
                      <Heart
                        className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-colors ${
                          isWishlisted ? 'fill-red-500 text-red-500' : 'text-gray-600'
                        }`}
                      />
                    </button>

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
                    <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-gray-500 line-clamp-1">
                      {product.designer}
                    </span>
                    
                    <h3 className="text-xs sm:text-sm text-gray-900 font-medium mt-0.5 line-clamp-1 group-hover:text-[#b38e5d] transition-colors">
                      {product.name}
                    </h3>

                    {/* Rating */}
                    <div className="flex items-center gap-1 mt-1 text-[11px] text-amber-500">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      <span className="font-semibold text-gray-800 text-[11px]">{product.rating}</span>
                      <span className="text-gray-400 text-[10px]">({product.reviewsCount})</span>
                    </div>

                    {/* Price with discount */}
                    <div className="mt-1.5 flex flex-wrap items-baseline gap-1.5 sm:gap-2">
                      <span className="text-xs sm:text-sm font-semibold text-gray-950">
                        {product.price}
                      </span>
                      <span className="text-[10px] sm:text-xs text-gray-400 line-through">
                        {product.originalPrice}
                      </span>
                      <span className="text-[10px] font-semibold text-emerald-700">
                        {product.discount}
                      </span>
                    </div>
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
                src={optimizeCloudinaryUrl(selectedProduct.image, 900)}
                alt={selectedProduct.name}
                decoding="async"
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute top-3 left-3">
                <span className="px-2 py-0.5 text-[10px] font-bold tracking-wider rounded-xs uppercase bg-[#1a1a1a] text-white">
                  {selectedProduct.tag}
                </span>
              </div>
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
                <div className="flex items-center gap-1.5 mt-2 text-xs">
                  <div className="flex text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <span className="font-semibold text-gray-800">{selectedProduct.rating}</span>
                  <span className="text-gray-400">({selectedProduct.reviewsCount} customer reviews)</span>
                </div>

                {/* Price */}
                <div className="mt-3 flex items-baseline gap-2.5">
                  <span className="text-lg font-bold text-gray-950">
                    {selectedProduct.price}
                  </span>
                  <span className="text-xs text-gray-400 line-through">
                    {selectedProduct.originalPrice}
                  </span>
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-xs">
                    {selectedProduct.discount}
                  </span>
                </div>

                <p className="text-xs text-gray-600 font-light mt-3 leading-relaxed">
                  {selectedProduct.description}
                </p>

                {/* Size Selector */}
                <div className="mt-4">
                  <label className="text-[11px] font-semibold text-gray-700 uppercase tracking-wider block mb-1.5">
                    Select Size
                  </label>
                  <div className="flex gap-2">
                    {['XS', 'S', 'M', 'L', 'XL', 'Custom'].map((size) => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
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
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 space-y-2 pt-4 border-t border-gray-100">
                <button
                  onClick={() => alert(`Added "${selectedProduct.name}" (Size: ${selectedSize}) to your bag!`)}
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

