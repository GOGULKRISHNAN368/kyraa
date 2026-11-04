import React from 'react';
import { Check } from 'lucide-react';
import { FabricId } from './types';
import { FABRICS } from './data';

interface FabricSelectorProps {
  selectedFabric: FabricId;
  onSelectFabric: (id: FabricId) => void;
}

export const FabricSelector: React.FC<FabricSelectorProps> = ({
  selectedFabric,
  onSelectFabric
}) => {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="font-serif text-sm text-white font-normal">Choose Unstitched Fabric</h3>
        <span className="text-[10px] text-gray-400">8 Handloom Options</span>
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        {FABRICS.map((fabric) => {
          const isSelected = selectedFabric === fabric.id;

          return (
            <div
              key={fabric.id}
              onClick={() => onSelectFabric(fabric.id)}
              className={`p-2 rounded-lg border transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'border-[#c5a880] bg-[#221e1a] shadow-sm ring-1 ring-[#c5a880]'
                  : 'border-white/10 bg-[#161412] hover:border-white/20 hover:bg-[#1a1714]'
              }`}
            >
              <div className="flex items-start justify-between gap-1">
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-medium text-white tracking-wide truncate flex items-center gap-1">
                    <span className="truncate">{fabric.name}</span>
                    {fabric.transparent && (
                      <span className="text-[8px] px-1 py-0.2 rounded bg-white/10 text-gray-300 uppercase shrink-0">
                        Sheer
                      </span>
                    )}
                  </div>
                  <div className="text-[9px] text-[#c5a880] font-light truncate mt-0.5">
                    {fabric.subtitle}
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
