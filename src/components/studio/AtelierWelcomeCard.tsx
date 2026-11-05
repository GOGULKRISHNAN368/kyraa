import React from 'react';
import { Sparkles, Scissors, Layers, ShieldCheck, HeartHandshake, ArrowRight } from 'lucide-react';
import { CoutureDesignState } from './types';
import { DRESS_STYLES, FABRICS, COLORS } from './data';

interface AtelierWelcomeCardProps {
  design: CoutureDesignState;
  onStartDesigning: () => void;
}

export const AtelierWelcomeCard: React.FC<AtelierWelcomeCardProps> = ({ design, onStartDesigning }) => {
  const currentStyle = DRESS_STYLES.find((s) => s.id === design.style) || DRESS_STYLES[0];
  const currentFabric = FABRICS.find((f) => f.id === design.fabric) || FABRICS[0];
  const currentColor = COLORS.find((c) => c.id === design.color) || COLORS[0];

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#161310] via-[#12100e] to-[#0c0a09] border border-[#c5a880]/30 rounded-xl sm:rounded-2xl p-5 sm:p-6 shadow-2xl justify-between relative overflow-hidden">
      {/* Decorative Atelier Corner Accents */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-radial from-[#c5a880]/10 to-transparent pointer-events-none" />
      <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-radial from-[#c5a880]/10 to-transparent pointer-events-none" />

      {/* ================= HEADER ================= */}
      <div className="space-y-2 relative z-10">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#241f1a] border border-[#c5a880]/40 text-[#d8c3a5] text-[10px] uppercase tracking-widest font-semibold shadow-sm">
          <Sparkles className="w-3 h-3 text-[#c5a880]" />
          <span>Kyraa Bespoke Atelier</span>
        </div>

        <h3 className="font-serif text-2xl sm:text-3xl text-white font-normal leading-tight">
          Design The <span className="text-[#c5a880] italic">Dress</span>
        </h3>

        <p className="text-xs sm:text-sm text-gray-300 font-light leading-relaxed">
          Craft your one-of-a-kind couture silhouette from unstitched heritage fabrics. Customize luxurious silken weaves, royal hues, and hand-embroidered zardozi on our interactive 3D model.
        </p>
      </div>

      {/* ================= 3 REALISTIC CRAFT PILLARS ================= */}
      <div className="space-y-2.5 my-3 relative z-10">
        {/* Pillar 1 */}
        <div className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/10 hover:border-[#c5a880]/30 transition-colors">
          <div className="w-8 h-8 rounded-lg bg-[#251f19] border border-[#c5a880]/40 flex items-center justify-center shrink-0 text-[#c5a880]">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-white tracking-wide">
              100% Authentic Handloom Silks
            </h4>
            <p className="text-[11px] text-gray-400 font-light leading-snug">
              Certified Pure Raw Silk, Banarasi Katan brocade, and ethereal glass organza.
            </p>
          </div>
        </div>

        {/* Pillar 2 */}
        <div className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/10 hover:border-[#c5a880]/30 transition-colors">
          <div className="w-8 h-8 rounded-lg bg-[#251f19] border border-[#c5a880]/40 flex items-center justify-center shrink-0 text-[#c5a880]">
            <Scissors className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-white tracking-wide">
              Hereditary Master Karigar Zardozi
            </h4>
            <p className="text-[11px] text-gray-400 font-light leading-snug">
              Hand-guided antique gold wire, dabka, pearl, and delicate resham embroidery.
            </p>
          </div>
        </div>

        {/* Pillar 3 */}
        <div className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/10 hover:border-[#c5a880]/30 transition-colors">
          <div className="w-8 h-8 rounded-lg bg-[#251f19] border border-[#c5a880]/40 flex items-center justify-center shrink-0 text-[#c5a880]">
            <HeartHandshake className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-white tracking-wide">
              Bespoke Made-to-Measure Fit
            </h4>
            <p className="text-[11px] text-gray-400 font-light leading-snug">
              Individually hand-tailored to your measurements with dedicated stylist guidance.
            </p>
          </div>
        </div>
      </div>

      {/* ================= ACTIVE PREVIEW BADGE & BIG CTA BUTTON ================= */}
      <div className="space-y-3 pt-2 border-t border-white/10 relative z-10">
        <div className="flex items-center justify-between text-[11px] text-gray-400 px-1">
          <span className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full border border-white/20"
              style={{ backgroundColor: currentColor.hex }}
            />
            <span className="text-white font-medium">{currentStyle.name}</span>
            <span>&bull;</span>
            <span className="text-[#c5a880]">{currentColor.name}</span>
          </span>
          <span className="text-[10px] text-gray-400 font-mono">{currentFabric.name}</span>
        </div>

        {/* Primary Action Button: "Design The Dress" */}
        <button
          onClick={onStartDesigning}
          className="w-full py-3.5 px-5 rounded-xl font-serif text-sm tracking-widest uppercase font-semibold transition-all duration-300 flex items-center justify-center gap-2.5 shadow-xl cursor-pointer bg-gradient-to-r from-[#c5a880] via-[#ebdcc6] to-[#c5a880] text-[#12100e] hover:brightness-105 hover:shadow-[#c5a880]/20 active:scale-[0.99] border border-[#f0e4cf]"
        >
          <Scissors className="w-4 h-4 text-[#12100e]" />
          <span>Design The Dress</span>
          <ArrowRight className="w-4 h-4 text-[#12100e] ml-1" />
        </button>
      </div>
    </div>
  );
};

