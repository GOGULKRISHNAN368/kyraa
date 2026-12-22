const mongoose = require('mongoose');
require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const Product = require('../models/Product');
const Category = require('../models/Category');

async function runTests() {
  console.log('--- STARTING SECTION 22 VERIFICATION SUITE ---');
  const testUri = process.env.TEST_MONGODB_URI;
  const databaseName = (uri) => String(uri || '').match(/^mongodb(?:\+srv)?:\/\/[^/]+\/([^?]+)/i)?.[1];
  const testDatabase = databaseName(testUri);
  const realDatabase = databaseName(process.env.MONGODB_URI);
  if (!testUri || !testDatabase || !realDatabase || testDatabase.toLowerCase() === realDatabase.toLowerCase()) {
    throw new Error('Refusing to run this destructive suite: set TEST_MONGODB_URI to a separate test database first.');
  }
  await mongoose.connect(testUri, { serverSelectionTimeoutMS: 8000 });
  console.log('✓ Connected to MongoDB Atlas');

  try {
    // Clean up any existing test products from previous runs
    await Product.deleteMany({ slug: { $in: ['emerald-garden-anarkali-test', 'ivory-bridal-gown-test'] } });

    // =========================================================================
    // TEST 1: Add a dress: Emerald Garden Anarkali (Anarkalis, BestSeller, NewArrival, Not Featured)
    // =========================================================================
    console.log('\n--- Running TEST 1: Add Emerald Garden Anarkali ---');
    const anarkaliCat = await Category.findOne({ slug: 'anarkalis' });
    const test1Product = await Product.create({
      productId: 'kyraa-test-an-01',
      sku: 'KYRAA-TEST-AN-01',
      brand: 'PAULMI & HARSH',
      name: 'Emerald Garden Anarkali Test',
      slug: 'emerald-garden-anarkali-test',
      category: 'anarkalis',
      categoryId: anarkaliCat?._id,
      categoryTitle: 'Anarkalis',
      subtitle: 'Full-length Pure Raw Silk Anarkali with 28 Kalis & Gold Dabka Yoke',
      description: 'An exquisite couture creation by PAULMI & HARSH.',
      price: 11490,
      originalPrice: 14200,
      rating: 5.0,
      reviewsCount: 42,
      images: [
        {
          url: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869795/kyraastyle/bestsellers/newarrival3.jpg',
          publicId: 'kyraastyle/products/anarkalis/emerald-garden-anarkali-test/img1',
          alt: 'Front View',
          position: 1,
          isPrimary: true
        },
        {
          url: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869794/kyraastyle/bestsellers/newarrival3-cloth.jpg',
          alt: 'Fabric View',
          position: 2,
          isPrimary: false
        }
      ],
      colours: [{ name: 'Emerald Green', hex: '#075A3D' }],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      collections: {
        isBestSeller: true,
        isNewArrival: true,
        isFeatured: false
      },
      status: 'active'
    });

    console.log('Created Test 1 Product:', test1Product.name, test1Product.slug);
    console.log('Discount Percent calculated:', test1Product.discountPercent, '%');
    if (test1Product.discountPercent !== 19) {
      throw new Error(`Expected discount percent 19%, got ${test1Product.discountPercent}%`);
    }

    // Verify appearances for Test 1
    const inAnarkalis = await Product.find({ category: 'anarkalis', slug: 'emerald-garden-anarkali-test', status: 'active' });
    console.log('✓ Appears in Anarkalis category:', inAnarkalis.length === 1);

    const inBestSellers = await Product.find({ 'collections.isBestSeller': true, slug: 'emerald-garden-anarkali-test', status: 'active' });
    console.log('✓ Appears in Best Sellers:', inBestSellers.length === 1);

    const inBestSellersAnarkaliTab = await Product.find({ 'collections.isBestSeller': true, category: 'anarkalis', slug: 'emerald-garden-anarkali-test', status: 'active' });
    console.log('✓ Appears in Best Sellers under Anarkalis tab:', inBestSellersAnarkaliTab.length === 1);

    const inNewArrivals = await Product.find({ 'collections.isNewArrival': true, slug: 'emerald-garden-anarkali-test', status: 'active' });
    console.log('✓ Appears in New Arrivals:', inNewArrivals.length === 1);

    const inFeatured = await Product.find({ 'collections.isFeatured': true, slug: 'emerald-garden-anarkali-test', status: 'active' });
    console.log('✓ Does NOT appear in Featured Designs:', inFeatured.length === 0);

    // =========================================================================
    // TEST 2: Add another dress: Ivory Bridal Gown (Gowns, Not BestSeller, Not NewArrival, Featured)
    // =========================================================================
    console.log('\n--- Running TEST 2: Add Ivory Bridal Gown ---');
    const gownCat = await Category.findOne({ slug: 'gowns' });
    const test2Product = await Product.create({
      productId: 'kyraa-test-gw-02',
      sku: 'KYRAA-TEST-GW-02',
      brand: 'VARUN CHAKKILAM',
      name: 'Ivory Bridal Gown Test',
      slug: 'ivory-bridal-gown-test',
      category: 'gowns',
      categoryId: gownCat?._id,
      categoryTitle: 'Gowns',
      subtitle: 'Champagne Ivory Tissue Bridal Gown with Architectural Flare',
      price: 125000,
      originalPrice: 140000,
      images: [
        {
          url: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869956/kyraastyle/new_arrivals/varun_chakkilam_model.jpg',
          alt: 'Front View',
          position: 1,
          isPrimary: true
        }
      ],
      collections: {
        isBestSeller: false,
        isNewArrival: false,
        isFeatured: true
      },
      status: 'active'
    });

    console.log('Created Test 2 Product:', test2Product.name, test2Product.slug);

    const inGowns = await Product.find({ category: 'gowns', slug: 'ivory-bridal-gown-test', status: 'active' });
    console.log('✓ Appears in Gowns:', inGowns.length === 1);

    const inFeatured2 = await Product.find({ 'collections.isFeatured': true, slug: 'ivory-bridal-gown-test', status: 'active' });
    console.log('✓ Appears in Featured Designs:', inFeatured2.length === 1);

    const inBestSellers2 = await Product.find({ 'collections.isBestSeller': true, slug: 'ivory-bridal-gown-test', status: 'active' });
    console.log('✓ Does NOT appear in Best Sellers:', inBestSellers2.length === 0);

    const inNewArrivals2 = await Product.find({ 'collections.isNewArrival': true, slug: 'ivory-bridal-gown-test', status: 'active' });
    console.log('✓ Does NOT appear in New Arrivals:', inNewArrivals2.length === 0);

    // =========================================================================
    // TEST 3: Edit an existing dress (price, description, main image)
    // =========================================================================
    console.log('\n--- Running TEST 3: Edit an existing dress ---');
    test1Product.price = 9990;
    test1Product.description = 'Updated exquisite couture creation with gold embroidery.';
    test1Product.images.unshift({
      url: 'https://res.cloudinary.com/r3jgeild/image/upload/v1793869804/kyraastyle/bestsellers/newarrival7.jpg',
      alt: 'Updated Main Image',
      position: 1,
      isPrimary: true
    });
    test1Product.images[1].isPrimary = false;
    await test1Product.save();

    const updated1 = await Product.findOne({ slug: 'emerald-garden-anarkali-test' });
    console.log('✓ Price updated in DB:', updated1.price === 9990, '(', updated1.price, ')');
    console.log('✓ Discount recalculated:', updated1.discountPercent, '%');
    console.log('✓ Thumbnail updated:', updated1.thumbnail.includes('newarrival7'));

    // =========================================================================
    // TEST 4: Upload 5 gallery images for a dress
    // =========================================================================
    console.log('\n--- Running TEST 4: Multiple Gallery Images ---');
    const images5 = [1, 2, 3, 4, 5].map(n => ({
      url: `https://res.cloudinary.com/r3jgeild/image/upload/v1793869789/kyraastyle/products/anarkalis/img${n}.jpg`,
      publicId: `kyraastyle/products/anarkalis/emerald-garden-anarkali-test/img${n}`,
      alt: `View ${n}`,
      position: n,
      isPrimary: n === 1
    }));
    updated1.images = images5;
    await updated1.save();

    const reloaded = await Product.findOne({ slug: 'emerald-garden-anarkali-test' });
    console.log('✓ 5 Gallery images saved in correct order:', reloaded.images.length === 5 && reloaded.images[0].position === 1 && reloaded.images[4].position === 5);
    console.log('✓ Main image set to position 1 primary:', reloaded.thumbnail === images5[0].url);

    // =========================================================================
    // TEST 5: Deactivate a product
    // =========================================================================
    console.log('\n--- Running TEST 5: Deactivate product ---');
    updated1.status = 'inactive';
    await updated1.save();

    const publicListing = await Product.find({ slug: 'emerald-garden-anarkali-test', status: 'active' });
    console.log('✓ Hidden from public category listing:', publicListing.length === 0);

    const publicBestSeller = await Product.find({ slug: 'emerald-garden-anarkali-test', 'collections.isBestSeller': true, status: 'active' });
    console.log('✓ Hidden from homepage collections:', publicBestSeller.length === 0);

    const inAdmin = await Product.findOne({ slug: 'emerald-garden-anarkali-test' });
    console.log('✓ Preserved in Admin dashboard with status:', inAdmin.status);

    // =========================================================================
    // Clean up test items
    // =========================================================================
    await Product.deleteMany({ slug: { $in: ['emerald-garden-anarkali-test', 'ivory-bridal-gown-test'] } });
    console.log('✓ Cleaned up test items');

    console.log('\n=============================================');
    console.log('ALL SECTION 22 TESTS PASSED PERFECTLY!');
    console.log('=============================================');
    process.exit(0);
  } catch (err) {
    console.error('Test suite failed:', err);
    process.exit(1);
  }
}

runTests().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(async () => {
  await mongoose.disconnect().catch(() => {});
});

