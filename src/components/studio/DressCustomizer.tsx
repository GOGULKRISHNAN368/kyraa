import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { NecklineId, SleevesId, SkirtId, DressDesignState } from './types';
import { NECKLINES, SLEEVES, SKIRTS } from './data';

interface DressCustomizerProps {
  design: DressDesignState;
  onUpdateNeckline: (id: NecklineId) => void;
  onUpdateSleeves: (id: SleevesId) => void;
  onUpdateSkirt: (id: SkirtId) => void;
}

export const DressCustomizer: React.FC<DressCustomizerProps> = ({
  design,
  onUpdateNeckline,
  onUpdateSleeves,
  onUpdateSkirt
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'neckline' | 'sleeves' | 'skirt'>('neckline');

  const isSuitOrSharara = design.silhouette === 'straight_suit' || design.silhouette === 'sharara';

  return (
    <div className="space-y-2">
      {/* Sub Tabs: Neckline, Sleeves, Skirt */}
      <div className="flex border-b border-white/10 gap-1.5 pb-1.5">
        <button
          onClick={() => setActiveSubTab('neckline')}
          className={`px-2.5 py-1 rounded-md text-[10px] font-semibold uppercase tracking-wider transition-all cursor-pointer ${
            activeSubTab === 'neckline'
              ? 'bg-[#c5a880] text-black shadow-sm'
              : 'text-gray-400 hover:text-white bg-white/5'
          }`}
        >
          Neckline (6)
        </button>

        <button
          onClick={() => setActiveSubTab('sleeves')}
          className={`px-2.5 py-1 rounded-md text-[10px] font-semibold uppercase tracking-wider transition-all cursor-pointer ${
            activeSubTab === 'sleeves'
              ? 'bg-[#c5a880] text-black shadow-sm'
              : 'text-gray-400 hover:text-white bg-white/5'
          }`}
        >
          Sleeves (6)
        </button>

        {!isSuitOrSharara && (
          <button
            onClick={() => setActiveSubTab('skirt')}
            className={`px-2.5 py-1 rounded-md text-[10px] font-semibold uppercase tracking-wider transition-all cursor-pointer ${
              activeSubTab === 'skirt'
                ? 'bg-[#c5a880] text-black shadow-sm'
                : 'text-gray-400 hover:text-white bg-white/5'
            }`}
          >
            Skirt (5)
          </button>
        )}
      </div>

      {/* 1. Necklines */}
      {activeSubTab === 'neckline' && (
        <div className="grid grid-cols-2 gap-1.5">
          {NECKLINES.map((item) => {
            const isSelected = design.neckline === item.id;
            return (
              <div
                key={item.id}
                onClick={() => onUpdateNeckline(item.id)}
                className={`p-2 rounded-lg border transition-all cursor-pointer flex items-center justify-between gap-1 ${
                  isSelected
                    ? 'border-[#c5a880] bg-[#221e1a] shadow-sm ring-1 ring-[#c5a880]'
                    : 'border-white/10 bg-[#161412] hover:border-white/20 hover:bg-[#1a1714]'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-medium text-white truncate">
                    {item.name}
                  </div>
                  <div className="text-[9px] text-[#c5a880] font-light truncate mt-0.5">
                    {item.desc}
                  </div>
                </div>
                <div
                  className={`w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 ${
                    isSelected ? 'bg-[#c5a880] text-[#12100e]' : 'border border-white/20'
                  }`}
                >
                  {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 2. Sleeves */}
      {activeSubTab === 'sleeves' && (
        <div className="grid grid-cols-2 gap-1.5">
          {SLEEVES.map((item) => {
            const isSelected = design.sleeves === item.id;
            return (
              <div
                key={item.id}
                onClick={() => onUpdateSleeves(item.id)}
                className={`p-2 rounded-lg border transition-all cursor-pointer flex items-center justify-between gap-1 ${
                  isSelected
                    ? 'border-[#c5a880] bg-[#221e1a] shadow-sm ring-1 ring-[#c5a880]'
                    : 'border-white/10 bg-[#161412] hover:border-white/20 hover:bg-[#1a1714]'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-medium text-white truncate">
                    {item.name}
                  </div>
                  <div className="text-[9px] text-[#c5a880] font-light truncate mt-0.5">
                    {item.desc}
                  </div>
                </div>
                <div
                  className={`w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 ${
                    isSelected ? 'bg-[#c5a880] text-[#12100e]' : 'border border-white/20'
                  }`}
                >
                  {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 3. Skirts */}
      {activeSubTab === 'skirt' && !isSuitOrSharara && (
        <div className="grid grid-cols-2 gap-1.5">
          {SKIRTS.map((item) => {
            const isSelected = design.skirt === item.id;
            return (
              <div
                key={item.id}
                onClick={() => onUpdateSkirt(item.id)}
                className={`p-2 rounded-lg border transition-all cursor-pointer flex items-center justify-between gap-1 ${
                  isSelected
                    ? 'border-[#c5a880] bg-[#221e1a] shadow-sm ring-1 ring-[#c5a880]'
                    : 'border-white/10 bg-[#161412] hover:border-white/20 hover:bg-[#1a1714]'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-medium text-white truncate">
                    {item.name}
                  </div>
                  <div className="text-[9px] text-[#c5a880] font-light truncate mt-0.5">
                    {item.desc}
                  </div>
                </div>
                <div
                  className={`w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 ${
                    isSelected ? 'bg-[#c5a880] text-[#12100e]' : 'border border-white/20'
                  }`}
                >
                  {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
