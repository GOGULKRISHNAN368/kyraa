import React, { useState, useEffect, useRef } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Sparkles, Eye, Maximize2 } from 'lucide-react';
import { ViewAngle, DressStyleId, ColorId } from './types';
import { getCoutureImage, ALL_STUDIO_IMAGES } from './data';

interface AvatarImagePreviewProps {
  style: DressStyleId;
  color: ColorId;
  viewAngle: ViewAngle;
  onUpdateViewAngle: (angle: ViewAngle) => void;
}

export const AvatarImagePreview: React.FC<AvatarImagePreviewProps> = ({
  style,
  color,
  viewAngle,
  onUpdateViewAngle
}) => {
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const dragStart = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Current target image URL
  const currentImageUrl = getCoutureImage(style, color, viewAngle);

  // Crossfade state: current primary image and previous image fading out
  const [displayedUrl, setDisplayedUrl] = useState<string>(currentImageUrl);
  const [prevUrl, setPrevUrl] = useState<string | null>(null);
  const [isCrossfading, setIsCrossfading] = useState<boolean>(false);

  // Preload all assets into browser cache on mount
  useEffect(() => {
    ALL_STUDIO_IMAGES.forEach((url) => {
      const img = new Image();
      img.src = url;
    });
  }, []);

  // Smooth crossfade transition when selection changes
  useEffect(() => {
    if (currentImageUrl !== displayedUrl) {
      setPrevUrl(displayedUrl);
      setDisplayedUrl(currentImageUrl);
      setIsCrossfading(true);

      const timer = setTimeout(() => {
        setPrevUrl(null);
        setIsCrossfading(false);
      }, 400);

      return () => clearTimeout(timer);
    }
  }, [currentImageUrl, displayedUrl]);

  // Zoom handlers
  const handleZoomIn = () => {
    setZoomLevel((prev) => Math.min(prev + 0.4, 2.4));
  };

  const handleZoomOut = () => {
    setZoomLevel((prev) => {
      const next = Math.max(prev - 0.4, 1);
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const handleResetZoom = () => {
    setZoomLevel(1);
    setPan({ x: 0, y: 0 });
  };

  // Drag to pan when zoomed
  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoomLevel > 1) {
      setIsDragging(true);
      dragStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && zoomLevel > 1) {
      setPan({
        x: e.clientX - dragStart.current.x,
        y: e.clientY - dragStart.current.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <div
      className="relative w-full h-full min-h-[360px] sm:min-h-[460px] lg:min-h-[600px] rounded-xl sm:rounded-2xl overflow-hidden bg-[#070605] border border-white/10 shadow-2xl flex flex-col justify-between select-none"
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* ================= TOP TOOLBAR ================= */}
      <div className="absolute top-3 inset-x-3 z-30 flex items-center justify-between gap-2 pointer-events-none">
        {/* Model Status Pill */}
        <div className="pointer-events-auto flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/75 backdrop-blur-md border border-[#c5a880]/30 text-[10px] sm:text-[11px] font-medium tracking-wider uppercase text-[#e8d5b5]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#c5a880] animate-pulse" />
          <span className="hidden sm:inline">Meera &bull; South Indian Couture Model</span>
          <span className="sm:hidden">Meera &bull; Couture Model</span>
        </div>

        {/* View Angle Switcher (Front / Side / Back) */}
        <div className="pointer-events-auto flex items-center gap-1 p-0.5 rounded-full bg-black/80 backdrop-blur-md border border-white/15">
          {(['front', 'side', 'back'] as ViewAngle[]).map((angle) => (
            <button
              key={angle}
              onClick={() => onUpdateViewAngle(angle)}
              className={`px-2.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                viewAngle === angle
                  ? 'bg-[#c5a880] text-[#12100e] shadow-sm'
                  : 'text-gray-300 hover:text-white hover:bg-white/10'
              }`}
            >
              {angle}
            </button>
          ))}
        </div>
      </div>

      {/* ================= HERO AVATAR DISPLAY (WITH ZOOM & SMOOTH CROSSFADE) ================= */}
      <div
        className={`relative flex-1 w-full h-full overflow-hidden flex items-center justify-center ${
          zoomLevel > 1 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-default'
        }`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
      >
        {/* Previous Image (Fading out during transition) */}
        {prevUrl && (
          <img
            src={prevUrl}
            alt="Previous Dress View"
            className="absolute inset-0 w-full h-full object-contain object-top sm:object-center pointer-events-none transition-opacity duration-400 ease-in-out"
            style={{
              opacity: isCrossfading ? 0 : 1,
              transform: `scale(${zoomLevel}) translate(${pan.x / zoomLevel}px, ${pan.y / zoomLevel}px)`
            }}
          />
        )}

        {/* Current Active Image (Fading in smoothly) */}
        <img
          src={displayedUrl}
          alt={`Couture Dress ${style} ${color}`}
          className="absolute inset-0 w-full h-full object-contain object-top sm:object-center pointer-events-none transition-opacity duration-400 ease-in-out"
          style={{
            opacity: 1,
            transform: `scale(${zoomLevel}) translate(${pan.x / zoomLevel}px, ${pan.y / zoomLevel}px)`,
            transition: isDragging ? 'none' : 'transform 0.25s ease-out, opacity 0.4s ease-in-out'
          }}
        />

        {/* Subtle Ambient Vignette Overlay */}
        <div className="absolute inset-0 pointer-events-none bg-radial from-transparent via-transparent to-black/40" />
      </div>

      {/* ================= BOTTOM TOOLBAR (ZOOM CONTROLS & HINT) ================= */}
      <div className="absolute bottom-3 inset-x-3 z-30 flex items-center justify-between pointer-events-none">
        {/* Interaction Hint */}
        <div className="flex items-center gap-1.5 text-[9px] sm:text-[10px] text-gray-400 font-light bg-black/65 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10">
          <Sparkles className="w-3 h-3 text-[#c5a880]" />
          <span className="hidden sm:inline">Instant AI Dress Customization &bull; Full-Body Runway View</span>
          <span className="sm:hidden">Instant AI Dress View</span>
        </div>

        {/* Zoom Controls */}
        <div className="pointer-events-auto flex items-center gap-1 bg-black/80 backdrop-blur-md p-1 rounded-full border border-white/15">
          <button
            onClick={handleZoomIn}
            title="Zoom In"
            className="p-1.5 rounded-full text-gray-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>

          <span className="text-[10px] font-mono text-gray-300 px-1">
            {zoomLevel.toFixed(1)}x
          </span>

          <button
            onClick={handleZoomOut}
            title="Zoom Out"
            disabled={zoomLevel <= 1}
            className={`p-1.5 rounded-full transition-colors ${
              zoomLevel <= 1
                ? 'opacity-30 cursor-not-allowed text-gray-600'
                : 'text-gray-300 hover:text-white hover:bg-white/10 cursor-pointer'
            }`}
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleResetZoom}
            title="Reset Zoom"
            className="p-1.5 rounded-full text-gray-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
