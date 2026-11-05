const mongoose = require('mongoose');

const ProductImageSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true
    },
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
    }
  },
  { _id: false }
);

const ProductColorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    hex: { type: String, required: true }
  },
  { _id: false }
);

const ProductSpecificationSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    value: { type: String, required: true }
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
    name: {
      type: String,
      required: true,
      trim: true
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true
    },
    category: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    categoryTitle: {
      type: String,
      default: ''
    },
    designer: {
      type: String,
      default: 'KYRAA ATELIER',
      trim: true
    },
    subtitle: {
      type: String,
      default: ''
    },
    description: {
      type: String,
      default: ''
    },
    price: {
      type: Number,
      required: true,
      index: true
    },
    originalPrice: {
      type: Number,
      required: true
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
    rating: {
      type: Number,
      default: 5.0
    },
    reviewsCount: {
      type: Number,
      default: 0
    },
    images: [ProductImageSchema],
    thumbnail: {
      type: String,
      default: ''
    },
    sizes: {
      type: [String],
      default: ['XS', 'S', 'M', 'L', 'XL', 'XXL']
    },
    colours: [ProductColorSchema],
    fabric: {
      type: String,
      default: '',
      index: true
    },
    occasion: {
      type: String,
      default: '',
      index: true
    },
    stock: {
      type: Number,
      default: 20
    },
    availability: {
      type: String,
      default: 'Ready to Ship',
      index: true
    },
    tag: {
      type: String,
      default: ''
    },
    details: {
      type: [String],
      default: []
    },
    specifications: [ProductSpecificationSchema],
    washCare: {
      type: String,
      default: 'Strictly Dry Clean Only.'
    },
    fit: {
      type: String,
      default: 'Tailored couture fit. True to luxury size standards.'
    }
  },
  {
    timestamps: true
  }
);

// Text search index on name, designer, description, fabric
ProductSchema.index({
  name: 'text',
  designer: 'text',
  description: 'text',
  fabric: 'text'
});

module.exports = mongoose.model('Product', ProductSchema);

