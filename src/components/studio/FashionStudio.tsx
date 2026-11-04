import React, { useState } from 'react';
import { Sparkles, ShieldCheck, HeartHandshake, Compass } from 'lucide-react';
import { StudioStep, DressDesignState } from './types';
import { DesignSidebar } from './DesignSidebar';
import { AvatarViewer3D } from './AvatarViewer3D';

const DEFAULT_DESIGN: DressDesignState = {
  fabric: 'raw_silk',
  silhouette: 'anarkali',
  neckline: 'sweetheart',
  sleeves: 'full',
  skirt: 'flared',
  embroidery: 'zari',
  primaryColor: '#0f4c3a', // Emerald Imperial
  accentColor: '#c5a880'  // Antique Gold Zari
};

export const FashionStudio: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<StudioStep>(1);
  const [design, setDesign] = useState<DressDesignState>(DEFAULT_DESIGN);

  const updateDesign = (updates: Partial<DressDesignState>) => {
    setDesign((prev) => ({ ...prev, ...updates }));
  };

  const handleReset = () => {
    setDesign(DEFAULT_DESIGN);
    setCurrentStep(1);
  };

  return (
    <section className="py-6 sm:py-8 lg:py-10 bg-[#0c0a09] text-white relative overflow-hidden" id="virtual-studio">

      {/* Ambient Luxury Runway Glow */}
      <div className="absolute top-0 left-1/4 w-[450px] h-[450px] bg-[#c5a880]/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-[#0f4c3a]/8 rounded-full blur-[110px] pointer-events-none" />

      <div className="wrapperContainer relative z-10">

        {/* ================= COMPACT STUDIO HEADER ================= */}
        <div className="text-center max-w-2xl mx-auto mb-4 sm:mb-6">

          {/* Atelier Badge */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1c1815] border border-[#c5a880]/30 text-[#d8c3a5] text-[10px] sm:text-[11px] uppercase tracking-widest font-semibold mb-2 shadow-md">
            <Sparkles className="w-3 h-3 text-[#c5a880]" />
            <span>Kyraa Bespoke Atelier &bull; 3D Virtual Studio</span>
          </div>

          {/* Headline */}
          <h2 className="font-serif text-xl sm:text-2xl lg:text-3xl font-normal tracking-wide text-white leading-snug">
            Design Your Bespoke Couture in <span className="text-[#c5a880] italic">Real-Time 3D</span>
          </h2>

          {/* Single-line Subtitle */}
          <p className="mt-1.5 text-[11px] sm:text-xs text-gray-400 font-light max-w-lg mx-auto">
            Choose pure unstitched fabrics, silhouette &amp; artisan embroidery. Watch your outfit transform on the 360&deg; 3D runway avatar.
          </p>
        </div>

        {/* ================= WORKSPACE (40% LEFT / 60% RIGHT) ================= */}
        {/* On mobile: Avatar 3D sits cleanly at the top (h-[290px]), controls directly below */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 lg:gap-6 items-stretch lg:h-[580px]">

          {/* ================= 3D AVATAR PANEL ================= */}
          {/* Order 1 on Mobile so user sees the 3D dress first; Order 2 on Desktop (right 60%) */}
          <div className="order-1 lg:order-2 lg:col-span-7 flex flex-col h-[300px] sm:h-[380px] lg:h-full">
            <AvatarViewer3D design={design} />
          </div>

          {/* ================= CONTROLS PANEL ================= */}
          {/* Order 2 on Mobile; Order 1 on Desktop (left 40%) */}
          <div className="order-2 lg:order-1 lg:col-span-5 flex flex-col lg:h-full">
            <DesignSidebar
              currentStep={currentStep}
              setStep={setCurrentStep}
              design={design}
              updateDesign={updateDesign}
              onReset={handleReset}
            />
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
            <span>Master Craftsmen Custom Tailoring</span>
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
