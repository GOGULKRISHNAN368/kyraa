import React from 'react';
import { Check } from 'lucide-react';
import { SilhouetteId } from './types';
import { SILHOUETTES } from './data';

interface SilhouetteSelectorProps {
  selectedSilhouette: SilhouetteId;
  onSelectSilhouette: (id: SilhouetteId) => void;
}

export const SilhouetteSelector: React.FC<SilhouetteSelectorProps> = ({
  selectedSilhouette,
  onSelectSilhouette
}) => {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="font-serif text-sm text-white font-normal">Choose Silhouette</h3>
        <span className="text-[10px] text-gray-400">7 Foundation Cuts</span>
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        {SILHOUETTES.map((sil) => {
          const isSelected = selectedSilhouette === sil.id;

          return (
            <div
              key={sil.id}
              onClick={() => onSelectSilhouette(sil.id)}
              className={`p-2 rounded-lg border transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'border-[#c5a880] bg-[#221e1a] shadow-sm ring-1 ring-[#c5a880]'
                  : 'border-white/10 bg-[#161412] hover:border-white/20 hover:bg-[#1a1714]'
              }`}
            >
              <div className="flex items-start justify-between gap-1">
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-medium text-white tracking-wide truncate">
                    {sil.name}
                  </div>
                  <div className="text-[9px] text-[#c5a880] font-light truncate mt-0.5">
                    {sil.tagline}
                  </div>
                </div>

                <div
                  className={`w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                    isSelected
                      ? 'bg-[#c5a880] text-[#12100e]'
                      : 'border border-white/20'
                  }`}
                >
                  {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
