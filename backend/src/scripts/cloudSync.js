require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
const cloudinary = require('../config/cloudinary');
const connectDB = require('../config/db');
const Product = require('../models/Product');
const Category = require('../models/Category');

const PUBLIC_DIR = path.resolve(__dirname, '../../../frontend/public');

async function testCloudinary() {
  try {
    const res = await cloudinary.api.ping();
    console.log('✓ Cloudinary connection verified successfully:', res);
    return true;
  } catch (err) {
    console.error('✗ Cloudinary authentication error:', err.message);
    return false;
  }
}

async function uploadFile(localRelativePath, folder) {
  // Normalize leading slash
  const cleanPath = localRelativePath.startsWith('/') ? localRelativePath.slice(1) : localRelativePath;
  const fullPath = path.join(PUBLIC_DIR, cleanPath);

  if (!fs.existsSync(fullPath)) {
    console.warn(`  [Warning] Local file not found: ${fullPath}`);
    return null;
  }

  const result = await cloudinary.uploader.upload(fullPath, {
    folder: folder,
    use_filename: true,
    unique_filename: false,
    resource_type: 'image'
  });

  return {
    url: result.secure_url,
    publicId: result.public_id
  };
}

async function run() {
  console.log('====================================================');
  console.log('      KYRAA STYLE: COMPLETE CLOUD IMAGE SYNC        ');
  console.log('====================================================\n');

  // 1. Verify Cloudinary
  console.log('[1/5] Verifying Cloudinary credentials...');
  const cloudOk = await testCloudinary();
  if (!cloudOk) {
    console.error('\nCannot proceed with upload until Cloudinary credentials are valid.');
    console.error('Please verify CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in backend/.env');
    process.exit(1);
  }

  // 2. Connect to MongoDB Atlas
  console.log('\n[2/5] Connecting to MongoDB Atlas...');
  await connectDB();
  console.log('✓ Connected to MongoDB Atlas');

  // Cache to prevent duplicate uploads of the same image file
  const urlMap = new Map(); // localPath -> cloudinaryUrl

  // 3. Migrate Categories Hero Images
  console.log('\n[3/5] Uploading category images to Cloudinary...');
  const categories = await Category.find();
  for (const cat of categories) {
    if (cat.heroImage && !cat.heroImage.startsWith('http')) {
      if (!urlMap.has(cat.heroImage)) {
        try {
          const uploaded = await uploadFile(cat.heroImage, 'kyraastyle/categories');
          if (uploaded) {
            urlMap.set(cat.heroImage, uploaded.url);
            console.log(`  ✓ Category ${cat.title}: ${uploaded.url}`);
          }
        } catch (e) {
          console.error(`  ✗ Failed uploading ${cat.heroImage}:`, e.message);
        }
      }
      if (urlMap.has(cat.heroImage)) {
        cat.heroImage = urlMap.get(cat.heroImage);
        await cat.save();
      }
    }
  }

  // 4. Migrate Product Images
  console.log('\n[4/5] Uploading product images to Cloudinary...');
  const products = await Product.find();
  let uploadedCount = 0;
  let totalImages = 0;

  for (const product of products) {
    let modified = false;
    totalImages += product.images.length;

    for (let i = 0; i < product.images.length; i++) {
      const img = product.images[i];
      const currentUrl = typeof img === 'string' ? img : img.url;

      if (currentUrl && !currentUrl.startsWith('http')) {
        let cloudUrl = urlMap.get(currentUrl);

        if (!cloudUrl) {
          try {
            const uploaded = await uploadFile(currentUrl, `kyraastyle/products/${product.category}`);
            if (uploaded) {
              cloudUrl = uploaded.url;
              urlMap.set(currentUrl, cloudUrl);
              uploadedCount++;
              process.stdout.write(`  [${uploadedCount}] Uploaded: ${currentUrl.split('/').pop()} -> ${cloudUrl}\n`);
            }
          } catch (e) {
            console.error(`  ✗ Error uploading ${currentUrl}:`, e.message);
          }
        }

        if (cloudUrl) {
          if (typeof img === 'string') {
            product.images[i] = cloudUrl;
          } else {
            product.images[i].url = cloudUrl;
            product.images[i].publicId = `kyraastyle/products/${product.category}/${currentUrl.split('/').pop().split('.')[0]}`;
          }
          modified = true;
        }
      }
    }

    // Also update thumbnail if local
    if (product.thumbnail && !product.thumbnail.startsWith('http')) {
      const cloudThumb = urlMap.get(product.thumbnail);
      if (cloudThumb) {
        product.thumbnail = cloudThumb;
        modified = true;
      }
    }

    if (modified) {
      await product.save();
    }
  }

  console.log(`\n✓ Uploaded ${urlMap.size} unique images across ${products.length} products to Cloudinary.`);
  console.log('✓ Updated all MongoDB Atlas product and category documents with Cloudinary CDN URLs.');

  // 5. Cleanup Local Product Images
  console.log('\n[5/5] Removing local product images from project folder...');
  let deletedCount = 0;
  for (const [localPath, cloudUrl] of urlMap.entries()) {
    const cleanPath = localPath.startsWith('/') ? localPath.slice(1) : localPath;
    const fullPath = path.join(PUBLIC_DIR, cleanPath);
    try {
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
        deletedCount++;
      }
    } catch (delErr) {
      console.warn(`  Could not delete local file ${fullPath}:`, delErr.message);
    }
  }
  console.log(`✓ Deleted ${deletedCount} local image files from frontend/public.`);

  console.log('\n====================================================');
  console.log('          CLOUD MIGRATION COMPLETE!                 ');
  console.log('====================================================\n');
  await mongoose.disconnect();
}

run().catch(err => {
  console.error('Fatal Sync Error:', err);
  process.exit(1);
});
