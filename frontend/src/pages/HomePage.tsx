import React from 'react';
import { TopStrip } from '../components/TopStrip';
import { HeaderDesktop } from '../components/HeaderDesktop';
import { HeaderMobile } from '../components/HeaderMobile';
import { BulletMenu } from '../components/BulletMenu';
import { HeroBanner } from '../components/HeroBanner';
import { ShopByCategory } from '../components/ShopByCategory';
import { NewArrivals } from '../components/NewArrivals';
import { FashionStudio } from '../components/studio/FashionStudio';
import { FeaturedProducts } from '../components/FeaturedProducts';
import { ShopByOccasion } from '../components/ShopByOccasion';
import { KryaaDiaries } from '../components/KryaaDiaries';
import { BestSellers } from '../components/BestSellers';
import { TrustRibbon } from '../components/TrustRibbon';
import { ReviewsSection } from '../components/ReviewsSection';
import { InsiderAccess } from '../components/InsiderAccess';
import { Footer } from '../components/Footer';

export const HomePage: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1a1a1a]">
      {/* 1. Desktop Notification & Category Strip */}
      <TopStrip />

      {/* 2. Desktop Sticky Header */}
      <HeaderDesktop />

      {/* 3. Mobile Sticky Header with Drawer */}
      <HeaderMobile />

      {/* Main Content Area */}
      <main className="flex-1">
        {/* 4. Circular Bullet Menu / Stories */}
        <BulletMenu />

        {/* 5. Spotlight Hero Banner */}
        <HeroBanner />

        {/* 6. Shop By Category (Centered 8-Arch Layout) */}
        <ShopByCategory />

        {/* 7. New Arrivals (Interactive Touch/Hover Model to Dress Swap) */}
        <NewArrivals />

        {/* 8. KYRAA Bespoke Atelier: 3D Virtual Dress Designing Studio */}
        <FashionStudio />

        {/* 9. Featured Designs & Bestsellers */}
        <FeaturedProducts />

        {/* 10. Shop By Occasion */}
        <ShopByOccasion />

        {/* 11. Kryaa Diaries (Instagram 3D Coverflow Lookbook) */}
        <KryaaDiaries />

        {/* 12. Best Sellers Carousel */}
        <BestSellers />

        {/* 13. Reasons to Buy (RTB) Trust Ribbon */}
        <TrustRibbon />

        {/* 14. Customer Reviews and Ratings with Auto-Scroll Marquee */}
        <ReviewsSection />

        {/* 15. Get Insider Access (VIP Newsletter) */}
        <InsiderAccess />
      </main>

      {/* 16. Comprehensive Luxury Footer */}
      <Footer />
    </div>
  );
};

