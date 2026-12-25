import { resolveImage } from '../services/resolveImage';
import React, { useState, useEffect } from 'react';
import {
  X,
  Upload,
  Plus,
  Trash2,
  MoveLeft,
  MoveRight,
  Star,
  Check,
  Eye,
  Sparkles,
  Info,
  Loader2,
  Layers,
  Tag,
  DollarSign,
  Palette,
  Ruler,
  FileText,
  Truck,
  Heart
} from 'lucide-react';
import {
  AdminProduct,
  AdminCategory,
  AdminProductImage,
  AdminProductColor,
  AdminProductSpecification
} from '../types';
import { adminProductService } from '../services/api';
import PRODUCT_BADGES from '../../../shared/productBadges.json';
import SHOP_OCCASIONS from '../../../shared/shopOccasions.json';

const normalizeBadge = (value?: string) => {
  const clean = String(value || '').trim();
  if (!clean || clean.toLowerCase() === 'none') return '';
  return PRODUCT_BADGES.find((option) => option.toLowerCase() === clean.toLowerCase()) || '';
};

interface ProductFormModalProps {
  product: AdminProduct | null;
  categories: AdminCategory[];
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

// Character limits specified in Section 15
const LIMITS = {
  brand: 60,
  name: 120,
  slug: 140,
  subtitle: 180,
  description: 2000,
  story: 2000,
  highlight: 180,
  specLabel: 60,
  specValue: 250,
  washCare: 500,
  fitNote: 500,
  shippingPoint: 200,
  colorName: 40,
  altText: 150
};

const DEFAULT_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

const DEFAULT_SPECS = [
  { label: 'Primary Fabric', value: 'Handloom Raw Silk & Tissue Chanderi' },
  { label: 'Fabric & Weave', value: 'Handloom Raw Silk & Chiffon Dupatta' },
  { label: 'Embroidery Style', value: 'Handcrafted Zardozi, Resham & Zari Needlework' },
  { label: 'Silhouette', value: 'Full-length Pure Raw Silk Anarkali' },
  { label: 'Neckline', value: 'Artisan Sweetheart / High Band Collar' },
  { label: 'Sleeve Styling', value: 'Full Length Churidar Sleeves / Cape Sleeves' },
  { label: 'Lining', value: '100% Pure Mulberry Silk / Soft Cotton Mulmul' },
  { label: 'Opening / Closure', value: 'Concealed Side YKK Zipper with Hand-knotted Latkan' },
  { label: 'Origin', value: 'Handcrafted in India by Master Hereditary Karigars' }
];

const DEFAULT_SHIPPING = [
  'Complimentary air express shipping on all domestic orders across India.',
  'Ready-to-ship garments dispatch within 24 to 48 business hours.',
  'Made-to-order couture takes 10 to 14 days for hand-embroidery and tailoring.',
  'Return or exchange within 7 days of delivery with original tags intact.'
];

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  product,
  categories,
  isOpen,
  onClose,
  onSuccess
}) => {
  const isEditing = Boolean(product);
  const [activeTab, setActiveTab] = useState<'basic' | 'images' | 'pricing' | 'specs' | 'story' | 'collections'>('basic');

  // Form State
  const [brand, setBrand] = useState('PAULMI & HARSH');
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState(categories[0]?.slug || 'anarkalis');
  const [shopByOccasions, setShopByOccasions] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [sku, setSku] = useState('');
  const [availability, setAvailability] = useState('Ready to Ship');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');
  const [badge, setBadge] = useState('Bestseller');

  // Pricing & Ratings
  const [sellingPrice, setSellingPrice] = useState<number>(11490);
  const [originalPrice, setOriginalPrice] = useState<number>(14200);
  const [shippingAmount, setShippingAmount] = useState<number>(0);
  const [rating, setRating] = useState<number>(0);
  const [reviewsCount, setReviewsCount] = useState<number>(0);

  // Gallery
  const [images, setImages] = useState<AdminProductImage[]>([]);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [manualImageUrl, setManualImageUrl] = useState('');
  const [clothImage, setClothImage] = useState<string>('');
  const [isUploadingClothImage, setIsUploadingClothImage] = useState(false);
  const [previewHovered, setPreviewHovered] = useState(false);

  // Colors & Sizes
  const [colours, setColours] = useState<AdminProductColor[]>([
    { name: 'Emerald Green', hex: '#075A3D' }
  ]);
  const [sizes, setSizes] = useState<string[]>(['XS', 'S', 'M', 'L', 'XL', 'XXL']);
  const [sizeStock, setSizeStock] = useState<Record<string, number>>({});
  const [customSizeInput, setCustomSizeInput] = useState('');

  // Specifications
  const [specifications, setSpecifications] = useState<AdminProductSpecification[]>(DEFAULT_SPECS);

  // Story & Care
  const [storyHeading, setStoryHeading] = useState('Product Story & Design Inspiration');
  const [storyText, setStoryText] = useState('');
  const [highlights, setHighlights] = useState<string[]>([
    'Signature artisanal couture design by master ateliers.',
    'Hand-embroidered using antique gold wire.',
    'Includes tailored ensemble with luxury lining and seam allowance.',
    'Certified authentic handloom weave with silk hallmark.'
  ]);
  const [washCare, setWashCare] = useState(
    'Strictly Dry Clean Only. Store wrapped in the complimentary pure cotton muslin garment bag away from direct sunlight.'
  );
  const [fitNote, setFitNote] = useState(
    'Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement.'
  );
  const [shippingPolicy, setShippingPolicy] = useState<string[]>(DEFAULT_SHIPPING);

  // Collections (3 Independent Flags)
  const [isBestSeller, setIsBestSeller] = useState(true);
  const [isNewArrival, setIsNewArrival] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);

  // Loading & Errors
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Auto-slug generator
  const slugify = (text: string) => {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  const handleNameChange = (val: string) => {
    setName(val.slice(0, LIMITS.name));
    if (!slugManuallyEdited) {
      setSlug(slugify(val).slice(0, LIMITS.slug));
    }
  };

  // Populate state on edit
  useEffect(() => {
    if (product) {
      setBrand(product.brand || product.designer || 'KYRAA ATELIER');
      setName(product.name || '');
      setSlug(product.slug || '');
      setSlugManuallyEdited(true);
      setSubtitle(product.subtitle || '');
      setCategory(product.category || categories[0]?.slug || 'anarkalis');
      // The admin assigns each dress to one occasion. Keep only one value
      // when loading older products that may have multiple assignments.
      setShopByOccasions((product.shopByOccasions || []).slice(0, 1));
      setDescription(product.description || '');
      setSku(product.sku || product.productId || '');
      setAvailability(product.availability || 'Ready to Ship');
      setStatus(product.status || 'active');
      setBadge(normalizeBadge(product.badge ?? product.tag));

      setSellingPrice(Number(product.price) || Number(product.pricing?.sellingPrice) || 0);
      setOriginalPrice(Number(product.originalPrice) || Number(product.pricing?.originalPrice) || 0);
      setShippingAmount(product.shippingAmount !== undefined && product.shippingAmount !== null && Number.isFinite(Number(product.shippingAmount))
        ? Math.max(0, Number(product.shippingAmount))
        : 0);
      setRating(Number(product.rating) || 0);
      setReviewsCount(Number(product.reviewsCount) || 0);

      setImages(product.images || []);
      setClothImage(product.clothImage || product.hoverImage || (product.images && product.images[1]?.url) || '');
      setColours(
        product.colours && product.colours.length > 0
          ? product.colours.map(c => ({ name: c.name, hex: c.hex || c.hexCode || '#000000', image: c.image }))
          : [{ name: 'Emerald Green', hex: '#075A3D' }]
      );
      setSizes(product.sizes || DEFAULT_SIZES);
      setSizeStock(Object.fromEntries((product.sizeStock || product.sizes?.map((size) => ({ size, stock: product.stock || 0 })) || []).map((entry) => [entry.size, Number(entry.stock) || 0])));
      setSpecifications(
        product.specifications && product.specifications.length > 0
          ? product.specifications
          : DEFAULT_SPECS
      );

      setStoryHeading(product.productStory?.heading || 'Product Story & Design Inspiration');
      setStoryText(product.productStory?.description || product.description || '');
      setHighlights(
        product.productStory?.highlights && product.productStory.highlights.length > 0
          ? product.productStory.highlights
          : product.details || []
      );

      setWashCare(product.care?.washCare || product.washCare || '');
      setFitNote(product.care?.fitNote || product.fit || '');
      setShippingPolicy(
        product.shippingPolicy && product.shippingPolicy.length > 0
          ? product.shippingPolicy
          : DEFAULT_SHIPPING
      );

      setIsBestSeller(Boolean(product.collections?.isBestSeller));
      setIsNewArrival(Boolean(product.collections?.isNewArrival));
      setIsFeatured(Boolean(product.collections?.isFeatured));
    } else {
      // Reset defaults for Add
      setBrand('PAULMI & HARSH');
      setName('');
      setSlug('');
      setSlugManuallyEdited(false);
      setSubtitle('');
      setCategory(categories[0]?.slug || 'anarkalis');
      setShopByOccasions([]);
      setDescription('');
      setSku('');
      setAvailability('Ready to Ship');
      setStatus('active');
      setBadge('Bestseller');

      setSellingPrice(11490);
      setOriginalPrice(14200);
      setShippingAmount(0);
      setRating(5.0);
      setReviewsCount(42);

      setImages([]);
      setClothImage('');
      setColours([{ name: 'Emerald Green', hex: '#075A3D' }]);
      setSizes(DEFAULT_SIZES);
      setSizeStock(Object.fromEntries(DEFAULT_SIZES.map((size) => [size, 0])));
      setSpecifications(DEFAULT_SPECS);

      setStoryHeading('Product Story & Design Inspiration');
      setStoryText('');
      setHighlights([
        'Signature artisanal couture design by master ateliers.',
        'Hand-embroidered using antique gold wire.',
        'Includes tailored ensemble with luxury lining and seam allowance.',
        'Certified authentic handloom weave with silk hallmark.'
      ]);

      setWashCare(
        'Strictly Dry Clean Only. Store wrapped in the complimentary pure cotton muslin garment bag away from direct sunlight.'
      );
      setFitNote(
        'Tailored couture fit. Designed to gently sculpt the bust and waist while allowing effortless regal movement.'
      );
      setShippingPolicy(DEFAULT_SHIPPING);

      setIsBestSeller(true);
      setIsNewArrival(false);
      setIsFeatured(false);
    }
    setErrorMessage('');
    setActiveTab('basic');
  }, [product, categories, isOpen]);

  if (!isOpen) return null;

  // Discount % live calculation
  const discountPercent =
    originalPrice > 0 && originalPrice > sellingPrice
      ? Math.round(((originalPrice - sellingPrice) / originalPrice) * 100)
      : 0;

  // Multiple image upload to local backend storage
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploadingImages(true);
    setErrorMessage('');
    try {
      const fileArray = Array.from(files);
      const catSlug = category || 'general';
      const prodSlug = slug || slugify(name) || 'new-dress';

      const uploaded = await adminProductService.uploadImages(fileArray, catSlug, prodSlug);
      setImages((prev) => {
        const startPos = prev.length;
        const newImgs = uploaded.map((img, idx) => ({
          ...img,
          position: startPos + idx + 1,
          isPrimary: prev.length === 0 && idx === 0
        }));
        return [...prev, ...newImgs];
      });
    } catch (err: any) {
      setErrorMessage(err.message || 'Image upload failed. Please try again.');
    } finally {
      setIsUploadingImages(false);
      e.target.value = '';
    }
  };

  const handleAddManualImage = () => {
    if (!manualImageUrl.trim()) return;
    setImages((prev) => [
      ...prev,
      {
        url: manualImageUrl.trim(),
        alt: `${name} view`,
        position: prev.length + 1,
        isPrimary: prev.length === 0
      }
    ]);
    setManualImageUrl('');
  };

  const setPrimaryImage = (index: number) => {
    setImages((prev) =>
      prev.map((img, i) => ({
        ...img,
        isPrimary: i === index
      }))
    );
  };

  const handleClothFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploadingClothImage(true);
    setErrorMessage('');
    try {
      const catSlug = category || 'general';
      const prodSlug = slug || slugify(name) || 'new-dress';
      const uploaded = await adminProductService.uploadImages([files[0]], catSlug, `${prodSlug}-cloth`);
      if (uploaded.length > 0) {
        const clothUrl = uploaded[0].url;
        setClothImage(clothUrl);
        setImages((prev) => {
          if (prev.some((img) => img.url === clothUrl)) {
            return prev.map((img) => ({
              ...img,
              isClothImage: img.url === clothUrl
            }));
          }
          return [
            ...prev,
            {
              url: clothUrl,
              alt: `${name} cloth detail`,
              position: prev.length + 1,
              isPrimary: false,
              isClothImage: true
            }
          ];
        });
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Cloth image upload failed.');
    } finally {
      setIsUploadingClothImage(false);
      e.target.value = '';
    }
  };

  const setClothImageFromGallery = (url: string) => {
    setClothImage(url);
    setImages((prev) =>
      prev.map((img) => ({
        ...img,
        isClothImage: img.url === url
      }))
    );
  };

  const moveImage = (index: number, direction: 'left' | 'right') => {
    setImages((prev) => {
      const targetIndex = direction === 'left' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[targetIndex];
      copy[targetIndex] = temp;
      // Re-index positions
      return copy.map((img, i) => ({ ...img, position: i + 1 }));
    });
  };

  const removeImage = (index: number) => {
    setImages((prev) => {
      const filtered = prev.filter((_, i) => i !== index);
      // Ensure at least one is primary if list not empty
      if (filtered.length > 0 && !filtered.some((img) => img.isPrimary)) {
        filtered[0].isPrimary = true;
      }
      return filtered.map((img, i) => ({ ...img, position: i + 1 }));
    });
  };

  // Color management
  const addColor = () => {
    setColours((prev) => [...prev, { name: 'Forest Green', hex: '#426B42' }]);
  };

  const updateColor = (index: number, field: keyof AdminProductColor, value: string) => {
    setColours((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const removeColor = (index: number) => {
    if (colours.length <= 1) return;
    setColours((prev) => prev.filter((_, i) => i !== index));
  };

  // Size management
  const toggleSize = (sizeVal: string) => {
    if (sizes.includes(sizeVal)) setSizes((prev) => prev.filter((s) => s !== sizeVal));
    else {
      setSizes((prev) => [...prev, sizeVal]);
      setSizeStock((prev) => ({ ...prev, [sizeVal]: prev[sizeVal] ?? 0 }));
    }
  };

  const addCustomSize = () => {
    const val = customSizeInput.trim().toUpperCase();
    if (val && !sizes.includes(val)) {
      setSizes((prev) => [...prev, val]);
      setSizeStock((prev) => ({ ...prev, [val]: prev[val] ?? 0 }));
      setCustomSizeInput('');
    }
  };

  // Specifications management
  const addSpec = () => {
    setSpecifications((prev) => [...prev, { label: 'Special Detail', value: 'Custom handcrafted finish' }]);
  };

  const updateSpec = (index: number, field: 'label' | 'value', value: string) => {
    setSpecifications((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const removeSpec = (index: number) => {
    setSpecifications((prev) => prev.filter((_, i) => i !== index));
  };

  // Highlight bullets
  const addHighlight = () => {
    setHighlights((prev) => [...prev, 'New handcrafted design highlight']);
  };

  const updateHighlight = (index: number, val: string) => {
    setHighlights((prev) => {
      const copy = [...prev];
      copy[index] = val.slice(0, LIMITS.highlight);
      return copy;
    });
  };

  const removeHighlight = (index: number) => {
    setHighlights((prev) => prev.filter((_, i) => i !== index));
  };

  // Shipping policy bullets
  const addShippingPoint = () => {
    setShippingPolicy((prev) => [...prev, 'Complimentary signature gift packaging included.']);
  };

  const updateShippingPoint = (index: number, val: string) => {
    setShippingPolicy((prev) => {
      const copy = [...prev];
      copy[index] = val.slice(0, LIMITS.shippingPoint);
      return copy;
    });
  };

  const removeShippingPoint = (index: number) => {
    setShippingPolicy((prev) => prev.filter((_, i) => i !== index));
  };

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    // Validations
    if (!name.trim()) {
      setActiveTab('basic');
      setErrorMessage('Product Name is required.');
      return;
    }
    if (!category) {
      setActiveTab('basic');
      setErrorMessage('Please select a Category.');
      return;
    }
    if (sellingPrice <= 0 || originalPrice <= 0) {
      setActiveTab('pricing');
      setErrorMessage('Selling and Original Prices must be positive numbers.');
      return;
    }
    if (sellingPrice > originalPrice) {
      setActiveTab('pricing');
      setErrorMessage('Selling price cannot exceed original price.');
      return;
    }
    if (images.length === 0) {
      setActiveTab('images');
      setErrorMessage('Please add or upload at least one product image.');
      return;
    }

    setIsSubmitting(true);
    try {
      const finalSlug = (slug || slugify(name)).slice(0, LIMITS.slug);
      const catObj = categories.find((c) => c.slug === category);

      const payload: Partial<AdminProduct> = {
        name: name.trim(),
        brand: brand.trim(),
        designer: brand.trim(),
        slug: finalSlug,
        subtitle: subtitle.trim(),
        category,
        categoryId: catObj?._id || null,
        categoryTitle: catObj?.title || catObj?.name || '',
        shopByOccasions,
        description: description.trim(),
        sku: (sku.trim() || `KYRAA-${category.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-4)}`).toUpperCase(),
        availability,
        status,
        badge,
        tag: badge.toUpperCase(),

        price: Number(sellingPrice),
        originalPrice: Number(originalPrice),
        shippingAmount: Math.max(0, Number(shippingAmount) || 0),
        discount: discountPercent > 0 ? `${discountPercent}% off` : '',
        discountPercent,
        pricing: {
          sellingPrice: Number(sellingPrice),
          originalPrice: Number(originalPrice),
          discountPercentage: discountPercent
        },

        rating: Number(rating),
        reviewsCount: Number(reviewsCount),

        images,
        thumbnail: images.find((i) => i.isPrimary)?.url || images[0]?.url || '',
        clothImage: clothImage || images.find((i) => i.isClothImage)?.url || images[1]?.url || '',
        hoverImage: clothImage || images.find((i) => i.isClothImage)?.url || images[1]?.url || '',

        colours,
        sizes,
        sizeStock: sizes.map((size) => ({ size, stock: Number(sizeStock[size] || 0) })),
        stock: sizes.reduce((sum, size) => sum + Number(sizeStock[size] || 0), 0),

        specifications,
        fabric: specifications.find((s) => s.label.toLowerCase().includes('fabric'))?.value || 'Handloom Silk',

        productStory: {
          heading: storyHeading.trim() || 'Product Story & Design Inspiration',
          description: storyText.trim() || description.trim(),
          highlights: highlights.filter((h) => h.trim().length > 0)
        },
        details: highlights.filter((h) => h.trim().length > 0),

        care: {
          washCare: washCare.trim(),
          fitNote: fitNote.trim(),
          additionalCare: 'Keep away from moisture and direct sunlight.'
        },
        washCare: washCare.trim(),
        fit: fitNote.trim(),

        shippingPolicy: shippingPolicy.filter((s) => s.trim().length > 0),

        collections: {
          isBestSeller,
          isNewArrival,
          isFeatured
        }
      };

      if (isEditing && product) {
        await adminProductService.updateProduct(product._id || product.productId, payload);
      } else {
        await adminProductService.createProduct(payload);
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to save product. Please check your inputs.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const primaryImage = images.find((i) => i.isPrimary)?.url || images[0]?.url;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 lg:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in overflow-y-auto">
      <div className="bg-white sm:rounded-2xl max-w-5xl w-full h-full sm:h-auto sm:max-h-[92vh] shadow-2xl border-0 sm:border border-gray-100 flex flex-col overflow-hidden transform transition-all my-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-gray-100 bg-[#FAF8F5] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#6B1D2F] text-white flex items-center justify-center shadow-xs">
              <Sparkles className="w-5 h-5 text-[#c5a880]" />
            </div>
            <div>
              <h2 className="font-serif text-lg font-bold text-gray-950">
                {isEditing && product ? `Edit Dress: ${product.name}` : '+ Add New Dress'}
              </h2>
              <p className="text-xs text-gray-500">
                Manage luxury couture specifications, local image gallery & collection placements
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-gray-200 bg-gray-50/70 px-3 sm:px-6 gap-2 overflow-x-auto scrollbar-none text-xs font-medium">
          <button
            type="button"
            onClick={() => setActiveTab('basic')}
            className={`py-3 px-3.5 border-b-2 flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'basic'
                ? 'border-[#6B1D2F] text-[#6B1D2F] font-semibold bg-white'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            1. Basic Info & Category
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('images')}
            className={`py-3 px-3.5 border-b-2 flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'images'
                ? 'border-[#6B1D2F] text-[#6B1D2F] font-semibold bg-white'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            2. Gallery ({images.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('pricing')}
            className={`py-3 px-3.5 border-b-2 flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'pricing'
                ? 'border-[#6B1D2F] text-[#6B1D2F] font-semibold bg-white'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            3. Pricing & Colours
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('specs')}
            className={`py-3 px-3.5 border-b-2 flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'specs'
                ? 'border-[#6B1D2F] text-[#6B1D2F] font-semibold bg-white'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            4. Sizes & Specifications
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('story')}
            className={`py-3 px-3.5 border-b-2 flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'story'
                ? 'border-[#6B1D2F] text-[#6B1D2F] font-semibold bg-white'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            5. Story, Care & Policies
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('collections')}
            className={`py-3 px-3.5 border-b-2 flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'collections'
                ? 'border-[#6B1D2F] text-[#6B1D2F] font-semibold bg-white'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            6. Collections & Live Preview
          </button>
        </div>

        {/* Error banner */}
        {errorMessage && (
          <div className="mx-6 mt-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg flex items-center gap-2 animate-in fade-in">
            <Info className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* TAB 1: BASIC INFO */}
          {activeTab === 'basic' && (
            <div className="space-y-5 animate-in fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Brand Name */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-gray-800">
                      Brand Name <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-[10px] text-gray-400 font-mono">
                      {brand.length}/{LIMITS.brand}
                    </span>
                  </div>
                  <input
                    type="text"
                    required
                    maxLength={LIMITS.brand}
                    value={brand}
                    onChange={(e) => setBrand(e.target.value.slice(0, LIMITS.brand))}
                    placeholder="e.g. PAULMI & HARSH"
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-xs text-gray-900 focus:bg-white focus:outline-hidden focus:border-[#6B1D2F] transition-colors"
                  />
                </div>

                {/* Category Selection */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-gray-800">
                      Category <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-[10px] text-emerald-600 font-medium">Dynamic from MongoDB</span>
                  </div>
                  <select
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-xs text-gray-900 focus:bg-white focus:outline-hidden focus:border-[#6B1D2F] transition-colors"
                  >
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name || c.title} ({c.slug})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mt-4">
                  <label htmlFor="product-shop-occasion" className="mb-1.5 block text-xs font-semibold text-gray-800">Shop By Occasion</label>
                  <select id="product-shop-occasion" value={shopByOccasions[0] || ''} onChange={(event) => setShopByOccasions(event.target.value ? [event.target.value] : [])} className="w-full rounded-lg border border-gray-300 bg-gray-50 px-3.5 py-2.5 text-xs text-gray-900 focus:bg-white focus:outline-hidden focus:border-[#6B1D2F] transition-colors">
                    <option value="">Not assigned to an occasion</option>
                    {SHOP_OCCASIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                  <p className="mt-1 text-[10px] text-gray-500">Choose one occasion. This dress appears only on that occasion page.</p>
                </div>
              </div>

              {/* Product Name */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-gray-800">
                    Product Name <span className="text-rose-500">*</span>
                  </label>
                  <span className="text-[10px] text-gray-400 font-mono">
                    {name.length}/{LIMITS.name}
                  </span>
                </div>
                <input
                  type="text"
                  required
                  maxLength={LIMITS.name}
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g. Emerald Garden Hand-Embroidered Anarkali"
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-xs text-gray-900 focus:bg-white focus:outline-hidden focus:border-[#6B1D2F] transition-colors"
                />
              </div>

              {/* Product Slug */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-gray-800">
                    Product Slug (URL Identifier) <span className="text-rose-500">*</span>
                  </label>
                  <span className="text-[10px] text-gray-400 font-mono">
                    {slug.length}/{LIMITS.slug}
                  </span>
                </div>
                <input
                  type="text"
                  required
                  maxLength={LIMITS.slug}
                  value={slug}
                  onChange={(e) => {
                    setSlug(slugify(e.target.value).slice(0, LIMITS.slug));
                    setSlugManuallyEdited(true);
                  }}
                  placeholder="e.g. emerald-garden-hand-embroidered-anarkali"
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-xs font-mono text-gray-700 focus:bg-white focus:outline-hidden focus:border-[#6B1D2F] transition-colors"
                />
                <p className="text-[11px] text-gray-500 mt-1">
                  Customer URL: <code className="text-[#8c6b3e]">/product/{slug || '...'}</code>
                </p>
              </div>

              {/* Short Product Subtitle */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-gray-800">Short Product Subtitle</label>
                  <span className="text-[10px] text-gray-400 font-mono">
                    {subtitle.length}/{LIMITS.subtitle}
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={LIMITS.subtitle}
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value.slice(0, LIMITS.subtitle))}
                  placeholder="e.g. Full-length Pure Raw Silk Anarkali with 28 Kalis & Gold Dabka Yoke"
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-xs text-gray-900 focus:bg-white focus:outline-hidden focus:border-[#6B1D2F] transition-colors"
                />
              </div>

              {/* Product Description */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-gray-800">Product Short Description</label>
                  <span className="text-[10px] text-gray-400 font-mono">
                    {description.length}/{LIMITS.description}
                  </span>
                </div>
                {description.length >= 1800 && <p className="mb-1 text-[10px] font-medium text-amber-700">Description is near the 2,000 character limit.</p>}
                <textarea
                  rows={3}
                  maxLength={LIMITS.description}
                  value={description}
                  onChange={(e) => setDescription(e.target.value.slice(0, LIMITS.description))}
                  placeholder="Brief couture description displayed above fold on mobile & quick view..."
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-xs text-gray-900 focus:bg-white focus:outline-hidden focus:border-[#6B1D2F] transition-colors"
                />
              </div>

              {/* SKU, Availability, Status & Badge */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2">
                <div>
                  <label className="text-xs font-semibold text-gray-800 block mb-1.5">Product SKU / ID</label>
                  <input
                    type="text"
                    value={sku}
                    onChange={(e) => setSku(e.target.value.toUpperCase())}
                    placeholder="e.g. KYRAA-AN-104"
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-xs font-mono text-gray-900 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-800 block mb-1.5">Availability</label>
                  <select
                    value={availability}
                    onChange={(e) => setAvailability(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-xs text-gray-900 focus:bg-white"
                  >
                    <option value="Ready to Ship">Ready to Ship</option>
                    <option value="Made to Order">Made to Order</option>
                    <option value="Out of Stock">Out of Stock</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-800 block mb-1.5">Catalog Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as 'active' | 'inactive')}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-xs font-semibold text-gray-900 focus:bg-white"
                  >
                    <option value="active">Active (Visible)</option>
                    <option value="inactive">Inactive (Hidden)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-800 block mb-1.5">Product Badge</label>
                  <select
                    value={badge}
                    onChange={(e) => setBadge(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-xs text-gray-900 focus:bg-white"
                  >
                    <option value="">None</option>
                    {PRODUCT_BADGES.map((option) => <option key={option} value={option}>{option}</option>)}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: GALLERY */}
          {activeTab === 'images' && (
            <div className="space-y-6 animate-in fade-in">
              {/* IMAGE DIMENSION SPECIFICATIONS PANEL FOR DESKTOP & MOBILE */}
              <div className="p-4 bg-gradient-to-r from-amber-50 to-orange-50/50 rounded-2xl border border-amber-200/90 shadow-xs">
                <div className="flex items-center gap-2 mb-2">
                  <span className="p-1 rounded-md bg-[#6B1D2F] text-white">
                    <Sparkles className="w-3.5 h-3.5" />
                  </span>
                  <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                    Recommended Image Dimensions (Desktop & Mobile)
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs mt-2.5">
                  <div className="p-3 bg-white/95 rounded-xl border border-amber-200/70 shadow-xs">
                    <span className="text-[10px] font-bold text-[#8c6b3e] uppercase tracking-wider block">
                      Desktop Display (Retina)
                    </span>
                    <span className="font-mono font-bold text-gray-900 text-sm block mt-0.5">
                      1200 × 1600 px
                    </span>
                    <span className="text-[10px] text-gray-500 mt-0.5 block">
                      Portrait 3:4 Aspect Ratio (HD)
                    </span>
                  </div>

                  <div className="p-3 bg-white/95 rounded-xl border border-amber-200/70 shadow-xs">
                    <span className="text-[10px] font-bold text-[#8c6b3e] uppercase tracking-wider block">
                      Mobile Display (Phones)
                    </span>
                    <span className="font-mono font-bold text-gray-900 text-sm block mt-0.5">
                      900 × 1200 px
                    </span>
                    <span className="text-[10px] text-gray-500 mt-0.5 block">
                      Optimized for fast mobile loading
                    </span>
                  </div>

                  <div className="p-3 bg-white/95 rounded-xl border border-amber-200/70 shadow-xs">
                    <span className="text-[10px] font-bold text-[#8c6b3e] uppercase tracking-wider block">
                      Cloth / Hover Photo
                    </span>
                    <span className="font-mono font-bold text-gray-900 text-sm block mt-0.5">
                      1200 × 1600 px
                    </span>
                    <span className="text-[10px] text-gray-500 mt-0.5 block">
                      Must match 3:4 ratio for smooth swap
                    </span>
                  </div>
                </div>

                <div className="mt-2.5 pt-2 border-t border-amber-200/50 flex flex-wrap items-center justify-between text-[11px] text-gray-600 gap-2">
                  <span>
                    <strong>File Formats:</strong> JPEG, PNG, WEBP, AVIF
                  </span>
                  <span>
                    <strong>Max File Size:</strong> 10 MB per image
                  </span>
                  <span>
                    <strong>Local image storage:</strong> Enabled
                  </span>
                </div>
              </div>

              {/* Dedicated Cloth / Hover Image Section */}
              <div className="p-4 bg-amber-50/70 rounded-2xl border border-amber-200/90 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#8c6b3e]" />
                      Cloth / Fabric Detail Image (Displayed on Hover & Touch)
                    </h4>
                    <p className="text-[11px] text-gray-600 mt-0.5">
                      Whenever a customer hovers or touches this dress anywhere on the website, this cloth photo seamlessly swaps in.
                    </p>
                  </div>
                  {clothImage && (
                    <button
                      type="button"
                      onClick={() => setClothImage('')}
                      className="text-xs text-rose-600 hover:text-rose-800 font-semibold"
                    >
                      Clear Cloth Image
                    </button>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4">
                  {/* Cloth Image Preview */}
                  <div className="relative w-24 h-32 rounded-xl overflow-hidden bg-white border-2 border-dashed border-amber-300 flex items-center justify-center shrink-0 shadow-xs">
                    {clothImage ? (
                      <>
                        <img src={resolveImage(clothImage)} alt="Cloth view" className="w-full h-full object-cover object-top" />
                        <span className="absolute bottom-1 right-1 bg-amber-700 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-xs">
                          HOVER
                        </span>
                      </>
                    ) : (
                      <div className="text-center p-2">
                        <Palette className="w-5 h-5 text-amber-500 mx-auto mb-1" />
                        <span className="text-[9px] text-gray-400 block leading-tight">No Cloth Photo</span>
                      </div>
                    )}
                  </div>

                  {/* Upload or input URL */}
                  <div className="flex-1 space-y-2 w-full">
                    <div className="flex gap-2">
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        id="cloth-image-upload"
                        className="hidden"
                        onChange={handleClothFileUpload}
                        disabled={isUploadingClothImage}
                      />
                      <label
                        htmlFor="cloth-image-upload"
                        className="px-3.5 py-2 bg-white hover:bg-gray-50 border border-gray-300 text-gray-800 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors shrink-0"
                      >
                        {isUploadingClothImage ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Upload className="w-3.5 h-3.5 text-[#6B1D2F]" />
                        )}
                        <span>{isUploadingClothImage ? 'Uploading Cloth...' : 'Upload Cloth Photo'}</span>
                      </label>
                      <input
                        // Local uploads are relative paths (for example /uploads/products/...).
                        // type="url" rejects those during native form validation.
                        type="text"
                        inputMode="url"
                        placeholder="Or enter a local /uploads cloth image path..."
                        value={clothImage}
                        onChange={(e) => setClothImage(e.target.value.trim())}
                        className="flex-1 px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs"
                      />
                    </div>
                    <span className="text-[10px] text-gray-500 block">
                      Tip: You can also click <em>"Set Cloth Photo"</em> on any photo in the gallery below.
                    </span>
                  </div>
                </div>
              </div>

              {/* Upload Box */}
              <div className="p-6 border-2 border-dashed border-gray-300 rounded-2xl bg-gray-50/60 text-center hover:bg-gray-50 transition-colors">
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  id="product-images-upload"
                  className="hidden"
                  onChange={handleFileUpload}
                  disabled={isUploadingImages}
                />
                <label
                  htmlFor="product-images-upload"
                  className="cursor-pointer inline-flex flex-col items-center justify-center"
                >
                  <div className="w-12 h-12 rounded-full bg-[#6B1D2F]/10 text-[#6B1D2F] flex items-center justify-center mb-3">
                    {isUploadingImages ? (
                      <Loader2 className="w-6 h-6 animate-spin" />
                    ) : (
                      <Upload className="w-6 h-6" />
                    )}
                  </div>
                  <span className="text-sm font-semibold text-gray-900">
                    {isUploadingImages
                      ? 'Uploading images...'
                      : 'Click to upload multiple product images'}
                  </span>
                  <span className="text-xs text-gray-500 mt-1">
                    Auto-organized in: <code className="font-mono text-xs text-[#8c6b3e]">kyraastyle/products/{category}/{slug || 'product-slug'}/</code>
                  </span>
                  <span className="text-[11px] text-gray-400 mt-0.5">JPEG, PNG, WEBP, AVIF (Max 10MB each)</span>
                </label>
              </div>

              {/* Manual URL entry */}
              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="Or enter a local /uploads image path..."
                  value={manualImageUrl}
                  onChange={(e) => setManualImageUrl(e.target.value)}
                  className="flex-1 px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-lg text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddManualImage}
                  className="px-4 py-2 bg-gray-900 text-white rounded-lg text-xs font-semibold hover:bg-black transition-colors"
                >
                  Add URL
                </button>
              </div>

              {/* Gallery Image Cards */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider">
                    Gallery Images ({images.length})
                  </h4>
                  <span className="text-[11px] text-gray-500">
                    The image marked as <strong className="text-emerald-700 font-semibold">Primary</strong> is used for product cards & category listings.
                  </span>
                </div>

                {images.length === 0 ? (
                  <div className="p-8 text-center bg-gray-50 rounded-xl border border-gray-200 text-gray-400 text-xs">
                    No images added yet. Upload files or provide a local /uploads image path above.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3.5">
                    {images.map((img, idx) => (
                      <div
                        key={idx}
                        className={`group relative bg-white rounded-xl border p-2 flex flex-col shadow-xs transition-all ${
                          img.isPrimary
                            ? 'border-emerald-600 ring-2 ring-emerald-600/20'
                            : 'border-gray-200 hover:border-gray-400'
                        }`}
                      >
                        {/* Image Preview */}
                        <div className="relative aspect-[3/4] rounded-lg overflow-hidden bg-gray-100 mb-2">
                          <img
                            src={resolveImage(img.url)}
                            alt={img.alt || `View ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          {img.isPrimary && (
                            <span className="absolute top-1.5 left-1.5 bg-emerald-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-sm shadow-xs flex items-center gap-1">
                              <Check className="w-2.5 h-2.5" /> PRIMARY
                            </span>
                          )}
                          {(img.url === clothImage || img.isClothImage) && (
                            <span className="absolute top-1.5 right-1.5 bg-amber-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-sm shadow-xs">
                              CLOTH
                            </span>
                          )}
                          <span className="absolute bottom-1.5 right-1.5 bg-black/70 text-white text-[9px] font-mono px-1.5 py-0.5 rounded-sm">
                            #{idx + 1}
                          </span>
                        </div>

                        {/* Alt text input */}
                        <input
                          type="text"
                          maxLength={LIMITS.altText}
                          placeholder="Alt description..."
                          value={img.alt || ''}
                          onChange={(e) => {
                            const val = e.target.value.slice(0, LIMITS.altText);
                            setImages((prev) => {
                              const copy = [...prev];
                              copy[idx] = { ...copy[idx], alt: val };
                              return copy;
                            });
                          }}
                          className="w-full px-2 py-1 bg-gray-50 border border-gray-200 rounded text-[10px] text-gray-700 mb-2"
                        />

                        {/* Controls */}
                        <div className="flex flex-col gap-1 mt-auto pt-1 border-t border-gray-100">
                          <div className="flex items-center justify-between text-[10px]">
                            {!img.isPrimary ? (
                              <button
                                type="button"
                                onClick={() => setPrimaryImage(idx)}
                                className="font-semibold text-emerald-700 hover:underline cursor-pointer"
                              >
                                Set Model
                              </button>
                            ) : (
                              <span className="text-emerald-700 font-bold">Model Main</span>
                            )}

                            {img.url !== clothImage && !img.isClothImage ? (
                              <button
                                type="button"
                                onClick={() => setClothImageFromGallery(img.url)}
                                className="font-semibold text-amber-700 hover:underline cursor-pointer"
                              >
                                Set Cloth
                              </button>
                            ) : (
                              <span className="text-amber-700 font-bold">Cloth Hover</span>
                            )}
                          </div>

                          <div className="flex items-center justify-end gap-1 pt-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveImage(idx, 'left')}
                              className="p-1 text-gray-400 hover:text-gray-700 disabled:opacity-20 cursor-pointer"
                            >
                              <MoveLeft className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === images.length - 1}
                              onClick={() => moveImage(idx, 'right')}
                              className="p-1 text-gray-400 hover:text-gray-700 disabled:opacity-20 cursor-pointer"
                            >
                              <MoveRight className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeImage(idx)}
                              className="p-1 text-rose-500 hover:text-rose-700 ml-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: PRICING & COLOURS */}
          {activeTab === 'pricing' && (
            <div className="space-y-6 animate-in fade-in">
              {/* Pricing Grid */}
              <div className="p-5 bg-gray-50 rounded-xl border border-gray-200 space-y-4">
                <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider">
                  Pricing Information (INR)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center">
                  <div>
                    <label className="text-xs font-semibold text-gray-800 block mb-1.5">
                      Selling Price (₹) <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-xs text-gray-400 font-semibold">₹</span>
                      <input
                        type="number"
                        min={1}
                        required
                        value={sellingPrice}
                        onChange={(e) => setSellingPrice(Math.max(0, Number(e.target.value)))}
                        className="w-full pl-7 pr-3 py-2 bg-white border border-gray-300 rounded-lg text-xs font-bold text-gray-900"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-800 block mb-1.5">
                      Original Price (₹) <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-xs text-gray-400 font-semibold">₹</span>
                      <input
                        type="number"
                        min={1}
                        required
                        value={originalPrice}
                        onChange={(e) => setOriginalPrice(Math.max(0, Number(e.target.value)))}
                        className="w-full pl-7 pr-3 py-2 bg-white border border-gray-300 rounded-lg text-xs text-gray-600 line-through"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-800 block mb-1.5">
                      Shipping Amount (INR)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-xs text-gray-400 font-semibold">₹</span>
                      <input
                        type="number"
                        min={0}
                        step={1}
                        value={shippingAmount}
                        onChange={(e) => setShippingAmount(Math.max(0, Number(e.target.value) || 0))}
                        className="w-full pl-7 pr-3 py-2 bg-white border border-gray-300 rounded-lg text-xs font-bold text-gray-900"
                      />
                    </div>
                    <span className="mt-1 block text-[10px] text-gray-500">Default ₹0 per item</span>
                  </div>

                  {/* Calculated Discount Card */}
                  <div className="p-3 bg-white rounded-lg border border-gray-200 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">
                        Auto-Calculated Discount
                      </span>
                      <span className="text-sm font-bold text-emerald-700">
                        {discountPercent}% OFF
                      </span>
                    </div>
                    <span className="text-[11px] text-gray-500 font-light">
                      Saved: ₹{(originalPrice - sellingPrice).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Ratings & Reviews */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-800 block mb-1.5">
                    Average Rating (0 to 5)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="5"
                    value={rating}
                    onChange={(e) => setRating(Math.min(5, Math.max(0, Number(e.target.value))))}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-800 block mb-1.5">
                    Total Customer Reviews Count
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={reviewsCount}
                    onChange={(e) => setReviewsCount(Math.max(0, parseInt(e.target.value, 10) || 0))}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-xs"
                  />
                </div>
              </div>

              {/* Dynamic Colour Options */}
              <div className="p-5 bg-white rounded-xl border border-gray-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider">
                      Colour Options ({colours.length})
                    </h4>
                    <p className="text-[11px] text-gray-500">Add luxury shades with interactive hex codes.</p>
                  </div>
                  <button
                    type="button"
                    onClick={addColor}
                    className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-md text-xs font-medium flex items-center gap-1 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Colour
                  </button>
                </div>

                <div className="space-y-2.5">
                  {colours.map((col, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-2.5 bg-gray-50 rounded-lg border border-gray-200">
                      <input
                        type="color"
                        value={col.hex}
                        onChange={(e) => updateColor(idx, 'hex', e.target.value)}
                        className="w-8 h-8 rounded-full border border-gray-300 cursor-pointer p-0 shrink-0"
                      />
                      <input
                        type="text"
                        maxLength={LIMITS.colorName}
                        placeholder="Colour Name (e.g. Emerald Green)"
                        value={col.name}
                        onChange={(e) => updateColor(idx, 'name', e.target.value.slice(0, LIMITS.colorName))}
                        className="flex-1 px-3 py-1.5 bg-white border border-gray-300 rounded text-xs"
                      />
                      <input
                        type="text"
                        value={col.hex}
                        onChange={(e) => updateColor(idx, 'hex', e.target.value)}
                        placeholder="#075A3D"
                        className="w-24 px-2 py-1.5 bg-white border border-gray-300 rounded text-xs font-mono"
                      />
                      <button
                        type="button"
                        disabled={colours.length <= 1}
                        onClick={() => removeColor(idx)}
                        className="p-1.5 text-rose-500 hover:text-rose-700 disabled:opacity-20"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SIZES & SPECIFICATIONS */}
          {activeTab === 'specs' && (
            <div className="space-y-6 animate-in fade-in">
              {/* Size Selector */}
              <div className="p-5 bg-gray-50 rounded-xl border border-gray-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider">
                    Available Size Options
                  </h4>
                  <span className="text-[11px] text-gray-500">Only enabled sizes appear in the customer selector.</span>
                </div>

                <div className="flex items-center gap-2.5 flex-wrap">
                  {DEFAULT_SIZES.map((sz) => {
                    const isSelected = sizes.includes(sz);
                    return (
                      <button
                        type="button"
                        key={sz}
                        onClick={() => toggleSize(sz)}
                        className={`w-11 h-11 rounded-full text-xs font-semibold transition-all border flex items-center justify-center cursor-pointer ${
                          isSelected
                            ? 'bg-[#1a1a1a] text-white border-[#1a1a1a] shadow-xs scale-105'
                            : 'bg-white text-gray-600 border-gray-300 hover:border-gray-500'
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                  {/* Any custom non-default sizes */}
                  {sizes.filter((s) => !DEFAULT_SIZES.includes(s)).map((sz) => (
                    <button
                      type="button"
                      key={sz}
                      onClick={() => toggleSize(sz)}
                      className="px-3 h-11 rounded-full text-xs font-semibold bg-[#6B1D2F] text-white border border-[#6B1D2F] flex items-center gap-1 shadow-xs cursor-pointer"
                    >
                      {sz} <X className="w-3 h-3 ml-0.5" />
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2">
                  {sizes.map((size) => (
                    <label key={size} className="flex items-center justify-between gap-2 rounded-lg border border-gray-200 bg-white px-2.5 py-2 text-xs">
                      <span className="font-medium text-gray-700">{size} stock</span>
                      <input type="number" min="0" step="1" required value={sizeStock[size] ?? 0} onChange={(event) => setSizeStock((current) => ({ ...current, [size]: Math.max(0, Number.parseInt(event.target.value, 10) || 0) }))} className="w-16 rounded border border-gray-300 px-2 py-1 text-right" />
                    </label>
                  ))}
                </div>
                <p className="text-xs text-gray-600">Total stock: {sizes.reduce((sum, size) => sum + Number(sizeStock[size] || 0), 0)}</p>
                {product && product.sizeStock?.some((entry) => entry.defaultStock) && <p className="text-[11px] text-amber-700">Legacy total stock is displayed for each size. Enter the real per-size amounts before saving.</p>}

                {/* Add Custom Size */}
                <div className="flex gap-2 max-w-xs pt-2">
                  <input
                    type="text"
                    placeholder="Add custom size (e.g. Free Size, 3XL)"
                    value={customSizeInput}
                    onChange={(e) => setCustomSizeInput(e.target.value)}
                    className="flex-1 px-3 py-1.5 bg-white border border-gray-300 rounded text-xs"
                  />
                  <button
                    type="button"
                    onClick={addCustomSize}
                    className="px-3 py-1.5 bg-gray-800 text-white rounded text-xs font-medium hover:bg-black"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Dynamic Specifications Key-Value Table */}
              <div className="p-5 bg-white rounded-xl border border-gray-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider">
                      Fabric, Weave & Specifications Table ({specifications.length} Rows)
                    </h4>
                    <p className="text-[11px] text-gray-500">
                      Renders directly in the customer website Fabric & Specifications table.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addSpec}
                    className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-md text-xs font-medium flex items-center gap-1 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Specification
                  </button>
                </div>

                <div className="border border-gray-200 rounded-lg overflow-hidden divide-y divide-gray-100">
                  {specifications.map((spec, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-2.5 bg-gray-50/50 hover:bg-gray-50">
                      <input
                        type="text"
                        maxLength={LIMITS.specLabel}
                        placeholder="Label (e.g. Primary Fabric)"
                        value={spec.label}
                        onChange={(e) => updateSpec(idx, 'label', e.target.value.slice(0, LIMITS.specLabel))}
                        className="w-1/3 px-3 py-1.5 bg-white border border-gray-300 rounded text-xs font-semibold text-gray-800"
                      />
                      <input
                        type="text"
                        maxLength={LIMITS.specValue}
                        placeholder="Specification Value..."
                        value={spec.value}
                        onChange={(e) => updateSpec(idx, 'value', e.target.value.slice(0, LIMITS.specValue))}
                        className="flex-1 px-3 py-1.5 bg-white border border-gray-300 rounded text-xs text-gray-700"
                      />
                      <button
                        type="button"
                        onClick={() => removeSpec(idx)}
                        className="p-1.5 text-rose-500 hover:text-rose-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: STORY, CARE & POLICIES */}
          {activeTab === 'story' && (
            <div className="space-y-6 animate-in fade-in">
              {/* Product Story */}
              <div className="p-5 bg-white rounded-xl border border-gray-200 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-gray-800 uppercase tracking-wider">
                    Product Story & Design Inspiration
                  </label>
                  <span className="text-[10px] text-gray-400 font-mono">
                    {storyText.length}/{LIMITS.story}
                  </span>
                </div>
                <input
                  type="text"
                  value={storyHeading}
                  onChange={(e) => setStoryHeading(e.target.value)}
                  placeholder="Section Heading"
                  className="w-full px-3 py-1.5 bg-gray-50 border border-gray-300 rounded text-xs font-semibold"
                />
                {storyText.length >= 1800 && <p className="text-[10px] font-medium text-amber-700">Product story is near the 2,000 character limit.</p>}
                <textarea
                  rows={4}
                  aria-label="Product story description"
                  maxLength={LIMITS.story}
                  value={storyText}
                  onChange={(e) => setStoryText(e.target.value.slice(0, LIMITS.story))}
                  placeholder="An exquisite couture creation by PAULMI & HARSH, this emerald garden hand-embroidered anarkali exemplifies the golden era of Indian artisanal tailoring..."
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-xs leading-relaxed"
                />

                {/* Design Highlights Bullets */}
                <div className="pt-2 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-700">Design Highlights Bullet Points</span>
                    <button
                      type="button"
                      onClick={addHighlight}
                      className="text-xs text-[#8c6b3e] hover:underline font-medium flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" /> Add Highlight
                    </button>
                  </div>
                  {highlights.map((bullet, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="text-gray-400 font-bold">•</span>
                      <input
                        type="text"
                        maxLength={LIMITS.highlight}
                        value={bullet}
                        onChange={(e) => updateHighlight(idx, e.target.value)}
                        placeholder="e.g. Signature artisanal couture design by master ateliers."
                        className="flex-1 px-3 py-1.5 bg-gray-50 border border-gray-300 rounded text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => removeHighlight(idx)}
                        className="text-rose-500 hover:text-rose-700 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Wash Care & Fit Note */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-gray-800 uppercase tracking-wider">
                      Wash Care
                    </label>
                    <span className="text-[10px] text-gray-400 font-mono">
                      {washCare.length}/{LIMITS.washCare}
                    </span>
                  </div>
                {storyText.length >= 1800 && <p className="mb-1 text-[10px] font-medium text-amber-700">Product story is near the 2,000 character limit.</p>}
                  <textarea
                    rows={3}
                    maxLength={LIMITS.washCare}
                    value={washCare}
                    onChange={(e) => setWashCare(e.target.value.slice(0, LIMITS.washCare))}
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-xs"
                  />
                </div>

                <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-gray-800 uppercase tracking-wider">
                      Fit Note
                    </label>
                    <span className="text-[10px] text-gray-400 font-mono">
                      {fitNote.length}/{LIMITS.fitNote}
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    maxLength={LIMITS.fitNote}
                    value={fitNote}
                    onChange={(e) => setFitNote(e.target.value.slice(0, LIMITS.fitNote))}
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-xs"
                  />
                </div>
              </div>

              {/* Shipping, Delivery & Returns Policy Points */}
              <div className="p-5 bg-white rounded-xl border border-gray-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider">
                      Shipping, Delivery & Returns Policy Points
                    </h4>
                    <p className="text-[11px] text-gray-500">
                      Displayed inside the customer Shipping & Returns accordion.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addShippingPoint}
                    className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-md text-xs font-medium flex items-center gap-1 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Policy Point
                  </button>
                </div>

                <div className="space-y-2">
                  {shippingPolicy.map((point, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <Truck className="w-3.5 h-3.5 text-[#8c6b3e] shrink-0" />
                      <input
                        type="text"
                        maxLength={LIMITS.shippingPoint}
                        value={point}
                        onChange={(e) => updateShippingPoint(idx, e.target.value)}
                        className="flex-1 px-3 py-1.5 bg-gray-50 border border-gray-300 rounded text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => removeShippingPoint(idx)}
                        className="text-rose-500 hover:text-rose-700 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: HOMEPAGE COLLECTIONS & PREVIEW */}
          {activeTab === 'collections' && (
            <div className="space-y-6 animate-in fade-in">
              {/* SECTION K: THREE INDEPENDENT CHECKBOXES */}
              <div className="p-5 bg-[#FAF8F5] rounded-xl border border-amber-200/80 space-y-4">
                <div>
                  <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#8c6b3e]" />
                    Homepage Collection Assignment (Independent Flags)
                  </h4>
                  <p className="text-xs text-gray-600 mt-1">
                    Select any combination of homepage sections. These are independent multi-select options.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  {/* Option 1: Best Sellers */}
                  <label
                    className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                      isBestSeller
                        ? 'bg-white border-[#6B1D2F] shadow-sm ring-2 ring-[#6B1D2F]/10'
                        : 'bg-white/70 border-gray-200 hover:bg-white'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isBestSeller}
                      onChange={(e) => setIsBestSeller(e.target.checked)}
                      className="w-4 h-4 mt-0.5 rounded text-[#6B1D2F] focus:ring-[#6B1D2F]"
                    />
                    <div>
                      <span className="text-xs font-bold text-gray-900 block">Best Sellers</span>
                      <span className="text-[11px] text-gray-500 block mt-0.5 leading-snug">
                        Featured in Best Sellers carousel + filtered under its category tab ({category}).
                      </span>
                    </div>
                  </label>

                  {/* Option 2: New Arrivals */}
                  <label
                    className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                      isNewArrival
                        ? 'bg-white border-[#6B1D2F] shadow-sm ring-2 ring-[#6B1D2F]/10'
                        : 'bg-white/70 border-gray-200 hover:bg-white'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isNewArrival}
                      onChange={(e) => setIsNewArrival(e.target.checked)}
                      className="w-4 h-4 mt-0.5 rounded text-[#6B1D2F] focus:ring-[#6B1D2F]"
                    />
                    <div>
                      <span className="text-xs font-bold text-gray-900 block">New Arrivals</span>
                      <span className="text-[11px] text-gray-500 block mt-0.5 leading-snug">
                        Featured in the New Arrivals carousel and latest collections view.
                      </span>
                    </div>
                  </label>

                  {/* Option 3: Featured Designs */}
                  <label
                    className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                      isFeatured
                        ? 'bg-white border-[#6B1D2F] shadow-sm ring-2 ring-[#6B1D2F]/10'
                        : 'bg-white/70 border-gray-200 hover:bg-white'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isFeatured}
                      onChange={(e) => setIsFeatured(e.target.checked)}
                      className="w-4 h-4 mt-0.5 rounded text-[#6B1D2F] focus:ring-[#6B1D2F]"
                    />
                    <div>
                      <span className="text-xs font-bold text-gray-900 block">Featured Designs</span>
                      <span className="text-[11px] text-gray-500 block mt-0.5 leading-snug">
                        Prominently highlighted in the curated 4-column luxury grid on homepage.
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              {/* SECTION 16: ADMIN LIVE PREVIEW */}
              <div>
                <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider mb-3">
                  Live Customer Storefront Card Preview
                </h4>

                <div className="flex flex-col sm:flex-row gap-6 p-6 bg-gray-50 rounded-2xl border border-gray-200">
                  {/* Mimic Customer Product Card with Live Hover Swap */}
                  <div
                    onMouseEnter={() => setPreviewHovered(true)}
                    onMouseLeave={() => setPreviewHovered(false)}
                    className="w-[220px] bg-white rounded-xl border border-gray-200/80 p-2 shadow-xs shrink-0 select-none group cursor-pointer transition-transform hover:-translate-y-1"
                  >
                    <div className="relative aspect-[3/4] rounded-lg overflow-hidden bg-neutral-100 mb-2.5">
                      {primaryImage ? (
                        <>
                          <img
                            src={resolveImage(previewHovered && (clothImage || images[1]?.url) ? (clothImage || images[1]?.url) : primaryImage)}
                            alt={name}
                            className="w-full h-full object-cover object-top transition-all duration-500"
                          />
                          {(clothImage || images[1]?.url) && (
                            <span className="absolute bottom-2 inset-x-2 bg-black/75 text-white text-[9px] py-1 text-center rounded-xs backdrop-blur-xs font-semibold">
                              {previewHovered ? '✨ Cloth Photo Swapped!' : 'Touch / Hover to see Cloth Photo'}
                            </span>
                          )}
                        </>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">
                          Upload image
                        </div>
                      )}
                      {badge && (
                        <span className="absolute top-2 left-2 bg-black/80 text-white text-[9px] font-semibold px-2 py-0.5 rounded-xs tracking-wider uppercase">
                          {badge}
                        </span>
                      )}
                      <div className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/80 flex items-center justify-center text-gray-700">
                        <Heart className="w-3.5 h-3.5" />
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold tracking-wider uppercase text-gray-500 block">
                      {brand}
                    </span>
                    <h5 className="text-xs font-medium text-gray-900 truncate mt-0.5">{name || 'Dress Title'}</h5>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="text-xs font-bold text-gray-950 font-sans">
                        ₹{sellingPrice.toLocaleString('en-IN')}
                      </span>
                      <span className="text-[11px] text-gray-400 line-through">
                        ₹{originalPrice.toLocaleString('en-IN')}
                      </span>
                      {discountPercent > 0 && (
                        <span className="text-[10px] font-semibold text-emerald-700">
                          ({discountPercent}% off)
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Information Summary */}
                  <div className="flex-1 space-y-3 text-xs text-gray-600">
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="font-semibold text-gray-800">Category:</span> {category}
                      </div>
                      <div>
                        <span className="font-semibold text-gray-800">Slug:</span> {slug || slugify(name)}
                      </div>
                      <div>
                        <span className="font-semibold text-gray-800">Images Uploaded:</span> {images.length}
                      </div>
                      <div>
                        <span className="font-semibold text-gray-800">Cloth Photo:</span>{' '}
                        {clothImage ? (
                          <span className="text-amber-700 font-bold">✓ Configured</span>
                        ) : images.length > 1 ? (
                          <span className="text-gray-500">Auto (Image #2)</span>
                        ) : (
                          <span className="text-rose-500">Not set</span>
                        )}
                      </div>
                      <div>
                        <span className="font-semibold text-gray-800">Enabled Sizes:</span> {sizes.join(', ')}
                      </div>
                      <div>
                        <span className="font-semibold text-gray-800">Colours Configured:</span> {colours.map(c => c.name).join(', ')}
                      </div>
                      <div>
                        <span className="font-semibold text-gray-800">Status:</span>{' '}
                        <span className={status === 'active' ? 'text-emerald-700 font-bold' : 'text-rose-600 font-bold'}>
                          {status.toUpperCase()}
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-gray-200">
                      <span className="font-semibold text-gray-800 block mb-1">Assigned Homepage Sections:</span>
                      <div className="flex gap-2 flex-wrap">
                        {isBestSeller && (
                          <span className="px-2 py-0.5 bg-amber-100 text-amber-800 font-semibold rounded text-[10px]">
                            ✓ Best Sellers
                          </span>
                        )}
                        {isNewArrival && (
                          <span className="px-2 py-0.5 bg-sky-100 text-sky-800 font-semibold rounded text-[10px]">
                            ✓ New Arrivals
                          </span>
                        )}
                        {isFeatured && (
                          <span className="px-2 py-0.5 bg-purple-100 text-purple-800 font-semibold rounded text-[10px]">
                            ✓ Featured Designs
                          </span>
                        )}
                        {!isBestSeller && !isNewArrival && !isFeatured && (
                          <span className="text-gray-400 italic text-[11px]">None (Category listing only)</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Footer Controls (Sticky at bottom for mobile & desktop) */}
          <div className="flex items-center justify-between p-4 sm:p-5 bg-[#FAF8F5] border-t border-gray-100 shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2.5 rounded-lg border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={isSubmitting || isUploadingImages}
                className="px-6 py-2.5 rounded-lg bg-[#6B1D2F] hover:bg-[#521422] text-white text-xs font-semibold flex items-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving to MongoDB...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>{isEditing ? 'Save Changes' : 'Create Dress'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
