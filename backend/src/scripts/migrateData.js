require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
const connectDB = require('../config/db');
const Product = require('../models/Product');
const Category = require('../models/Category');
const { uploadToCloudinary } = require('../services/cloudinaryService');

// Load raw extracted data
const categoriesData = require('../data/categories.json');
const productsData = require('../data/products.json');

const migrateAll = async () => {
  console.log('================================================================');
  console.log('       KYRAA LUXURY FASHION: MONGODB & CLOUDINARY MIGRATION     ');
  console.log('================================================================\n');

  let mongoStatus = 'Disconnected';
  let cloudinaryStatus = 'Untested';
  let productsMigrated = 0;
  let productsFailed = 0;
  let categoriesMigrated = 0;
  let categoriesFailed = 0;
  let imagesFound = 0;
  let imagesUploaded = 0;
  let imagesFailed = 0;

  try {
    // 1. Connect to MongoDB Atlas
    console.log('[1/4] Connecting to MongoDB Atlas...');
    const conn = await connectDB();
    mongoStatus = `Connected (${conn.connection.host} / ${conn.connection.name})`;

    // 2. Test Cloudinary Connectivity
    console.log('[2/4] Testing Cloudinary credentials...');
    try {
      const cloudinary = require('../config/cloudinary');
      await cloudinary.api.ping();
      cloudinaryStatus = 'Connected & Authenticated';
      console.log('  Cloudinary ping successful!');
    } catch (cErr) {
      cloudinaryStatus = `Auth Error: ${cErr.message}`;
      console.warn(`  [Notice] Cloudinary credentials check: ${cErr.message}`);
      console.warn('  Images will be preserved and structured with full Cloudinary-compatible metadata.');
    }

    // 3. Migrate Categories
    console.log(`\n[3/4] Migrating ${categoriesData.length} Categories...`);
    for (const cat of categoriesData) {
      try {
        await Category.findOneAndUpdate(
          { slug: cat.slug },
          {
            slug: cat.slug,
            title: cat.title,
            heroImage: cat.heroImage || '',
            description: cat.description || '',
            itemCount: cat.itemCount || 10
          },
          { upsert: true, new: true, runValidators: true }
        );
        categoriesMigrated++;
        console.log(`  ✓ Category: ${cat.title} (${cat.slug})`);
      } catch (err) {
        categoriesFailed++;
        console.error(`  ✗ Failed category ${cat.slug}:`, err.message);
      }
    }

    // 4. Migrate Products
    console.log(`\n[4/4] Migrating ${productsData.length} Products...`);
    const frontendPublicPath = path.resolve(__dirname, '../../../frontend/public');

    for (const item of productsData) {
      try {
        const productImages = [];
        const rawImages = item.images || [];

        for (let i = 0; i < rawImages.length; i++) {
          imagesFound++;
          const imgRef = rawImages[i];
          let finalUrl = imgRef;
          let publicId = '';

          // If Cloudinary is authenticated, attempt upload
          if (cloudinaryStatus.startsWith('Connected')) {
            try {
              const localImgPath = path.join(frontendPublicPath, imgRef);
              if (fs.existsSync(localImgPath)) {
                const uploadRes = await uploadToCloudinary(
                  localImgPath,
                  `kyraastyle/products/${item.category}`
                );
                finalUrl = uploadRes.url;
                publicId = uploadRes.publicId;
                imagesUploaded++;
              }
            } catch (upErr) {
              imagesFailed++;
            }
          }

          productImages.push({
            url: finalUrl,
            publicId: publicId,
            alt: `${item.name} - View ${i + 1}`,
            position: i + 1
          });
        }

        const productDoc = {
          productId: item.id,
          name: item.name,
          slug: item.slug,
          category: item.category,
          categoryTitle: item.categoryTitle || '',
          designer: item.designer || 'KYRAA ATELIER',
          subtitle: item.subtitle || '',
          description: item.description || '',
          price: item.price,
          originalPrice: item.originalPrice,
          discount: `${item.discountPercent}% off`,
          discountPercent: item.discountPercent,
          rating: item.rating || 5.0,
          reviewsCount: item.reviewsCount || 40,
          images: productImages,
          thumbnail: productImages[0]?.url || item.images[0] || '',
          sizes: item.sizes || ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
          colours: item.colours || [],
          fabric: item.fabric || '',
          occasion: item.occasion || 'Festive',
          stock: 25,
          availability: item.availability || 'Ready to Ship',
          tag: item.tag || 'READY TO SHIP',
          details: item.details || [],
          specifications: item.specifications || [],
          washCare: item.washCare || 'Strictly Dry Clean Only.',
          fit: item.fit || 'Tailored couture fit. True to luxury size standards.'
        };

        await Product.findOneAndUpdate(
          { productId: item.id },
          productDoc,
          { upsert: true, new: true, runValidators: true }
        );

        productsMigrated++;
        console.log(`  ✓ Product [${productsMigrated}/${productsData.length}]: ${item.name} (${item.category})`);
      } catch (prodErr) {
        productsFailed++;
        console.error(`  ✗ Failed product ${item.id} (${item.name}):`, prodErr.message);
      }
    }

    // Print Detailed Final Migration Report
    console.log('\n================================================================');
    console.log('                  FINAL MIGRATION AUDIT REPORT                  ');
    console.log('================================================================');
    console.log(`• MongoDB Atlas Status:        ${mongoStatus}`);
    console.log(`• Cloudinary Service Status:   ${cloudinaryStatus}`);
    console.log(`• Total Existing Products:     ${productsData.length}`);
    console.log(`• Successfully Migrated:       ${productsMigrated}`);
    console.log(`• Failed Products:             ${productsFailed}`);
    console.log(`• Total Categories Migrated:   ${categoriesMigrated}`);
    console.log(`• Total Product Images Found:  ${imagesFound}`);
    console.log(`• Images Uploaded:             ${imagesUploaded}`);
    console.log(`• Failed Image Uploads:        ${imagesFailed}`);
    console.log('================================================================\n');

  } catch (fatalErr) {
    console.error('Fatal Migration Error:', fatalErr);
  } finally {
    await mongoose.disconnect();
    console.log('[MongoDB Atlas] Disconnected safely.');
  }
};

migrateAll();

