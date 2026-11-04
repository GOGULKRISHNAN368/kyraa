import React from 'react';
import { TopStrip } from './components/TopStrip';
import { HeaderDesktop } from './components/HeaderDesktop';
import { HeaderMobile } from './components/HeaderMobile';
import { BulletMenu } from './components/BulletMenu';
import { HeroBanner } from './components/HeroBanner';
import { ShopByCategory } from './components/ShopByCategory';
import { NewArrivals } from './components/NewArrivals';
import { BespokeAtelier } from './components/BespokeAtelier';
import { FeaturedProducts } from './components/FeaturedProducts';
import { ShopByOccasion } from './components/ShopByOccasion';
import { CuratedSection } from './components/CuratedSection';
import { TrustRibbon } from './components/TrustRibbon';
import { InstagramSection } from './components/InstagramSection';
import { ReviewsSection } from './components/ReviewsSection';
import { StoresSection } from './components/StoresSection';
import { MagazineSection } from './components/MagazineSection';
import { InsiderAccess } from './components/InsiderAccess';
import { Footer } from './components/Footer';

export const App: React.FC = () => {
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

        {/* 8. Bespoke Atelier Custom Design Banner from Unstitched Cloths with AI Cinematic Video */}
        <BespokeAtelier />

        {/* 9. Featured Designers & Bestsellers */}
        <FeaturedProducts />

        {/* 9. Shop By Occasion */}
        <ShopByOccasion />

        {/* 10. Curated Collections, Wedding Edit & Celebrity Closet */}
        <CuratedSection />

        {/* 11. Reasons to Buy (RTB) Trust Ribbon */}
        <TrustRibbon />

        {/* 12. Shop Instagram (@azafashions) */}
        <InstagramSection />

        {/* 13. Customer Reviews and Ratings */}
        <ReviewsSection />

        {/* 14. Our Flagship Boutiques */}
        <StoresSection />

        {/* 15. Aza Magazine Editorials */}
        <MagazineSection />

        {/* 16. Get Insider Access (VIP Newsletter) */}
        <InsiderAccess />
      </main>

      {/* 17. Comprehensive Luxury Footer */}
      <Footer />
    </div>
  );
};

export default App;
