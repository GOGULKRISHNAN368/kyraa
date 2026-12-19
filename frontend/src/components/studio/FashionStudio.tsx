import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { Sparkles, ShieldCheck, Compass, HeartHandshake } from 'lucide-react';
import { CoutureDesignState, DressStyleId, FabricId, ColorId, EmbroideryId, ViewAngle } from './types';
import { AtelierWelcomeCard } from './AtelierWelcomeCard';
import { CoutureControls } from './CoutureControls';

const LazyAvatar3DViewer = lazy(() =>
  import('./Avatar3DViewer').then((module) => ({ default: module.Avatar3DViewer }))
);

const DEFAULT_DESIGN: CoutureDesignState = {
  style: 'anarkali',
  fabric: 'raw_silk',
  color: 'emerald',
  embroidery: 'heavy_zari',
  viewAngle: 'front'
};

const ViewerPlaceholder: React.FC = () => (
  <div className="relative w-full h-full min-h-[380px] sm:min-h-[460px] lg:min-h-[600px] rounded-xl sm:rounded-2xl overflow-hidden bg-[#0c0a09] border border-white/10 shadow-2xl flex flex-col items-center justify-center text-gray-400 select-none">
    <div className="w-8 h-8 border-2 border-[#c5a880] border-t-transparent rounded-full animate-spin mb-2" />
    <span className="text-xs tracking-wider uppercase text-[#c5a880]">Loading 3D Runway Model...</span>
  </div>
);

export const FashionStudio: React.FC = () => {
  const [design, setDesign] = useState<CoutureDesignState>(DEFAULT_DESIGN);
  // On desktop: whether the customization options are revealed (true) or the initial story/welcome is shown (false)
  const [isDesktopCustomizing, setIsDesktopCustomizing] = useState<boolean>(false);
  // On mobile: whether the controls drawer is open
  const [isMobileControlsOpen, setIsMobileControlsOpen] = useState<boolean>(false);

  const sectionRef = useRef<HTMLElement>(null);
  // Start false on both SSR and initial client render to guarantee hydration parity.
  const [shouldLoad3D, setShouldLoad3D] = useState<boolean>(false);

  // Load Three.js + 3D model only when section nears viewport or user navigates to #virtual-studio
  useEffect(() => {
    if (shouldLoad3D) return;

    if (window.location.hash === '#virtual-studio') {
      setShouldLoad3D(true);
      return;
    }

    const handleHashChange = () => {
      if (window.location.hash === '#virtual-studio') {
        setShouldLoad3D(true);
      }
    };
    window.addEventListener('hashchange', handleHashChange);

    const target = sectionRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') {
      setShouldLoad3D(true);
      return () => window.removeEventListener('hashchange', handleHashChange);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad3D(true);
          observer.disconnect();
        }
      },
      { rootMargin: '600px 0px' }
    );

    observer.observe(target);

    return () => {
      observer.disconnect();
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [shouldLoad3D]);

  const updateStyle = (style: DressStyleId) => setDesign((prev) => ({ ...prev, style, viewAngle: 'front' }));
  const updateFabric = (fabric: FabricId) => setDesign((prev) => ({ ...prev, fabric }));
  const updateColor = (color: ColorId) => setDesign((prev) => ({ ...prev, color, viewAngle: 'front' }));
  const updateEmbroidery = (embroidery: EmbroideryId) => setDesign((prev) => ({ ...prev, embroidery }));
  const updateViewAngle = (viewAngle: ViewAngle) => setDesign((prev) => ({ ...prev, viewAngle }));

  const handleReset = () => {
    setDesign(DEFAULT_DESIGN);
  };

  return (
    <section
      ref={sectionRef}
      className="py-6 sm:py-8 lg:py-10 bg-[#0c0a09] text-white relative overflow-hidden"
      id="virtual-studio"
    >
      {/* Ambient Runway Glow */}
      <div className="absolute top-0 left-1/4 w-[450px] h-[450px] bg-[#c5a880]/6 rounded-full blur-[110px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-[#0c452e]/8 rounded-full blur-[120px] pointer-events-none" />

      <div className="wrapperContainer relative z-10">

        {/* ================= STUDIO HEADER ================= */}
        <div className="text-center max-w-2xl mx-auto mb-3 sm:mb-6">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#1c1815] border border-[#c5a880]/30 text-[#d8c3a5] text-[9px] sm:text-[11px] uppercase tracking-widest font-semibold mb-1 shadow-md">
            <Sparkles className="w-2.5 h-2.5 text-[#c5a880]" />
            <span>Kyraa Bespoke Atelier &bull; 3D Virtual Couture Studio</span>
          </div>

          <h2 className="font-serif text-lg sm:text-2xl lg:text-3xl font-normal tracking-wide text-white leading-tight">
            Design Your Bespoke Couture on <span className="text-[#c5a880] italic">Our 3D Runway Model</span>
          </h2>
        </div>

        {/* ================= WORKSPACE (40% LEFT / 60% RIGHT) ================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 lg:gap-6 items-stretch lg:h-[620px]">

          {/* ================= RIGHT PANEL: 60% (lg:col-span-7) ================= */}
          {/* Order 1 on mobile so user sees the 3D model first */}
          <div className="order-1 lg:order-2 lg:col-span-7 flex flex-col lg:h-full">
            <div className="h-[390px] sm:h-[460px] lg:h-full">
              {shouldLoad3D ? (
                <Suspense fallback={<ViewerPlaceholder />}>
                  <LazyAvatar3DViewer
                    color={design.color}
                    fabric={design.fabric}
                    viewAngle={design.viewAngle}
                    onUpdateViewAngle={updateViewAngle}
                  />
                </Suspense>
              ) : (
                <ViewerPlaceholder />
              )}
            </div>

            {/* Mobile-Only "Design Now" Toggle Button */}
            <div className="mt-3 lg:hidden">
              <button
                onClick={() => setIsMobileControlsOpen((prev) => !prev)}
                className="w-full py-3 px-4 rounded-xl font-serif text-xs sm:text-sm tracking-widest uppercase font-semibold transition-all duration-300 flex items-center justify-center gap-2 shadow-xl cursor-pointer bg-gradient-to-r from-[#c5a880] via-[#ebdcc6] to-[#c5a880] text-[#12100e] hover:brightness-105 active:scale-[0.98] border border-[#d8c3a5]"
              >
                <Sparkles className="w-4 h-4 text-[#12100e]" />
                <span>{isMobileControlsOpen ? 'Done / Hide Controls ✕' : 'Design Now ✨'}</span>
              </button>
            </div>
          </div>

          {/* ================= LEFT PANEL: 40% (lg:col-span-5) ================= */}
          {/* Order 2 on mobile directly below the 3D model & CTA */}
          <div
            className={`order-2 lg:order-1 lg:col-span-5 flex-col lg:h-full transition-all duration-300 ${
              isMobileControlsOpen ? 'flex mt-3 lg:mt-0 animate-in fade-in duration-300' : 'hidden lg:flex'
            }`}
          >
            {/* Desktop: When not customizing, show AtelierWelcomeCard; when customizing, show CoutureControls */}
            <div className="hidden lg:flex flex-col h-full">
              {!isDesktopCustomizing ? (
                <AtelierWelcomeCard
                  design={design}
                  onStartDesigning={() => {}}
                />
              ) : (
                <CoutureControls
                  design={design}
                  onUpdateStyle={updateStyle}
                  onUpdateFabric={updateFabric}
                  onUpdateColor={updateColor}
                  onUpdateEmbroidery={updateEmbroidery}
                  onReset={handleReset}
                  onBackToOverview={() => setIsDesktopCustomizing(false)}
                />
              )}
            </div>

            {/* Mobile: Directly show the CoutureControls when drawer is opened */}
            <div className="lg:hidden flex flex-col h-full">
              <CoutureControls
                design={design}
                onUpdateStyle={updateStyle}
                onUpdateFabric={updateFabric}
                onUpdateColor={updateColor}
                onUpdateEmbroidery={updateEmbroidery}
                onReset={handleReset}
                onCloseMobile={() => setIsMobileControlsOpen(false)}
                isMobileOpen={isMobileControlsOpen}
              />
            </div>
          </div>

        </div>

        {/* ================= COMPACT FOOTER ASSURANCES ================= */}
        <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-center">
          <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-gray-400 font-light">
            <ShieldCheck className="w-3.5 h-3.5 text-[#c5a880] shrink-0" />
            <span>100% Authentic Handloom Unstitched Silks</span>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-gray-400 font-light">
            <Compass className="w-3.5 h-3.5 text-[#c5a880] shrink-0" />
            <span>Hereditary Master Karigar Hand-Embroidered Zardozi</span>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-gray-400 font-light">
            <HeartHandshake className="w-3.5 h-3.5 text-[#c5a880] shrink-0" />
            <span>Dedicated Couture Stylist Consultation</span>
          </div>
        </div>

      </div>
    </section>
  );
};
