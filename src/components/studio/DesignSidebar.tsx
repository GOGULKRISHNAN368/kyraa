import React from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { StudioStep, DressDesignState } from './types';
import { FabricSelector } from './FabricSelector';
import { SilhouetteSelector } from './SilhouetteSelector';
import { DressCustomizer } from './DressCustomizer';
import { EmbroiderySelector } from './EmbroiderySelector';
import { ColourPalette } from './ColourPalette';
import { DesignSummary } from './DesignSummary';

interface DesignSidebarProps {
  currentStep: StudioStep;
  setStep: (step: StudioStep) => void;
  design: DressDesignState;
  updateDesign: (updates: Partial<DressDesignState>) => void;
  onReset: () => void;
}

const STEP_LABELS = [
  { step: 1, title: 'Fabric' },
  { step: 2, title: 'Silhouette' },
  { step: 3, title: 'Customizer' },
  { step: 4, title: 'Embroidery' },
  { step: 5, title: 'Colours' },
  { step: 6, title: 'Review' }
];

export const DesignSidebar: React.FC<DesignSidebarProps> = ({
  currentStep,
  setStep,
  design,
  updateDesign,
  onReset
}) => {
  const handlePrev = () => {
    if (currentStep > 1) {
      setStep((currentStep - 1) as StudioStep);
    }
  };

  const handleNext = () => {
    if (currentStep < 6) {
      setStep((currentStep + 1) as StudioStep);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#12100e] border border-white/10 rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-xl justify-between">

      {/* ================= STEP NAVIGATION HEADER ================= */}
      <div className="pb-2.5 border-b border-white/10 shrink-0">

        {/* Title & Reset */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#c5a880]" />
            <span className="text-[10px] font-semibold uppercase tracking-widest text-[#d8c3a5]">
              Atelier Configurator
            </span>
          </div>

          <button
            onClick={onReset}
            title="Reset design"
            className="flex items-center gap-1 text-[10px] text-gray-400 hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="w-2.5 h-2.5" />
            <span>Reset</span>
          </button>
        </div>

        {/* 6 Steps Progression Pills */}
        <div className="grid grid-cols-6 gap-1">
          {STEP_LABELS.map((item) => {
            const isCompleted = currentStep > item.step;
            const isCurrent = currentStep === item.step;

            return (
              <button
                key={item.step}
                onClick={() => setStep(item.step as StudioStep)}
                className={`py-1 px-0.5 rounded-md text-center transition-all cursor-pointer flex flex-col items-center ${
                  isCurrent
                    ? 'bg-[#c5a880] text-[#12100e] font-bold shadow-sm'
                    : isCompleted
                      ? 'bg-[#221e1a] text-[#c5a880] hover:bg-[#2c2621]'
                      : 'bg-white/5 text-gray-500 hover:text-gray-300 hover:bg-white/10'
                }`}
              >
                <span className="text-[9px] font-mono leading-none">0{item.step}</span>
                <span className="text-[8px] uppercase tracking-wider truncate w-full mt-0.5 hidden xs:block">
                  {item.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-white/10 h-0.5 rounded-full overflow-hidden mt-2">
          <div
            className="h-full bg-gradient-to-r from-[#c5a880] to-[#e6d5b8] transition-all duration-300 ease-out"
            style={{ width: `${(currentStep / 6) * 100}%` }}
          />
        </div>
      </div>

      {/* ================= STEP CONTENT AREA (SCROLLABLE & COMPACT) ================= */}
      <div className="flex-1 overflow-y-auto max-h-[290px] sm:max-h-[350px] lg:max-h-[400px] my-2 pr-1 custom-studio-scroll">
        {currentStep === 1 && (
          <FabricSelector
            selectedFabric={design.fabric}
            onSelectFabric={(fabric) => updateDesign({ fabric })}
          />
        )}

        {currentStep === 2 && (
          <SilhouetteSelector
            selectedSilhouette={design.silhouette}
            onSelectSilhouette={(silhouette) => updateDesign({ silhouette })}
          />
        )}

        {currentStep === 3 && (
          <DressCustomizer
            design={design}
            onUpdateNeckline={(neckline) => updateDesign({ neckline })}
            onUpdateSleeves={(sleeves) => updateDesign({ sleeves })}
            onUpdateSkirt={(skirt) => updateDesign({ skirt })}
          />
        )}

        {currentStep === 4 && (
          <EmbroiderySelector
            selectedEmbroidery={design.embroidery}
            onSelectEmbroidery={(embroidery) => updateDesign({ embroidery })}
          />
        )}

        {currentStep === 5 && (
          <ColourPalette
            primaryColor={design.primaryColor}
            accentColor={design.accentColor}
            onUpdatePrimaryColor={(primaryColor) => updateDesign({ primaryColor })}
            onUpdateAccentColor={(accentColor) => updateDesign({ accentColor })}
          />
        )}

        {currentStep === 6 && (
          <DesignSummary
            design={design}
            onEditStep={(step) => setStep(step)}
          />
        )}
      </div>

      {/* ================= BOTTOM ACTION BAR ================= */}
      <div className="pt-2.5 border-t border-white/10 flex items-center justify-between gap-2 shrink-0">
        <button
          onClick={handlePrev}
          disabled={currentStep === 1}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            currentStep === 1
              ? 'opacity-30 cursor-not-allowed text-gray-500'
              : 'text-gray-300 hover:text-white hover:bg-white/10 cursor-pointer'
          }`}
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>Back</span>
        </button>

        <div className="text-[10px] text-gray-400 font-mono">
          Step {currentStep} / 6
        </div>

        {currentStep < 6 ? (
          <button
            onClick={handleNext}
            className="flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#c5a880] hover:bg-[#d8c3a5] text-black text-xs font-semibold tracking-wide transition-all shadow-md cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button
            onClick={() => setStep(1)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#c5a880]/40 text-[#c5a880] hover:bg-[#c5a880]/10 text-xs font-medium transition-all cursor-pointer"
          >
            <span>Start Over</span>
          </button>
        )}
      </div>

    </div>
  );
};
