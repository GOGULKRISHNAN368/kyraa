const mongoose = require('mongoose');

const BannerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Banner name is required'],
      trim: true
    },
    title: {
      type: String,
      trim: true,
      default: ''
    },
    subtitle: {
      type: String,
      trim: true,
      default: ''
    },
    buttonText: {
      type: String,
      trim: true,
      default: 'SHOP NOW >'
    },
    link: {
      type: String,
      trim: true,
      default: '/collection/women/kurtas-sets'
    },
    designersList: {
      type: String,
      trim: true,
      default: ''
    },
    desktopImage: {
      url: {
        type: String,
        required: [true, 'Desktop banner image URL is required']
      },
      legacyImageUrl: { type: String, default: '' },
      publicId: {
        type: String,
        default: ''
      },
      alt: {
        type: String,
        default: ''
      }
    },
    mobileImage: {
      url: {
        type: String,
        required: [true, 'Mobile banner image URL is required']
      },
      legacyImageUrl: { type: String, default: '' },
      publicId: {
        type: String,
        default: ''
      },
      alt: {
        type: String,
        default: ''
      }
    },
    displayOrder: {
      type: Number,
      default: 0,
      index: true
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true
    },
    startDate: {
      type: Date,
      default: null
    },
    endDate: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtuals for easy compatibility with existing customer HeroBanner component
BannerSchema.virtual('image').get(function () {
  return this.desktopImage?.url || '';
});

BannerSchema.virtual('mobileImg').get(function () {
  return this.mobileImage?.url || this.desktopImage?.url || '';
});

module.exports = mongoose.model('Banner', BannerSchema);

