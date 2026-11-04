import React from 'react';
import { Check, Pipette } from 'lucide-react';
import { COUTURE_PALETTE, ACCENT_PALETTE } from './data';

interface ColourPaletteProps {
  primaryColor: string;
  accentColor: string;
  onUpdatePrimaryColor?: (hex: string) => void;
  onUpdateAccentColor?: (hex: string) => void;
  onSelectPrimaryColor?: (hex: string) => void;
  onSelectAccentColor?: (hex: string) => void;
}

export const ColourPalette: React.FC<ColourPaletteProps> = ({
  primaryColor,
  accentColor,
  onUpdatePrimaryColor,
  onUpdateAccentColor,
  onSelectPrimaryColor,
  onSelectAccentColor
}) => {
  const setPrimary = (hex: string) => {
    if (onUpdatePrimaryColor) onUpdatePrimaryColor(hex);
    if (onSelectPrimaryColor) onSelectPrimaryColor(hex);
  };

  const setAccent = (hex: string) => {
    if (onUpdateAccentColor) onUpdateAccentColor(hex);
    if (onSelectAccentColor) onSelectAccentColor(hex);
  };

  return (
    <div className="space-y-3">
      {/* 1. Primary Fabric Colour */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-300">
            Fabric Dye
          </label>
          <div className="flex items-center gap-1.5">
            <span
              className="w-3 h-3 rounded-full border border-white/20"
              style={{ backgroundColor: primaryColor }}
            />
            <span className="text-[10px] text-gray-400 font-mono uppercase">{primaryColor}</span>
          </div>
        </div>

        {/* Preset Colour Grid (6 columns) */}
        <div className="grid grid-cols-6 gap-1.5">
          {COUTURE_PALETTE.map((c) => {
            const isSelected = primaryColor.toLowerCase() === c.hex.toLowerCase();

            return (
              <button
                key={c.hex}
                onClick={() => setPrimary(c.hex)}
                title={c.name}
                className={`group relative aspect-square rounded-lg flex items-center justify-center transition-all cursor-pointer border ${
                  isSelected
                    ? 'border-white scale-105 shadow-md ring-1 ring-[#c5a880]'
                    : 'border-white/15 hover:border-white/40'
                }`}
                style={{ backgroundColor: c.hex }}
              >
                {isSelected && (
                  <Check
                    className={`w-3 h-3 stroke-[3] ${
                      c.hex === '#f2e8dc' || c.hex === '#e3a8b4' ? 'text-black' : 'text-white'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Compact Custom Color Input */}
        <div className="mt-2 flex items-center gap-2 p-1.5 rounded-lg bg-[#161412] border border-white/10">
          <Pipette className="w-3.5 h-3.5 text-[#c5a880] shrink-0" />
          <span className="text-[10px] text-gray-400">Custom Dye:</span>
          <div className="flex items-center gap-1.5 ml-auto">
            <input
              type="color"
              value={primaryColor}
              onChange={(e) => setPrimary(e.target.value)}
              className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent p-0"
              title="Pick custom dye"
            />
            <input
              type="text"
              value={primaryColor}
              onChange={(e) => setPrimary(e.target.value)}
              className="w-16 px-1.5 py-0.5 rounded bg-black/50 border border-white/15 text-[10px] font-mono text-white uppercase text-center"
            />
          </div>
        </div>
      </div>

      {/* 2. Metallic Accent Tone */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-300">
            Zari &amp; Metallic Accent
          </label>
          <span className="text-[10px] text-gray-400 font-mono uppercase">{accentColor}</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
          {ACCENT_PALETTE.map((acc) => {
            const isSelected = accentColor.toLowerCase() === acc.hex.toLowerCase();

            return (
              <button
                key={acc.hex}
                onClick={() => setAccent(acc.hex)}
                className={`p-1.5 rounded-lg border text-left transition-all flex items-center gap-2 cursor-pointer ${
                  isSelected
                    ? 'border-[#c5a880] bg-[#221e1a] ring-1 ring-[#c5a880]'
                    : 'border-white/10 bg-[#161412] hover:border-white/20'
                }`}
              >
                <span
                  className="w-3.5 h-3.5 rounded-full border border-white/30 shrink-0"
                  style={{ backgroundColor: acc.hex }}
                />
                <span className="text-[10px] text-gray-200 truncate">{acc.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
