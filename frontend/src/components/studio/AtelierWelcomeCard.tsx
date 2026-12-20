import React from 'react';
import {
  Sparkles,
  Scissors,
  Layers,
  HeartHandshake,
  ArrowRight,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { CoutureDesignState } from './types';
import { DRESS_STYLES, FABRICS, COLORS, EMBROIDERIES } from './data';

interface AtelierWelcomeCardProps {
  design: CoutureDesignState;
  onStartDesigning?: () => void;
}

export const AtelierWelcomeCard: React.FC<AtelierWelcomeCardProps> = ({ design }) => {
  const currentStyle = DRESS_STYLES.find((s) => s.id === design.style) || DRESS_STYLES[0];
  const currentFabric = FABRICS.find((f) => f.id === design.fabric) || FABRICS[0];
  const currentColor = COLORS.find((c) => c.id === design.color) || COLORS[0];
  const currentEmbroidery = EMBROIDERIES.find((e) => e.id === design.embroidery) || EMBROIDERIES[0];

  return (
    <div className="flex flex-col h-full bg-[#12100e] border border-[#c5a880]/30 rounded-xl sm:rounded-2xl p-4 sm:p-5 shadow-2xl justify-between relative overflow-hidden">
      {/* Decorative Atelier Ambient Light Accents */}
      <div className="absolute top-0 right-0 w-44 h-44 bg-radial from-[#c5a880]/15 via-transparent to-transparent pointer-events-none" />
      <div className="absolute -bottom-10 -left-10 w-44 h-44 bg-radial from-[#c5a880]/10 via-transparent to-transparent pointer-events-none" />

      {/* ================= 1. HEADER ================= */}
      <div className="space-y-1.5 relative z-10 shrink-0">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#241f1a] border border-[#c5a880]/40 text-[#d8c3a5] text-[10px] uppercase tracking-widest font-semibold shadow-sm">
          <Sparkles className="w-3 h-3 text-[#c5a880]" />
          <span>Kyraa Bespoke Atelier</span>
        </div>

        <h3 className="font-serif text-2xl sm:text-3xl text-white font-normal leading-tight">
          Design The <span className="text-[#c5a880] italic">Dress</span>
        </h3>

        <p className="text-xs text-gray-300 font-light leading-relaxed">
          Craft your one-of-a-kind couture silhouette from unstitched heritage fabrics. Customize luxurious silken weaves, royal hues, and hand-embroidered zardozi on our interactive 3D model.
        </p>
      </div>

      {/* ================= 2. BESPOKE 4-STEP ROADMAP ================= */}
      <div className="p-2.5 rounded-xl bg-black/40 border border-[#c5a880]/20 relative z-10 shrink-0">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-[#c5a880] font-semibold mb-2 px-0.5">
          <span>Artisan Customization Journey</span>
          <span className="text-gray-400 font-mono">4 Steps</span>
        </div>
        <div className="grid grid-cols-4 gap-1.5 text-center">
          <div className="p-1.5 rounded-lg bg-[#1a1714] border border-white/5 flex flex-col items-center">
            <span className="text-[9px] font-mono text-[#c5a880] font-bold">01</span>
            <span className="text-[10px] text-white font-medium mt-0.5 leading-tight">Silhouette</span>
          </div>
          <div className="p-1.5 rounded-lg bg-[#1a1714] border border-white/5 flex flex-col items-center">
            <span className="text-[9px] font-mono text-[#c5a880] font-bold">02</span>
            <span className="text-[10px] text-white font-medium mt-0.5 leading-tight">Handloom</span>
          </div>
          <div className="p-1.5 rounded-lg bg-[#1a1714] border border-white/5 flex flex-col items-center">
            <span className="text-[9px] font-mono text-[#c5a880] font-bold">03</span>
            <span className="text-[10px] text-white font-medium mt-0.5 leading-tight">Royal Hue</span>
          </div>
          <div className="p-1.5 rounded-lg bg-[#1a1714] border border-white/5 flex flex-col items-center">
            <span className="text-[9px] font-mono text-[#c5a880] font-bold">04</span>
            <span className="text-[10px] text-white font-medium mt-0.5 leading-tight">Zardozi</span>
          </div>
        </div>
      </div>

      {/* ================= 3. HERITAGE CRAFT PILLARS ================= */}
      <div className="space-y-2 relative z-10 shrink-0">
        {/* Pillar 1 */}
        <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#161412] border border-white/10 hover:border-[#c5a880]/40 transition-colors">
          <div className="w-7 h-7 rounded-lg bg-[#251f19] border border-[#c5a880]/40 flex items-center justify-center shrink-0 text-[#c5a880]">
            <Layers className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <h4 className="text-xs font-semibold text-white tracking-wide">
              100% Authentic Handloom Silks
            </h4>
            <p className="text-[11px] text-gray-400 font-light leading-snug truncate sm:whitespace-normal">
              Certified Pure Raw Silk, Banarasi Katan brocade, and glass organza.
            </p>
          </div>
        </div>

        {/* Pillar 2 */}
        <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#161412] border border-white/10 hover:border-[#c5a880]/40 transition-colors">
          <div className="w-7 h-7 rounded-lg bg-[#251f19] border border-[#c5a880]/40 flex items-center justify-center shrink-0 text-[#c5a880]">
            <Scissors className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <h4 className="text-xs font-semibold text-white tracking-wide">
              Hereditary Master Karigar Zardozi
            </h4>
            <p className="text-[11px] text-gray-400 font-light leading-snug truncate sm:whitespace-normal">
              Hand-guided antique gold wire, dabka, pearl, and delicate resham embroidery.
            </p>
          </div>
        </div>

        {/* Pillar 3 */}
        <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#161412] border border-white/10 hover:border-[#c5a880]/40 transition-colors">
          <div className="w-7 h-7 rounded-lg bg-[#251f19] border border-[#c5a880]/40 flex items-center justify-center shrink-0 text-[#c5a880]">
            <HeartHandshake className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <h4 className="text-xs font-semibold text-white tracking-wide">
              Bespoke Made-to-Measure Fit
            </h4>
            <p className="text-[11px] text-gray-400 font-light leading-snug truncate sm:whitespace-normal">
              Individually hand-tailored to your measurements with dedicated stylist guidance.
            </p>
          </div>
        </div>
      </div>

      {/* ================= 4. ACTIVE 3D PREVIEW SUMMARY & CTA ================= */}
      <div className="space-y-2.5 pt-2 border-t border-white/10 relative z-10 shrink-0">
        {/* Active Preset Pill */}
        <div className="flex items-center justify-between text-[11px] px-3 py-1.5 rounded-lg bg-[#1a1714] border border-[#c5a880]/20">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-3 h-3 rounded-full border border-white/30 shrink-0"
              style={{ backgroundColor: currentColor.hex }}
            />
            <span className="text-white font-medium truncate">{currentStyle.name}</span>
            <span className="text-gray-500">&bull;</span>
            <span className="text-[#c5a880] truncate">{currentColor.name}</span>
          </div>
          <span className="text-[10px] text-gray-400 font-mono shrink-0 ml-2">{currentFabric.name}</span>
        </div>

        {/* Primary Action Button: "Design The Dress" (kept visible & styled, intentionally inactive) */}
        <button
          type="button"
          aria-disabled="true"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          className="w-full py-3 px-5 rounded-xl font-serif text-xs sm:text-sm tracking-widest uppercase font-semibold transition-all duration-300 flex items-center justify-center gap-2.5 shadow-xl cursor-pointer bg-gradient-to-r from-[#c5a880] via-[#ebdcc6] to-[#c5a880] text-[#12100e] hover:brightness-105 hover:shadow-[#c5a880]/20 active:scale-[0.99] border border-[#f0e4cf]"
        >
          <Scissors className="w-4 h-4 text-[#12100e]" />
          <span>Design The Dress</span>
          <ArrowRight className="w-4 h-4 text-[#12100e] ml-1" />
        </button>

        {/* Micro Subtext */}
        <div className="flex items-center justify-center gap-1.5 text-[10px] text-gray-400 text-center">
          <CheckCircle2 className="w-3 h-3 text-[#c5a880]" />
          <span>Click to customize silhouette, fabrics &amp; royal hues live in 3D</span>
        </div>
      </div>
    </div>
  );
};
