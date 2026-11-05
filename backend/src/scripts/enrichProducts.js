const mongoose = require('mongoose');
require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const Product = require('../models/Product');
const Category = require('../models/Category');

const FEATURED_SLUGS = [
  'crimson-heritage-zardozi-lehenga',
  'champagne-gold-tissue-bridal-gown',
  'forest-emerald-hand-embroidered-anarkali',
  'lilac-whisper-cascading-organza-gown',
  'midnight-sapphire-velvet-couture-lehenga',
  'sunset-marigold-handloom-benarasi-saree',
  'blush-rose-chanderi-sharara-ensemble',
  'regal-ivory-chikankari-indo-western-set'
];

const BEST_SELLER_SLUGS = [
  'midnight-garden-suit',
  'ruby-heirloom-gown',
  'emerald-garden-anarkali',
  'sapphire-embroidered-gown',
  'golden-hour-suit',
  'teal-blossom-anarkali',
  'lavender-dream-gown',
  'coral-garden-look',
  'ivory-lumiere-set',
  'plum-royale-anarkali',
  'emerald-zari-velvet-kurta-set',
  'royal-crimson-bridal-lehenga',
  'golden-zari-heritage-banarasi-saree'
];

async function enrich() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB Atlas');

    const categories = await Category.find().lean();
    const catMap = {};
    categories.forEach((c) => {
      catMap[c.slug] = c;
    });

    const products = await Product.find();
    console.log(`Found ${products.length} products to check/enrich...`);

    let updatedCount = 0;
    for (const prod of products) {
      let changed = false;

      // Status
      if (!prod.status) {
        prod.status = 'active';
        changed = true;
      }

      // Brand
      if (!prod.brand && prod.designer) {
        prod.brand = prod.designer;
        changed = true;
      }

      // Category references
      const cat = catMap[prod.category];
      if (cat) {
        if (!prod.categoryId) {
          prod.categoryId = cat._id;
          changed = true;
        }
        if (!prod.categoryTitle) {
          prod.categoryTitle = cat.title || cat.name;
          changed = true;
        }
      }

      // Collections
      if (!prod.collections) {
        prod.collections = {
          isBestSeller: false,
          isNewArrival: false,
          isFeatured: false
        };
        changed = true;
      }

      const slug = prod.slug.toLowerCase();
      if (FEATURED_SLUGS.includes(slug) || prod.tag === 'FEATURED') {
        prod.collections.isFeatured = true;
        changed = true;
      }
      if (BEST_SELLER_SLUGS.includes(slug) || prod.tag === 'BESTSELLER' || slug.includes('anarkali') && prod.rating >= 4.9) {
        prod.collections.isBestSeller = true;
        changed = true;
      }
      if (prod.tag === 'NEW ARRIVAL' || prod.tag === 'TRENDING' || slug.includes('gown') && prod.rating >= 4.9) {
        prod.collections.isNewArrival = true;
        changed = true;
      }

      // Product Story
      if (!prod.productStory || !prod.productStory.description) {
        prod.productStory = {
          heading: 'Product Story & Design Inspiration',
          description: prod.description || `An exquisite couture creation by ${prod.brand || prod.designer}, this ensemble exemplifies the golden era of Indian artisanal tailoring.`,
          highlights: Array.isArray(prod.details) && prod.details.length > 0 ? prod.details : [
            `Signature artisanal couture design by ${prod.brand || prod.designer}.`,
            'Hand-embroidered across 48+ karigar hours using heirloom antique gold wire.',
            'Includes tailored ensemble with luxury lining and dedicated stitch margins (+2 inches).',
            'Certified authentic pure handloom weave with silk authenticity hallmark.'
          ]
        };
        changed = true;
      }

      // Care
      if (!prod.care || !prod.care.washCare) {
        prod.care = {
          washCare: prod.washCare || 'Strictly Dry Clean Only. Store wrapped in complimentary muslin garment bag.',
          fitNote: prod.fit || 'Tailored couture fit. Designed to gently sculpt while allowing effortless regal movement.',
          additionalCare: 'Keep away from direct perfumes, moisture, and intense sunlight.'
        };
        changed = true;
      }

      // Shipping policy
      if (!prod.shippingPolicy || prod.shippingPolicy.length === 0) {
        prod.shippingPolicy = [
          'Complimentary air express shipping on all domestic orders across India.',
          'Ready-to-ship garments dispatch within 24 to 48 business hours.',
          'Made-to-order couture takes 10 to 14 days for hand-embroidery and tailoring.',
          'Return or exchange within 7 days of delivery with original tags intact.'
        ];
        changed = true;
      }

      // Images isPrimary check
      if (Array.isArray(prod.images) && prod.images.length > 0) {
        const hasPrimary = prod.images.some(img => img.isPrimary);
        if (!hasPrimary) {
          prod.images[0].isPrimary = true;
          changed = true;
        }
      }

      if (changed) {
        await prod.save();
        updatedCount++;
      }
    }

    console.log(`Enrichment complete! Updated ${updatedCount} products.`);
    process.exit(0);
  } catch (err) {
    console.error('Enrichment failed:', err);
    process.exit(1);
  }
}

enrich();

