import React, { useState } from 'react';
import {
  Check,
  Sparkles,
  BookmarkCheck,
  MessageCircle,
  RotateCcw,
  Layers,
  Palette,
  Scissors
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
  onCloseMobile?: () => void;
  isMobileOpen?: boolean;
}

export const CoutureControls: React.FC<CoutureControlsProps> = ({
  design,
  onUpdateStyle,
  onUpdateFabric,
  onUpdateColor,
  onUpdateEmbroidery,
  onReset,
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
      `Hello KYRAA Atelier! I customized an outfit in your AI Virtual Couture Designer.\n\n` +
      `Model Avatar: Meera (South Indian Haute Couture)\n` +
      `Dress Style: ${activeStyle.name}\n` +
      `Fabric: ${activeFabric.name} (${activeFabric.weave})\n` +
      `Colour: ${activeColor.name} (${activeColor.tone})\n` +
      `Embroidery: ${activeEmbroidery.name}\n\n` +
      `I would like to request an atelier consultation with a master couture designer.`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  return (
    <div className="flex flex-col h-full bg-[#12100e] border border-white/10 rounded-xl sm:rounded-2xl p-4 sm:p-5 shadow-2xl justify-between space-y-4">

      {/* ================= HEADER & RESET ================= */}
      <div className="flex items-center justify-between pb-3 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#c5a880] animate-pulse" />
          <span className="text-[11px] font-semibold uppercase tracking-widest text-[#d8c3a5]">
            Couture Atelier Controls
          </span>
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

      {/* ================= 4 CUSTOMIZATION SECTIONS (SCROLLABLE IF NEEDED) ================= */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 custom-studio-scroll">

        {/* 1. DRESS STYLE */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-300 flex items-center gap-1.5">
              <Scissors className="w-3.5 h-3.5 text-[#c5a880]" />
              <span>Dress Style</span>
            </label>
            <span className="text-[10px] text-[#c5a880] font-medium">{activeStyle.tagline}</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {DRESS_STYLES.map((styleOpt) => {
              const isSelected = design.style === styleOpt.id;

              return (
                <button
                  key={styleOpt.id}
                  onClick={() => onUpdateStyle(styleOpt.id)}
                  className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-between min-h-[58px] ${isSelected
                      ? 'border-[#c5a880] bg-[#241f1a] ring-1 ring-[#c5a880] shadow-md'
                      : 'border-white/10 bg-[#161412] hover:border-white/25 hover:bg-[#1c1916]'
                    }`}
                >
                  <span className="text-[11px] font-semibold text-white tracking-wide leading-tight">
                    {styleOpt.name}
                  </span>
                  <span className="text-[9px] text-[#c5a880] font-light mt-1 truncate w-full">
                    {styleOpt.tagline}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. FABRIC */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-300 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#c5a880]" />
              <span>Unstitched Fabric</span>
            </label>
            <span className="text-[10px] text-gray-400 font-mono">{activeFabric.weave}</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {FABRICS.map((fabricOpt) => {
              const isSelected = design.fabric === fabricOpt.id;

              return (
                <button
                  key={fabricOpt.id}
                  onClick={() => onUpdateFabric(fabricOpt.id)}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between min-h-[58px] ${isSelected
                      ? 'border-[#c5a880] bg-[#241f1a] ring-1 ring-[#c5a880] shadow-md'
                      : 'border-white/10 bg-[#161412] hover:border-white/25 hover:bg-[#1c1916]'
                    }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-[11px] font-semibold text-white tracking-wide truncate">
                      {fabricOpt.name}
                    </span>
                    {isSelected && <Check className="w-3 h-3 text-[#c5a880] stroke-[3] shrink-0" />}
                  </div>
                  <span className="text-[9px] text-gray-400 font-light truncate mt-1">
                    {fabricOpt.subtitle}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. COLOUR PALETTE */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-300 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-[#c5a880]" />
              <span>Couture Colour</span>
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
                  className={`group p-2 rounded-xl border transition-all cursor-pointer flex flex-col items-center gap-1.5 ${isSelected
                      ? 'border-[#c5a880] bg-[#241f1a] ring-1 ring-[#c5a880] shadow-md scale-102'
                      : 'border-white/10 bg-[#161412] hover:border-white/25'
                    }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full border shadow-sm transition-transform group-hover:scale-108 flex items-center justify-center ${isSelected ? 'border-white ring-2 ring-[#c5a880]' : 'border-white/20'
                      }`}
                    style={{ backgroundColor: colorOpt.hex }}
                  >
                    {isSelected && (
                      <Check
                        className={`w-3 h-3 stroke-[3] ${colorOpt.id === 'ivory' || colorOpt.id === 'pink'
                            ? 'text-black'
                            : 'text-white'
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

        {/* 4. EMBROIDERY */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#c5a880]" />
              <span>Artisan Embroidery</span>
            </label>
            <span className="text-[10px] text-gray-400 font-mono">Hereditary Karigars</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {EMBROIDERIES.map((embOpt) => {
              const isSelected = design.embroidery === embOpt.id;

              return (
                <button
                  key={embOpt.id}
                  onClick={() => onUpdateEmbroidery(embOpt.id)}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between min-h-[58px] ${isSelected
                      ? 'border-[#c5a880] bg-[#241f1a] ring-1 ring-[#c5a880] shadow-md'
                      : 'border-white/10 bg-[#161412] hover:border-white/25 hover:bg-[#1c1916]'
                    }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-[11px] font-semibold text-white tracking-wide truncate">
                      {embOpt.name.replace(' Embroidery', '')}
                    </span>
                    {isSelected && <Check className="w-3 h-3 text-[#c5a880] stroke-[3] shrink-0" />}
                  </div>
                  <span className="text-[9px] text-[#c5a880] font-light truncate mt-1">
                    {embOpt.subtitle}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

      </div>

      {/* ================= BLUEPRINT SUMMARY & ACTIONS ================= */}
      <div className="pt-3 border-t border-white/10 shrink-0 space-y-2.5">
        {/* Active Blueprint Tag */}
        <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-black/60 border border-white/10 text-[10px] text-gray-300">
          <span className="text-[#c5a880] font-medium truncate">
            {activeStyle.name} &bull; {activeColor.name} &bull; {activeFabric.name}
          </span>
          <span className="text-gray-500 font-mono shrink-0">Demo v2.0</span>
        </div>

        {/* Action Buttons: Save My Design & Request Consultation */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleSave}
            className={`py-2 px-3 rounded-xl text-xs font-semibold tracking-wide flex items-center justify-center gap-1.5 transition-all cursor-pointer ${isSaved
                ? 'bg-emerald-950/80 border border-emerald-500/50 text-emerald-300'
                : 'bg-[#221e1a] hover:bg-[#2c2621] text-[#c5a880] border border-[#c5a880]/35 shadow-sm'
              }`}
          >
            <BookmarkCheck className="w-3.5 h-3.5 shrink-0" />
            <span>{isSaved ? 'Design Saved' : 'Save My Design'}</span>
          </button>

          <button
            onClick={handleConsultation}
            className="py-2 px-3 rounded-xl bg-gradient-to-r from-[#c5a880] to-[#e6d5b8] hover:from-[#d8c3a5] hover:to-[#f0e4cf] text-black text-xs font-semibold tracking-wide shadow-md flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Request Consultation</span>
          </button>
        </div>
      </div>

    </div>
  );
};

