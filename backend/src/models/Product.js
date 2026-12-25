const mongoose = require('mongoose');
const { PRODUCT_BADGES } = require('../utils/productBadge');

const ProductImageSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true
    },
    legacyImageUrl: { type: String, default: '' },
    publicId: {
      type: String,
      default: ''
    },
    alt: {
      type: String,
      default: ''
    },
    position: {
      type: Number,
      default: 1
    },
    isPrimary: {
      type: Boolean,
      default: false
    },
    isClothImage: {
      type: Boolean,
      default: false
    }
  },
  { _id: false }
);

const ProductColorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    hex: { type: String, default: '#000000', trim: true },
    hexCode: { type: String, default: '#000000', trim: true },
    image: { type: String, default: '' }
  },
  { _id: false }
);
const ProductSizeStockSchema = new mongoose.Schema({
  size: { type: String, required: true, trim: true },
  stock: { type: Number, required: true, min: 0, validate: Number.isInteger }
}, { _id: false });

const ProductSpecificationSchema = new mongoose.Schema(
  {
    key: { type: String, default: '', trim: true },
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true }
  },
  { _id: false }
);

const ProductSchema = new mongoose.Schema(
  {
    productId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true
    },
    sku: {
      type: String,
      trim: true,
      default: ''
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
      maxlength: 140
    },
    brand: {
      type: String,
      default: 'KYRAA ATELIER',
      trim: true,
      maxlength: 60
    },
    designer: {
      type: String,
      default: 'KYRAA ATELIER',
      trim: true,
      maxlength: 60
    },
    // Category slug (e.g., 'anarkalis')
    category: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null
    },
    categoryTitle: {
      type: String,
      default: ''
    },
    subtitle: {
      type: String,
      default: '',
      trim: true,
      maxlength: 180
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: 2000
    },
    // Pricing
    price: {
      type: Number,
      required: true,
      min: 0,
      index: true
    },
    originalPrice: {
      type: Number,
      required: true,
      min: 0
    },
    shippingAmount: {
      type: Number,
      default: 0,
      min: 0
    },
    discount: {
      type: String,
      default: ''
    },
    discountPercent: {
      type: Number,
      default: 0,
      index: true
    },
    pricing: {
      sellingPrice: { type: Number, default: 0 },
      originalPrice: { type: Number, default: 0 },
      discountPercentage: { type: Number, default: 0 }
    },
    // Ratings & Reviews
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    reviewsCount: {
      type: Number,
      default: 0,
      min: 0
    },
    // Images Gallery
    images: [ProductImageSchema],
    thumbnail: {
      type: String,
      default: ''
    },
    clothImage: {
      type: String,
      default: ''
    },
    hoverImage: {
      type: String,
      default: ''
    },
    legacyImageUrls: { type: mongoose.Schema.Types.Mixed, default: {} },
    // Sizes & Colours
    sizes: {
      type: [String],
      default: ['XS', 'S', 'M', 'L', 'XL', 'XXL']
    },
    sizeStock: { type: [ProductSizeStockSchema], default: undefined },
    colours: [ProductColorSchema],
    // Specifications
    fabric: {
      type: String,
      default: '',
      index: true
    },
    specifications: [ProductSpecificationSchema],
    // Story & Design Highlights
    productStory: {
      heading: {
        type: String,
        default: 'Product Story & Design Inspiration'
      },
      description: {
        type: String,
        default: '',
        maxlength: 2000
      },
      highlights: {
        type: [String],
        default: []
      }
    },
    details: {
      type: [String],
      default: []
    },
    // Wash Care, Fit & Longevity
    care: {
      washCare: {
        type: String,
        default: 'Strictly Dry Clean Only.'
      },
      fitNote: {
        type: String,
        default: 'Tailored couture fit. True to luxury size standards.'
      },
      additionalCare: {
        type: String,
        default: ''
      }
    },
    washCare: {
      type: String,
      default: 'Strictly Dry Clean Only.'
    },
    fit: {
      type: String,
      default: 'Tailored couture fit. True to luxury size standards.'
    },
    // Shipping Policy points
    shippingPolicy: {
      type: [String],
      default: [
        'Complimentary air express shipping on all domestic orders across India.',
        'Ready-to-ship garments dispatch within 24 to 48 business hours.',
        'Made-to-order couture takes 10 to 14 days for hand-embroidery and tailoring.',
        'Return or exchange within 7 days of delivery with original tags intact.'
      ]
    },
    // Availability & Occasion
    availability: {
      type: String,
      default: 'Ready to Ship',
      index: true
    },
    occasion: {
      type: String,
      default: 'Festive',
      index: true
    },
    shopByOccasions: { type: [{ type: String, trim: true, maxlength: 80 }], default: [], index: true },
    stock: {
      type: Number,
      default: 20,
      min: 0
    },
    badge: {
      type: String,
      enum: ['', ...PRODUCT_BADGES],
      default: ''
    },
    tag: {
      type: String,
      enum: ['', ...PRODUCT_BADGES.map((badge) => badge.toUpperCase())],
      default: ''
    },
    // Homepage Collections Flags (Independent)
    collections: {
      isBestSeller: {
        type: Boolean,
        default: false,
        index: true
      },
      isNewArrival: {
        type: Boolean,
        default: false,
        index: true
      },
      isFeatured: {
        type: Boolean,
        default: false,
        index: true
      }
    },
    // Status
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
      index: true
    }
  },
  {
    timestamps: true
  }
);

// Pre-save hook to synchronize matching fields, discount, and thumbnail
ProductSchema.pre('save', function () {
  if (Array.isArray(this.sizeStock) && this.sizeStock.length) this.stock = this.sizeStock.reduce((sum, entry) => sum + Number(entry.stock || 0), 0);
  // Sync brand and designer
  if (this.brand && !this.designer) {
    this.designer = this.brand;
  } else if (this.designer && !this.brand) {
    this.brand = this.designer;
  }

  // Calculate discount percentage
  const selling = Number(this.price) || Number(this.pricing?.sellingPrice) || 0;
  const orig = Number(this.originalPrice) || Number(this.pricing?.originalPrice) || selling;
  this.price = selling;
  this.originalPrice = orig;

  if (orig > 0 && orig > selling) {
    const pct = Math.round(((orig - selling) / orig) * 100);
    this.discountPercent = pct;
    this.discount = `${pct}% off`;
    this.pricing = {
      sellingPrice: selling,
      originalPrice: orig,
      discountPercentage: pct
    };
  } else {
    this.discountPercent = 0;
    this.discount = '';
    this.pricing = {
      sellingPrice: selling,
      originalPrice: orig,
      discountPercentage: 0
    };
  }

  // Sync thumbnail from primary image or first image
  if (Array.isArray(this.images) && this.images.length > 0) {
    const primaryImg = this.images.find((img) => img.isPrimary) || this.images[0];
    if (primaryImg && primaryImg.url) {
      this.thumbnail = primaryImg.url;
    }

    // Sync clothImage from designated cloth image or explicit field
    const clothImg = this.images.find((img) => img.isClothImage);
    if (clothImg && clothImg.url) {
      this.clothImage = clothImg.url;
      this.hoverImage = clothImg.url;
    } else if (this.clothImage) {
      this.hoverImage = this.clothImage;
    } else if (this.images.length > 1 && this.images[1].url) {
      this.clothImage = this.images[1].url;
      this.hoverImage = this.images[1].url;
    }
  } else if (this.clothImage) {
    this.hoverImage = this.clothImage;
  }

  // Sync details with productStory.highlights
  if (this.productStory && Array.isArray(this.productStory.highlights) && this.productStory.highlights.length > 0) {
    this.details = this.productStory.highlights;
  } else if (Array.isArray(this.details) && this.details.length > 0) {
    if (!this.productStory) this.productStory = {};
    this.productStory.highlights = this.details;
  }

  // Sync washCare and fit with care
  if (this.care) {
    if (this.care.washCare) this.washCare = this.care.washCare;
    if (this.care.fitNote) this.fit = this.care.fitNote;
  }

  // Sync badge and tag
  if (this.badge && !this.tag) {
    this.tag = this.badge.toUpperCase();
  } else if (this.tag && !this.badge) {
    this.badge = this.tag;
  }

  // Ensure SKU exists
  if (!this.sku && this.productId) {
    this.sku = this.productId.toUpperCase();
  }
});

// Compound and text indexes for rapid search and querying
ProductSchema.index({ category: 1, status: 1 });
ProductSchema.index({ 'collections.isBestSeller': 1, status: 1 });
ProductSchema.index({ 'collections.isNewArrival': 1, status: 1 });
ProductSchema.index({ 'collections.isFeatured': 1, status: 1 });
ProductSchema.index({
  name: 'text',
  brand: 'text',
  designer: 'text',
  description: 'text',
  fabric: 'text'
});

module.exports = mongoose.model('Product', ProductSchema);
