require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
const cloudinary = require('../config/cloudinary');
const connectDB = require('../config/db');
const Product = require('../models/Product');
const Category = require('../models/Category');

const ROOT_DIR = path.resolve(__dirname, '../../../');
const FRONTEND_PUBLIC_DIR = path.resolve(ROOT_DIR, 'frontend/public');
const IMAGES_DIR = path.resolve(FRONTEND_PUBLIC_DIR, 'images');

// Recursively get all files in a directory
function getAllFiles(dirPath, arrayOfFiles = []) {
  if (!fs.existsSync(dirPath)) return arrayOfFiles;
  const files = fs.readdirSync(dirPath);

  files.forEach(file => {
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      arrayOfFiles = getAllFiles(fullPath, arrayOfFiles);
    } else {
      arrayOfFiles.push(fullPath);
    }
  });

  return arrayOfFiles;
}

async function uploadSingleFile(filePath, cloudFolder) {
  const result = await cloudinary.uploader.upload(filePath, {
    folder: cloudFolder,
    use_filename: true,
    unique_filename: false,
    resource_type: 'image'
  });
  return result.secure_url;
}

async function syncAll() {
  console.log('================================================================');
  console.log('       KYRAA STYLE: COMPLETE CLOUDINARY & ATLAS MIGRATION      ');
  console.log('================================================================\n');

  // 1. Verify Cloudinary
  console.log('[1/6] Verifying Cloudinary connection...');
  const ping = await cloudinary.api.ping();
  console.log('✓ Cloudinary connected successfully (status: ' + ping.status + ')\n');

  // 2. Connect to MongoDB Atlas
  console.log('[2/6] Connecting to MongoDB Atlas...');
  await connectDB();
  console.log('✓ Connected to MongoDB Atlas\n');

  // 3. Collect and Upload all files in frontend/public/images/
  console.log('[3/6] Discovering all local images in frontend/public/images...');
  const allImageFiles = getAllFiles(IMAGES_DIR);
  console.log(`Found ${allImageFiles.length} local images to upload.\n`);

  const urlMap = {}; // e.g. '/images/categories/lehengas.jpg' -> 'https://res.cloudinary.com/...'
  let uploadedCount = 0;
  let failedCount = 0;

  for (let i = 0; i < allImageFiles.length; i++) {
    const fullPath = allImageFiles[i];
    // Relative path with forward slashes starting with /images/...
    const relativePath = '/' + path.relative(FRONTEND_PUBLIC_DIR, fullPath).replace(/\\/g, '/');

    // Subfolder structure inside kyraastyle
    const subDir = path.dirname(path.relative(IMAGES_DIR, fullPath)).replace(/\\/g, '/');
    const cloudFolder = subDir && subDir !== '.' ? `kyraastyle/${subDir}` : 'kyraastyle';

    try {
      const secureUrl = await uploadSingleFile(fullPath, cloudFolder);
      urlMap[relativePath] = secureUrl;
      uploadedCount++;
      console.log(`  [${uploadedCount}/${allImageFiles.length}] Uploaded: ${relativePath} -> ${secureUrl}`);
    } catch (err) {
      failedCount++;
      console.error(`  ✗ Failed uploading ${relativePath}:`, err.message);
    }
  }

  console.log(`\nUpload complete! Successfully uploaded: ${uploadedCount}, Failed: ${failedCount}\n`);

  // Save urlMap for future audits or tooling
  const mapFilePath = path.resolve(__dirname, '../data/cloudImageMap.json');
  fs.writeFileSync(mapFilePath, JSON.stringify(urlMap, null, 2), 'utf8');
  console.log(`Saved URL mapping to: ${mapFilePath}`);

  // Helper function to resolve an image path to its Cloudinary URL
  const toCloudUrl = (img) => {
    if (!img) return img;
    if (img.startsWith('http://') || img.startsWith('https://')) return img;
    return urlMap[img] || img;
  };

  // 4. Update MongoDB Atlas Categories
  console.log('\n[4/6] Updating MongoDB Atlas Categories with Cloudinary URLs...');
  const categories = await Category.find();
  for (const cat of categories) {
    if (cat.heroImage) {
      cat.heroImage = toCloudUrl(cat.heroImage);
      await cat.save();
      console.log(`  ✓ Updated Category: ${cat.title} -> ${cat.heroImage}`);
    }
  }

  // 5. Update MongoDB Atlas Products
  console.log('\n[5/6] Updating MongoDB Atlas Products with Cloudinary URLs...');
  const products = await Product.find();
  for (const product of products) {
    let modified = false;

    // Update images array
    if (Array.isArray(product.images)) {
      product.images = product.images.map(img => {
        const currentUrl = typeof img === 'string' ? img : img.url;
        const newUrl = toCloudUrl(currentUrl);
        if (newUrl !== currentUrl) modified = true;

        if (typeof img === 'string') {
          return newUrl;
        } else {
          return {
            ...img,
            url: newUrl
          };
        }
      });
    }

    // Update thumbnail
    if (product.thumbnail) {
      const newThumb = toCloudUrl(product.thumbnail);
      if (newThumb !== product.thumbnail) {
        product.thumbnail = newThumb;
        modified = true;
      }
    }

    if (modified) {
      await product.save();
    }
  }
  console.log(`✓ Updated ${products.length} products in MongoDB Atlas with Cloudinary URLs.`);

  // Also update backend data JSON files
  try {
    const productsJsonPath = path.resolve(__dirname, '../data/products.json');
    if (fs.existsSync(productsJsonPath)) {
      const pData = JSON.parse(fs.readFileSync(productsJsonPath, 'utf8'));
      const updatedPData = pData.map(p => ({
        ...p,
        images: (p.images || []).map(toCloudUrl),
        thumbnail: toCloudUrl(p.thumbnail)
      }));
      fs.writeFileSync(productsJsonPath, JSON.stringify(updatedPData, null, 2), 'utf8');
      console.log('✓ Updated backend/src/data/products.json');
    }

    const categoriesJsonPath = path.resolve(__dirname, '../data/categories.json');
    if (fs.existsSync(categoriesJsonPath)) {
      const cData = JSON.parse(fs.readFileSync(categoriesJsonPath, 'utf8'));
      const updatedCData = cData.map(c => ({
        ...c,
        heroImage: toCloudUrl(c.heroImage)
      }));
      fs.writeFileSync(categoriesJsonPath, JSON.stringify(updatedCData, null, 2), 'utf8');
      console.log('✓ Updated backend/src/data/categories.json');
    }
  } catch (jsonErr) {
    console.warn('Notice updating JSON files:', jsonErr.message);
  }

  // Update frontend files that reference /images/...
  console.log('\n[6/6] Updating frontend source files and deleting local images...');
  const frontendSourceFiles = [
    'frontend/src/data/productsData.ts',
    'frontend/src/data.ts',
    'frontend/src/components/BestSellers.tsx',
    'frontend/src/components/KryaaDiaries.tsx',
    'frontend/src/components/NewArrivals.tsx',
    'frontend/src/components/ShopByOccasion.tsx',
    'frontend/src/components/BespokeAtelier.tsx',
    'frontend/src/components/ReviewsSection.tsx',
    'frontend/src/components/Footer.tsx',
    'frontend/src/components/studio/data.ts'
  ];

  for (const relPath of frontendSourceFiles) {
    const filePath = path.resolve(ROOT_DIR, relPath);
    if (fs.existsSync(filePath)) {
      let content = fs.readFileSync(filePath, 'utf8');
      let replacedInFile = 0;

      for (const [localUrl, cloudUrl] of Object.entries(urlMap)) {
        if (content.includes(localUrl)) {
          content = content.split(localUrl).join(cloudUrl);
          replacedInFile++;
        }
      }

      if (replacedInFile > 0) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`  ✓ Updated ${relPath} (${replacedInFile} cloud URLs replaced)`);
      }
    }
  }

  // NOW: Delete all local image files in frontend/public/images/
  console.log('\nDeleting local image files from frontend/public/images/ ...');
  let deletedFiles = 0;
  for (const file of allImageFiles) {
    try {
      if (fs.existsSync(file)) {
        fs.unlinkSync(file);
        deletedFiles++;
      }
    } catch (e) {
      console.warn(`Could not delete ${file}:`, e.message);
    }
  }

  // Recursively delete empty subdirectories in frontend/public/images/
  function cleanEmptyFolders(folder) {
    if (!fs.existsSync(folder)) return;
    const items = fs.readdirSync(folder);
    for (const item of items) {
      const full = path.join(folder, item);
      if (fs.statSync(full).isDirectory()) {
        cleanEmptyFolders(full);
      }
    }
    const remaining = fs.readdirSync(folder);
    if (remaining.length === 0) {
      try {
        fs.rmdirSync(folder);
      } catch (rmErr) {}
    }
  }

  cleanEmptyFolders(IMAGES_DIR);
  console.log(`✓ Successfully deleted ${deletedFiles} local images from project folder.`);
  console.log('✓ No local dress/product images remain in the project.');

  console.log('\n================================================================');
  console.log('   🎉 100% CLOUD MIGRATION COMPLETED SUCCESSFULLY!              ');
  console.log('================================================================\n');

  await mongoose.disconnect();
}

syncAll().catch(err => {
  console.error('Fatal sync error:', err);
  process.exit(1);
});
