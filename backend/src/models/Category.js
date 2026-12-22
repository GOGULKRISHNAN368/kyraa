const mongoose = require('mongoose');

const CategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true
    },
    title: {
      type: String,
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
    description: {
      type: String,
      default: ''
    },
    image: {
      url: {
        type: String,
        default: ''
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
    // Backwards compatibility with previous heroImage field
    heroImage: {
      type: String,
      default: ''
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
    itemCount: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Pre-save middleware to keep name/title and image.url/heroImage aligned
CategorySchema.pre('save', function () {
  if (this.name && !this.title) {
    this.title = this.name;
  } else if (this.title && !this.name) {
    this.name = this.title;
  }

  if (this.image && this.image.url && !this.heroImage) {
    this.heroImage = this.image.url;
  } else if (this.heroImage && (!this.image || !this.image.url)) {
    if (!this.image) this.image = {};
    this.image.url = this.heroImage;
  }

  if (this.name && !this.image?.alt) {
    if (!this.image) this.image = {};
    this.image.alt = `${this.name} category image`;
  }
});

module.exports = mongoose.model('Category', CategorySchema);
