import React, { useState } from 'react';
import {
  Check,
  Sparkles,
  BookmarkCheck,
  MessageCircle,
  RotateCcw,
  Layers,
  Palette,
  Scissors,
  ArrowLeft
} from 'lucide-react';
import {
  CoutureDesignState,
  DressStyleId,
  FabricId,
  ColorId,
  EmbroideryId
} from './types';
import { DRESS_STYLES, FABRICS, COLORS, EMBROIDERIES } from './data';

interface CoutureControlsProps {
  design: CoutureDesignState;
  onUpdateStyle: (style: DressStyleId) => void;
  onUpdateFabric: (fabric: FabricId) => void;
  onUpdateColor: (color: ColorId) => void;
  onUpdateEmbroidery: (embroidery: EmbroideryId) => void;
  onReset: () => void;
  onBackToOverview?: () => void;
  onCloseMobile?: () => void;
  isMobileOpen?: boolean;
}

// Visual asset mapping for realistic luxury presentation
const STYLE_SWATCHES: Record<DressStyleId, string> = {
  anarkali: '/images/studio/swatches/silhouette_anarkali.jpg',
  lehenga: '/images/studio/swatches/silhouette_lehenga.jpg',
  a_line: '/images/studio/swatches/silhouette_aline.jpg'
};

const FABRIC_SWATCHES: Record<FabricId, string> = {
  raw_silk: '/images/studio/swatches/fabric_raw_silk.jpg',
  banarasi_silk: '/images/studio/swatches/fabric_banarasi.jpg',
  organza: '/images/studio/swatches/fabric_organza.jpg'
};

const EMBROIDERY_SWATCHES: Record<EmbroideryId, string> = {
  minimal: '/images/studio/swatches/embroidery_minimal.jpg',
  floral: '/images/studio/swatches/embroidery_floral.jpg',
  heavy_zari: '/images/studio/swatches/embroidery_zari.jpg'
};

export const CoutureControls: React.FC<CoutureControlsProps> = ({
  design,
  onUpdateStyle,
  onUpdateFabric,
  onUpdateColor,
  onUpdateEmbroidery,
  onReset,
  onBackToOverview,
  onCloseMobile
}) => {
  const [isSaved, setIsSaved] = useState(false);

  const activeStyle = DRESS_STYLES.find((s) => s.id === design.style) || DRESS_STYLES[0];
  const activeFabric = FABRICS.find((f) => f.id === design.fabric) || FABRICS[0];
  const activeColor = COLORS.find((c) => c.id === design.color) || COLORS[0];
  const activeEmbroidery = EMBROIDERIES.find((e) => e.id === design.embroidery) || EMBROIDERIES[0];

  const handleSave = () => {
    setIsSaved(true);
    try {
      const saved = JSON.parse(localStorage.getItem('kyraa_couture_designs') || '[]');
      saved.push({
        id: `KYRAA-${Date.now()}`,
        design,
        date: new Date().toISOString()
      });
      localStorage.setItem('kyraa_couture_designs', JSON.stringify(saved));
    } catch {
      // safe fallback
    }
  };

  const handleConsultation = () => {
    const text = encodeURIComponent(
      `Hello KYRAA Atelier! I customized an outfit in your 3D Virtual Couture Studio.\n\n` +
      `Silhouette: ${activeStyle.name} (${activeStyle.tagline})\n` +
      `Fabric: ${activeFabric.name} (${activeFabric.weave})\n` +
      `Colour: ${activeColor.name}\n` +
      `Embroidery: ${activeEmbroidery.name}\n\n` +
      `I would like to request an atelier consultation with your master couture stylist.`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  return (
    <div className="flex flex-col h-full bg-[#12100e] border border-[#c5a880]/35 rounded-xl sm:rounded-2xl p-3.5 sm:p-5 shadow-2xl justify-between space-y-3 sm:space-y-4">

      {/* ================= HEADER WITH BACK TO OVERVIEW & RESET ================= */}
      <div className="flex items-center justify-between pb-2.5 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2">
          {onBackToOverview && (
            <button
              onClick={onBackToOverview}
              title="Return to Atelier Overview"
              className="hidden lg:flex items-center gap-1 text-[11px] text-[#c5a880] hover:text-[#ebdcc6] transition-colors cursor-pointer mr-1 group"
            >
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
              <span>Overview</span>
            </button>
          )}

          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#c5a880] animate-pulse" />
            <span className="text-[11px] font-semibold uppercase tracking-widest text-[#d8c3a5]">
              Couture Atelier Controls
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onReset}
            title="Reset to default design"
            className="flex items-center gap-1 text-[11px] text-gray-400 hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>

          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="lg:hidden flex items-center gap-1 text-[11px] text-[#c5a880] px-2.5 py-0.5 rounded-md bg-[#c5a880]/15 border border-[#c5a880]/30 hover:bg-[#c5a880]/25 transition-colors cursor-pointer font-medium"
            >
              <span>Done ✕</span>
            </button>
          )}
        </div>
      </div>

      {/* ================= 4 REALISTIC CUSTOMIZATION SECTIONS ================= */}
      <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 custom-studio-scroll">

        {/* 1. DRESS SILHOUETTE (WITH REAL MINIATURE PREVIEWS) */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-300 flex items-center gap-1.5">
              <Scissors className="w-3.5 h-3.5 text-[#c5a880]" />
              <span>1. Dress Silhouette</span>
            </label>
            <span className="text-[10px] text-[#c5a880] font-medium">{activeStyle.tagline}</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {DRESS_STYLES.map((styleOpt) => {
              const isSelected = design.style === styleOpt.id;
              const swatchImg = STYLE_SWATCHES[styleOpt.id];

              return (
                <button
                  key={styleOpt.id}
                  onClick={() => onUpdateStyle(styleOpt.id)}
                  className={`p-2 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between group ${
                    isSelected
                      ? 'border-[#c5a880] bg-[#221c17] ring-1 ring-[#c5a880] shadow-md'
                      : 'border-white/10 bg-[#161412] hover:border-white/25 hover:bg-[#1c1916]'
                  }`}
                >
                  <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden mb-1.5 bg-black/40 border border-white/10">
                    <img
                      src={swatchImg}
                      alt={styleOpt.name}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                    />
                    {isSelected && (
                      <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#c5a880] text-black flex items-center justify-center shadow-md">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-white tracking-wide block leading-tight truncate">
                      {styleOpt.name}
                    </span>
                    <span className="text-[9px] text-[#c5a880] font-light truncate block mt-0.5">
                      {styleOpt.tagline}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. UNSTITCHED FABRIC (WITH REAL WEAVE SWATCHES) */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-300 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#c5a880]" />
              <span>2. Unstitched Fabric &amp; Weave</span>
            </label>
            <span className="text-[10px] text-gray-400 font-mono">{activeFabric.weave}</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {FABRICS.map((fabricOpt) => {
              const isSelected = design.fabric === fabricOpt.id;
              const fabricImg = FABRIC_SWATCHES[fabricOpt.id];

              return (
                <button
                  key={fabricOpt.id}
                  onClick={() => onUpdateFabric(fabricOpt.id)}
                  className={`p-2 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between group ${
                    isSelected
                      ? 'border-[#c5a880] bg-[#221c17] ring-1 ring-[#c5a880] shadow-md'
                      : 'border-white/10 bg-[#161412] hover:border-white/25 hover:bg-[#1c1916]'
                  }`}
                >
                  <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden mb-1.5 bg-black/40 border border-white/10">
                    <img
                      src={fabricImg}
                      alt={fabricOpt.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/70 backdrop-blur-xs text-[8px] text-gray-200 font-mono">
                      {fabricOpt.weave}
                    </span>
                    {isSelected && (
                      <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#c5a880] text-black flex items-center justify-center shadow-md">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-white tracking-wide block truncate">
                      {fabricOpt.name}
                    </span>
                    <span className="text-[9px] text-gray-400 font-light truncate block mt-0.5">
                      {fabricOpt.subtitle}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. COUTURE COLOUR (DUCHESS SILK LUSTRE SWATCHES) */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-300 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-[#c5a880]" />
              <span>3. Royal Couture Colour</span>
            </label>
            <span className="text-[10px] text-[#c5a880] font-medium">{activeColor.name}</span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {COLORS.map((colorOpt) => {
              const isSelected = design.color === colorOpt.id;

              return (
                <button
                  key={colorOpt.id}
                  onClick={() => onUpdateColor(colorOpt.id)}
                  title={`${colorOpt.name} (${colorOpt.tone})`}
                  className={`group p-2 rounded-xl border transition-all cursor-pointer flex flex-col items-center gap-1.5 ${
                    isSelected
                      ? 'border-[#c5a880] bg-[#221c17] ring-1 ring-[#c5a880] shadow-md scale-102'
                      : 'border-white/10 bg-[#161412] hover:border-white/25'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-full border shadow-md transition-transform group-hover:scale-108 flex items-center justify-center relative ${
                      isSelected ? 'border-[#c5a880] ring-2 ring-[#c5a880] shadow-[#c5a880]/30' : 'border-white/25'
                    }`}
                    style={{
                      background: `radial-gradient(circle at 35% 35%, ${colorOpt.hex} 0%, #000000 120%)`
                    }}
                  >
                    {isSelected && (
                      <Check
                        className={`w-3.5 h-3.5 stroke-[3] ${
                          colorOpt.id === 'ivory' || colorOpt.id === 'pink' ? 'text-black' : 'text-white'
                        }`}
                      />
                    )}
                  </span>
                  <span className="text-[9px] text-gray-200 tracking-wider truncate w-full text-center">
                    {colorOpt.name.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. ARTISAN EMBROIDERY (WITH REAL ZARDOZI & THREADWORK SWATCHES) */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#c5a880]" />
              <span>4. Artisan Embroidery</span>
            </label>
            <span className="text-[10px] text-gray-400 font-mono">Master Karigars</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {EMBROIDERIES.map((embOpt) => {
              const isSelected = design.embroidery === embOpt.id;
              const embImg = EMBROIDERY_SWATCHES[embOpt.id];

              return (
                <button
                  key={embOpt.id}
                  onClick={() => onUpdateEmbroidery(embOpt.id)}
                  className={`p-2 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between group ${
                    isSelected
                      ? 'border-[#c5a880] bg-[#221c17] ring-1 ring-[#c5a880] shadow-md'
                      : 'border-white/10 bg-[#161412] hover:border-white/25 hover:bg-[#1c1916]'
                  }`}
                >
                  <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden mb-1.5 bg-black/40 border border-white/10">
                    <img
                      src={embImg}
                      alt={embOpt.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {isSelected && (
                      <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#c5a880] text-black flex items-center justify-center shadow-md">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-white tracking-wide block truncate">
                      {embOpt.name.replace(' Embroidery', '')}
                    </span>
                    <span className="text-[9px] text-[#c5a880] font-light truncate block mt-0.5">
                      {embOpt.subtitle}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

      </div>

      {/* ================= ATELIER SPECIFICATION SUMMARY & ACTIONS ================= */}
      <div className="pt-2.5 border-t border-white/10 shrink-0 space-y-2">
        {/* Specification Summary Ticket */}
        <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-black/60 border border-[#c5a880]/20 text-[10px] text-gray-300">
          <span className="text-[#c5a880] font-medium truncate">
            {activeStyle.name} &bull; {activeColor.name} &bull; {activeFabric.name}
          </span>
          <span className="text-gray-400 font-mono text-[9px] shrink-0 ml-1">Atelier #KY-2026</span>
        </div>

        {/* Action Buttons: Save My Design & Request Consultation */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleSave}
            className={`py-2 px-3 rounded-xl text-xs font-semibold tracking-wide flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              isSaved
                ? 'bg-emerald-950/80 border border-emerald-500/50 text-emerald-300'
                : 'bg-[#221e1a] hover:bg-[#2c2621] text-[#c5a880] border border-[#c5a880]/35 shadow-sm'
            }`}
          >
            <BookmarkCheck className="w-3.5 h-3.5 shrink-0" />
            <span>{isSaved ? 'Design Saved' : 'Save Design'}</span>
          </button>

          <button
            onClick={handleConsultation}
            className="py-2 px-3 rounded-xl bg-gradient-to-r from-[#c5a880] to-[#e6d5b8] hover:from-[#d8c3a5] hover:to-[#f0e4cf] text-black text-xs font-semibold tracking-wide shadow-md flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Request Consult</span>
          </button>
        </div>
      </div>

    </div>
  );
};
