import React, { useState } from 'react';
import {
  Sparkles,
  BookmarkCheck,
  MessageCircle,
  Copy,
  Edit2
} from 'lucide-react';
import { DressDesignState, StudioStep } from './types';
import {
  FABRICS,
  SILHOUETTES,
  NECKLINES,
  SLEEVES,
  SKIRTS,
  EMBROIDERIES,
  COUTURE_PALETTE,
  ACCENT_PALETTE
} from './data';

interface DesignSummaryProps {
  design: DressDesignState;
  onEditStep: (step: StudioStep) => void;
}

export const DesignSummary: React.FC<DesignSummaryProps> = ({ design, onEditStep }) => {
  const [isSaved, setIsSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [designId] = useState(() => `KYRAA-BESPOKE-${Math.floor(1000 + Math.random() * 9000)}`);

  const activeFabric = FABRICS.find((f) => f.id === design.fabric) || FABRICS[0];
  const activeSilhouette = SILHOUETTES.find((s) => s.id === design.silhouette) || SILHOUETTES[0];
  const activeNeckline = NECKLINES.find((n) => n.id === design.neckline) || NECKLINES[0];
  const activeSleeves = SLEEVES.find((s) => s.id === design.sleeves) || SLEEVES[0];
  const activeSkirt = SKIRTS.find((sk) => sk.id === design.skirt) || SKIRTS[0];
  const activeEmbroidery = EMBROIDERIES.find((e) => e.id === design.embroidery) || EMBROIDERIES[0];
  const primaryColorName =
    COUTURE_PALETTE.find((c) => c.hex.toLowerCase() === design.primaryColor.toLowerCase())?.name ||
    design.primaryColor.toUpperCase();
  const accentColorName =
    ACCENT_PALETTE.find((c) => c.hex.toLowerCase() === design.accentColor.toLowerCase())?.name ||
    design.accentColor.toUpperCase();

  const handleSaveDesign = () => {
    setIsSaved(true);
    try {
      const savedDesigns = JSON.parse(localStorage.getItem('kyraa_saved_designs') || '[]');
      savedDesigns.push({
        id: designId,
        date: new Date().toISOString(),
        design
      });
      localStorage.setItem('kyraa_saved_designs', JSON.stringify(savedDesigns));
    } catch {
      // safe fallback
    }
  };

  const handleRequestConsultation = () => {
    const text = encodeURIComponent(
      `Hello KYRAA Atelier! I designed my bespoke outfit in the 3D Virtual Fashion Studio.\n\n` +
      `Design Reference: ${designId}\n` +
      `Fabric: ${activeFabric.name}\n` +
      `Silhouette: ${activeSilhouette.name}\n` +
      `Neckline: ${activeNeckline.name}\n` +
      `Sleeves: ${activeSleeves.name}\n` +
      `Skirt: ${activeSkirt.name}\n` +
      `Embroidery: ${activeEmbroidery.name}\n` +
      `Primary Dye: ${primaryColorName} (${design.primaryColor})\n` +
      `Zari Tone: ${accentColorName} (${design.accentColor})\n\n` +
      `I would like to request an atelier consultation with a master couture designer.`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  const copyBlueprint = () => {
    const summary = `${designId} | Fabric: ${activeFabric.name} | Silhouette: ${activeSilhouette.name} | Neckline: ${activeNeckline.name} | Sleeves: ${activeSleeves.name} | Embroidery: ${activeEmbroidery.name} | Color: ${design.primaryColor}`;
    navigator.clipboard?.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const specs = [
    { label: 'Fabric', val: activeFabric.name, step: 1 as StudioStep },
    { label: 'Silhouette', val: activeSilhouette.name, step: 2 as StudioStep },
    { label: 'Neckline', val: activeNeckline.name, step: 3 as StudioStep },
    { label: 'Sleeves', val: activeSleeves.name, step: 3 as StudioStep },
    { label: 'Skirt Style', val: activeSkirt.name, step: 3 as StudioStep },
    { label: 'Embroidery', val: activeEmbroidery.name, step: 4 as StudioStep },
  ];

  return (
    <div className="space-y-2.5">
      {/* Blueprint Header */}
      <div className="p-2.5 rounded-lg bg-[#1a1714] border border-[#c5a880]/30 flex items-center justify-between">
        <div>
          <div className="text-[9px] uppercase tracking-wider text-[#c5a880] font-semibold">
            Bespoke Blueprint
          </div>
          <div className="text-xs font-mono text-white font-medium mt-0.5">
            {designId}
          </div>
        </div>

        <button
          onClick={copyBlueprint}
          className="flex items-center gap-1 text-[10px] text-gray-300 hover:text-white px-2 py-1 rounded bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
        >
          <Copy className="w-3 h-3 text-[#c5a880]" />
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      {/* Blueprint Specification Grid */}
      <div className="grid grid-cols-2 gap-1.5">
        {specs.map((item, idx) => (
          <div
            key={idx}
            className="p-2 rounded-lg bg-[#161412] border border-white/10 flex items-center justify-between gap-1"
          >
            <div className="min-w-0 flex-1">
              <div className="text-[9px] uppercase tracking-wider text-gray-400">
                {item.label}
              </div>
              <div className="text-[11px] font-medium text-white truncate mt-0.5">
                {item.val}
              </div>
            </div>

            <button
              onClick={() => onEditStep(item.step)}
              title={`Edit ${item.label}`}
              className="p-1 rounded text-gray-400 hover:text-[#c5a880] hover:bg-white/5 transition-colors cursor-pointer"
            >
              <Edit2 className="w-2.5 h-2.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Color Swatches */}
      <div className="p-2 rounded-lg bg-[#161412] border border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="text-[9px] uppercase tracking-wider text-gray-400">Dye &amp; Zari:</div>
          <div className="flex items-center gap-1.5">
            <span
              className="w-3.5 h-3.5 rounded-full border border-white/30"
              style={{ backgroundColor: design.primaryColor }}
              title={primaryColorName}
            />
            <span className="text-[10px] text-white truncate">{primaryColorName}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span
              className="w-3.5 h-3.5 rounded-full border border-white/30"
              style={{ backgroundColor: design.accentColor }}
              title={accentColorName}
            />
            <span className="text-[10px] text-white truncate">{accentColorName}</span>
          </div>
        </div>

        <button
          onClick={() => onEditStep(5 as StudioStep)}
          title="Edit Colours"
          className="p-1 rounded text-gray-400 hover:text-[#c5a880] hover:bg-white/5 transition-colors cursor-pointer"
        >
          <Edit2 className="w-2.5 h-2.5" />
        </button>
      </div>

      {/* Action Buttons: Save My Design & Request Consultation */}
      <div className="grid grid-cols-2 gap-2 pt-1">
        <button
          onClick={handleSaveDesign}
          className={`py-2 px-2.5 rounded-lg text-xs font-semibold tracking-wide flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            isSaved
              ? 'bg-emerald-950/80 border border-emerald-500/50 text-emerald-300'
              : 'bg-[#221e1a] hover:bg-[#2c2621] text-[#c5a880] border border-[#c5a880]/35 shadow-sm'
          }`}
        >
          <BookmarkCheck className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{isSaved ? 'Design Saved' : 'Save Design'}</span>
        </button>

        <button
          onClick={handleRequestConsultation}
          className="py-2 px-2.5 rounded-lg bg-gradient-to-r from-[#c5a880] to-[#e6d5b8] hover:from-[#d8c3a5] hover:to-[#f0e4cf] text-black text-xs font-semibold tracking-wide shadow-md flex items-center justify-center gap-1.5 transition-all cursor-pointer"
        >
          <MessageCircle className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Consultation</span>
        </button>
      </div>
    </div>
  );
};
