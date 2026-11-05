import React, { useState, useRef } from 'react';
import { Sparkles, Scissors, Ruler, Check, MessageCircle, Play, Pause, RefreshCw, ArrowRight } from 'lucide-react';

interface CustomOption {
  id: string;
  name: string;
  price: number;
  desc: string;
  colorHex?: string;
}

const FABRIC_OPTIONS: CustomOption[] = [
  { id: 'silk', name: 'Pure Raw Silk', price: 18500, desc: 'Lustrous, structured handloom silk', colorHex: '#0f5132' },
  { id: 'brocade', name: 'Banarasi Brocade', price: 24000, desc: 'Heritage antique gold zari motifs', colorHex: '#d4af37' },
  { id: 'organza', name: 'French Organza', price: 14500, desc: 'Ethereal, featherlight sheer drape', colorHex: '#bfa2db' },
  { id: 'velvet', name: 'Royal Silk Velvet', price: 21000, desc: 'Rich plush texture with jewel tone sheen', colorHex: '#4a154b' }
];

const SILHOUETTE_OPTIONS: CustomOption[] = [
  { id: 'gown', name: 'Flared Runway Gown', price: 16000, desc: 'Sweeping architectural floor-length train' },
  { id: 'lehenga', name: 'Royal Bridal Lehenga', price: 26000, desc: 'Voluminous 16-kali handcrafted flare' },
  { id: 'anarkali', name: 'Cape Anarkali Set', price: 18000, desc: 'Multi-tiered kalis with sheer trailing cape' },
  { id: 'corset', name: 'Corset Pre-Draped Saree', price: 17500, desc: 'Modern sculpted corset with fluid pleats' }
];

const EMBROIDERY_OPTIONS: CustomOption[] = [
  { id: 'zardozi', name: 'Gold Zardozi & Dabka', price: 22000, desc: 'Handcrafted metallic bullion & French wire' },
  { id: 'pearl', name: 'Pearl & Resham Cutwork', price: 17000, desc: 'Intricate crystal beads & fine silk floss' },
  { id: 'gotta', name: 'Gotta Patti & Mirror-Work', price: 14000, desc: 'Rajasthani ribbon work with reflective accents' },
  { id: 'thread', name: 'Tone-on-Tone Threadwork', price: 9500, desc: 'Subtle monochromatic artisanal stitches' }
];

export const BespokeAtelier: React.FC = () => {
  const [selectedFabric, setSelectedFabric] = useState<CustomOption>(FABRIC_OPTIONS[0]);
  const [selectedSilhouette, setSelectedSilhouette] = useState<CustomOption>(SILHOUETTE_OPTIONS[0]);
  const [selectedEmbroidery, setSelectedEmbroidery] = useState<CustomOption>(EMBROIDERY_OPTIONS[0]);
  const [activeTab, setActiveTab] = useState<'fabric' | 'silhouette' | 'embroidery'>('fabric');
  const [isQuoteSent, setIsQuoteSent] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);

  const videoRef = useRef<HTMLVideoElement>(null);

  // Dynamic Quote Calculation
  const baseCost = 12000; // Pattern making & master tailoring
  const totalQuote = baseCost + selectedFabric.price + selectedSilhouette.price + selectedEmbroidery.price;

  const toggleVideo = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  };

  const whatsappMessage = encodeURIComponent(
    `Hello Kyraa Atelier! I would like to order a bespoke custom dress:\n- Fabric: ${selectedFabric.name}\n- Silhouette: ${selectedSilhouette.name}\n- Embroidery: ${selectedEmbroidery.name}\n- Estimated Quote: ₹${totalQuote.toLocaleString('en-IN')}\nPlease connect me with a Master Couturier.`
  );

  return (
    <section className="py-12 lg:py-20 bg-[#0f0e0d] text-white relative overflow-hidden">
      {/* Decorative Golden Ambient Backdrops */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-[#c5a880]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-[#c5a880]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="wrapperContainer relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* ================= LEFT COLUMN: BESPOKE DESIGN STUDIO ================= */}
          <div className="lg:col-span-7 flex flex-col">
            
            {/* Atelier Crest Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1e1b18] border border-[#c5a880]/40 text-[#d8c3a5] text-[11px] uppercase tracking-widest font-medium w-fit mb-4">
              <Sparkles className="w-3.5 h-3.5 text-[#c5a880]" />
              <span>Kyraa Bespoke Atelier &bull; Made-to-Measure</span>
            </div>

            {/* Headline */}
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal tracking-wide text-white leading-tight">
              Craft Your Couture From <span className="text-[#c5a880] italic">Unstitched Fabrics</span>
            </h2>

            {/* Editorial Poetic Quote */}
            <p className="mt-3 text-sm lg:text-base text-gray-300 font-light leading-relaxed max-w-xl">
              &ldquo;Every drape tells your story. Select pure handloom unstitched silks, sculpt your silhouette, and customize your embroidery&mdash;handcrafted to your exact measurements by master couturiers.&rdquo;
            </p>

            {/* Interactive Customizer Card */}
            <div className="mt-7 bg-[#171513] border border-white/10 rounded-2xl p-5 sm:p-6 shadow-2xl">
              
              {/* Category Selector Tabs */}
              <div className="flex border-b border-white/10 mb-5 gap-2 sm:gap-4 overflow-x-auto scrollbar-none pb-2">
                <button
                  onClick={() => setActiveTab('fabric')}
                  className={`flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold pb-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === 'fabric'
                      ? 'border-[#c5a880] text-[#c5a880]'
                      : 'border-transparent text-gray-400 hover:text-white'
                  }`}
                >
                  <Scissors className="w-3.5 h-3.5" />
                  <span>1. Unstitched Fabric</span>
                </button>

                <button
                  onClick={() => setActiveTab('silhouette')}
                  className={`flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold pb-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === 'silhouette'
                      ? 'border-[#c5a880] text-[#c5a880]'
                      : 'border-transparent text-gray-400 hover:text-white'
                  }`}
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>2. Silhouette</span>
                </button>

                <button
                  onClick={() => setActiveTab('embroidery')}
                  className={`flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold pb-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === 'embroidery'
                      ? 'border-[#c5a880] text-[#c5a880]'
                      : 'border-transparent text-gray-400 hover:text-white'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>3. Artisan Embroidery</span>
                </button>
              </div>

              {/* Tab 1: Unstitched Fabric Options */}
              {activeTab === 'fabric' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {FABRIC_OPTIONS.map((f) => (
                    <div
                      key={f.id}
                      onClick={() => setSelectedFabric(f)}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                        selectedFabric.id === f.id
                          ? 'border-[#c5a880] bg-[#221f1b] shadow-md'
                          : 'border-white/10 bg-[#1a1714] hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="w-4 h-4 rounded-full border border-white/20 shadow-xs"
                          style={{ backgroundColor: f.colorHex }}
                        />
                        <div>
                          <div className="text-xs font-semibold text-white tracking-wide">{f.name}</div>
                          <div className="text-[11px] text-gray-400 font-light mt-0.5">{f.desc}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        {selectedFabric.id === f.id && (
                          <Check className="w-4 h-4 text-[#c5a880] ml-auto mb-0.5" />
                        )}
                        <span className="text-[11px] text-[#c5a880] font-medium">+₹{f.price.toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Tab 2: Silhouette Options */}
              {activeTab === 'silhouette' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {SILHOUETTE_OPTIONS.map((s) => (
                    <div
                      key={s.id}
                      onClick={() => setSelectedSilhouette(s)}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                        selectedSilhouette.id === s.id
                          ? 'border-[#c5a880] bg-[#221f1b] shadow-md'
                          : 'border-white/10 bg-[#1a1714] hover:border-white/25'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-semibold text-white tracking-wide">{s.name}</div>
                        <div className="text-[11px] text-gray-400 font-light mt-0.5">{s.desc}</div>
                      </div>
                      <div className="text-right">
                        {selectedSilhouette.id === s.id && (
                          <Check className="w-4 h-4 text-[#c5a880] ml-auto mb-0.5" />
                        )}
                        <span className="text-[11px] text-[#c5a880] font-medium">+₹{s.price.toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Tab 3: Embroidery Options */}
              {activeTab === 'embroidery' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {EMBROIDERY_OPTIONS.map((e) => (
                    <div
                      key={e.id}
                      onClick={() => setSelectedEmbroidery(e)}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                        selectedEmbroidery.id === e.id
                          ? 'border-[#c5a880] bg-[#221f1b] shadow-md'
                          : 'border-white/10 bg-[#1a1714] hover:border-white/25'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-semibold text-white tracking-wide">{e.name}</div>
                        <div className="text-[11px] text-gray-400 font-light mt-0.5">{e.desc}</div>
                      </div>
                      <div className="text-right">
                        {selectedEmbroidery.id === e.id && (
                          <Check className="w-4 h-4 text-[#c5a880] ml-auto mb-0.5" />
                        )}
                        <span className="text-[11px] text-[#c5a880] font-medium">+₹{e.price.toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Live Quote & Summary Banner */}
              <div className="mt-5 pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-gray-400 font-medium">
                    Estimated Bespoke Quote
                  </div>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-2xl font-serif text-white font-normal">
                      ₹{totalQuote.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[11px] text-[#c5a880] font-light">
                      &bull; Includes Master Pattern &amp; Trial Fitting
                    </span>
                  </div>
                  <div className="text-[10px] text-gray-400 mt-0.5">
                    14&ndash;18 Days Handcrafted Delivery &bull; Doorstep Swatch Kit
                  </div>
                </div>

                {/* WhatsApp & Design CTA */}
                <div className="flex items-center gap-2.5">
                  <a
                    href={`https://wa.me/918754170514?text=${whatsappMessage}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 sm:flex-none px-5 py-2.5 rounded-full bg-[#c5a880] hover:bg-[#b0936b] text-[#12100e] text-xs font-semibold uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-1.5 shadow-lg active:scale-95"
                  >
                    <MessageCircle className="w-4 h-4 fill-current" />
                    <span>Get Custom Quote</span>
                  </a>

                  <button
                    onClick={() => {
                      setSelectedFabric(FABRIC_OPTIONS[0]);
                      setSelectedSilhouette(SILHOUETTE_OPTIONS[0]);
                      setSelectedEmbroidery(EMBROIDERY_OPTIONS[0]);
                      setActiveTab('fabric');
                    }}
                    title="Reset to default"
                    className="p-2.5 rounded-full border border-white/15 hover:border-white/40 text-gray-300 hover:text-white transition-colors"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>

            </div>

            {/* Atelier Trust Footnote */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-6 mt-4 text-[11px] text-gray-400">
              <span className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#c5a880]" />
                100% Handloom Unstitched Cloths
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#c5a880]" />
                Virtual Video Consultation
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#c5a880]" />
                Free Domestic Alterations
              </span>
            </div>

          </div>

          {/* ================= RIGHT COLUMN: LIVE CINEMATIC ATELIER VIDEO ================= */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative w-full max-w-[460px] aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl border border-white/10 group bg-black">
              
              {/* HTML5 Looping Video */}
              <video
                ref={videoRef}
                src="/videos/bespoke_atelier.webm"
                poster="https://res.cloudinary.com/r3jgeild/image/upload/v1793869947/kyraastyle/new_arrivals/devnaagri_dress.jpg"
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover"
              />

              {/* Floating Atelier Live Badge at Top */}
              <div className="absolute top-4 left-4 z-20 flex items-center gap-2 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-[#c5a880]/30 text-[10px] uppercase tracking-widest text-[#e8d5b5] font-semibold pointer-events-none">
                <span className="w-2 h-2 rounded-full bg-[#c5a880] animate-pulse" />
                <span>Atelier Craftsmanship</span>
              </div>

              {/* Play / Pause Toggle Button */}
              <button
                onClick={toggleVideo}
                aria-label={isPlaying ? 'Pause Atelier Video' : 'Play Atelier Video'}
                className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white flex items-center justify-center hover:bg-[#c5a880] hover:text-black transition-all cursor-pointer opacity-80 group-hover:opacity-100"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
              </button>

              {/* Bottom Video Caption Card */}
              <div className="absolute bottom-4 inset-x-4 z-20 p-3.5 rounded-2xl bg-black/60 backdrop-blur-md border border-white/10 flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-[#c5a880] uppercase tracking-wider font-semibold">
                    The Atelier Journey
                  </div>
                  <div className="text-xs text-white font-serif mt-0.5">
                    Unstitched Fabric &rarr; Master Hand Embroidery &rarr; Finished Couture
                  </div>
                </div>
                <a
                  href={`https://wa.me/918754170514?text=${whatsappMessage}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-full bg-white/15 hover:bg-white text-white hover:text-black text-[10px] font-semibold uppercase tracking-wider transition-colors flex items-center gap-1"
                >
                  <span>Design</span>
                  <ArrowRight className="w-3 h-3" />
                </a>
              </div>

              {/* Dark subtle gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />
            </div>

            {/* Video Subtitle Note */}
            <div className="mt-3 text-center text-xs text-gray-400 font-light">
              Crafted in our heritage workshop with over 40+ hours of artisan needlework
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
