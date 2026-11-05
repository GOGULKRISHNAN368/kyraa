import React from 'react';

export interface CustomerReview {
  name: string;
  title: string;
  quote: string;
  href?: string;
  rating?: number;
}

const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    name: 'Deborah',
    title: 'Fabulous clothes and great service',
    quote:
      'Long term customer of Kryaa here and have always had the best experience with them. Amazing selection of outfits and great service.',
    href: 'https://www.trustpilot.com/'
  },
  {
    name: 'Ammarah',
    title: 'Beautiful bangles received before time',
    quote:
      'Beautiful bangles received before time. Highly recommended retailer Kryaa Style',
    href: 'https://www.trustpilot.com/'
  },
  {
    name: 'A Pkm',
    title: 'My experience with Kryaa fashions are...',
    quote:
      'My experience with Kryaa fashions are really good. I got two Anarkalis and they are so pretty and good in quality. Also fits perfectly. ❤️',
    href: 'https://www.trustpilot.com/'
  },
  {
    name: 'Stef',
    title: 'Exactly as pictured. Very happy!',
    quote:
      "Ordered my child's outfit for a wedding. The item arrived looking exactly like the photos. The fabric is so soft, the embroidery is lovely, and the colors exactly what I was looking for. I'm ordering from Australia and the product arrived at my doorstep in exactly 3 weeks.",
    href: 'https://www.trustpilot.com/'
  },
  {
    name: 'Rashmi Khanal',
    title: "Kryaa doesn't disappoint again",
    quote: 'Excellent service, timely delivery!! Love them.',
    href: 'https://www.trustpilot.com/'
  },
  {
    name: 'Pooja Patel',
    title: 'Flawless Bridal Tailoring & Royal Silk',
    quote:
      'Kryaa made my bridal shopping seamless from London! Customer service was outstanding and the customized outfit arrived impeccably packaged and tailored to perfection.',
    href: 'https://www.trustpilot.com/'
  },
  {
    name: 'Simran Kaur',
    title: 'Exceptional Quality & Finish',
    quote:
      'The fit, authentic handloom fabric, and finish exceeded all expectations. Will definitely order again for upcoming family celebrations.',
    href: 'https://www.trustpilot.com/'
  }
];

export const ReviewsSection: React.FC = () => {
  // Duplicate reviews array to create seamless infinite loop
  const duplicatedReviews = [...CUSTOMER_REVIEWS, ...CUSTOMER_REVIEWS];

  return (
    <section className="py-8 lg:py-14 bg-white" aria-labelledby="reviews-title">
      <div className="wrapperContainer">
        {/* Main Grid: Left Visual Panel (~38%) + Right Auto-Scrolling Reviews Marquee (~62%) */}
        <div className="grid grid-cols-1 lg:grid-cols-[38%_62%] rounded-2xl overflow-hidden border border-[#eee4dc] shadow-sm bg-[#fff6f0]">
          
          {/* ================= LEFT VISUAL BANNER ================= */}
          <div className="relative min-h-[220px] sm:min-h-[280px] lg:min-h-[380px] overflow-hidden bg-[#231f20] flex items-center justify-center">
            {/* Background Image */}
            <img
              src="/images/reviews/review-image.png"
              alt="Women wearing embroidered ethnic outfits"
              className="absolute inset-0 w-full h-full object-cover object-top filter brightness-95"
              loading="lazy"
            />

            {/* Gradient Overlay for Readability */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/25 to-black/35 pointer-events-none" />

            {/* Typography Overlay */}
            <div className="relative z-10 text-center px-6 py-8">
              <h2
                id="reviews-title"
                className="font-serif text-3xl sm:text-4xl lg:text-[44px] text-white font-normal leading-[1.08] tracking-tight drop-shadow-md"
              >
                Over 5,000+
                <br />
                <span className="italic text-[#f4e8d3]">5-star</span>
                <br />
                reviews
              </h2>

              {/* Decorative Line with Gold Dot Accent */}
              <div className="flex items-center justify-center gap-2 mt-3.5 w-28 mx-auto">
                <div className="h-[1px] bg-white/40 flex-1" />
                <div className="w-1.5 h-1.5 rounded-full bg-[#c5a880] shadow-sm" />
                <div className="h-[1px] bg-white/40 flex-1" />
              </div>
            </div>
          </div>

          {/* ================= RIGHT AUTO-SCROLLING REVIEWS MARQUEE ================= */}
          <div className="relative flex items-center overflow-hidden py-6 lg:py-8 px-2 sm:px-4 bg-[#fff6f0]">
            {/* Left & Right Soft Fade Gradients for Seamless Scrolling Look */}
            <div className="absolute top-0 bottom-0 left-0 w-8 sm:w-14 bg-gradient-to-r from-[#fff6f0] to-transparent z-10 pointer-events-none" />
            <div className="absolute top-0 bottom-0 right-0 w-8 sm:w-14 bg-gradient-to-l from-[#fff6f0] to-transparent z-10 pointer-events-none" />

            {/* Infinite Marquee Track: Moves Automatically from Right to Left */}
            <div
              className="reviews-marquee-track gap-4 sm:gap-5 py-2 px-3"
              aria-label="Customer reviews scrolling automatically from right to left"
            >
              {duplicatedReviews.map((rev, index) => (
                <a
                  key={`${rev.name}-${index}`}
                  href={rev.href || '#'}
                  target="_blank"
                  rel="noreferrer"
                  className="w-[270px] sm:w-[310px] h-[250px] sm:h-[270px] bg-white rounded-2xl p-5 sm:p-6 shadow-[0_4px_20px_rgba(40,20,10,0.06)] hover:shadow-[0_8px_30px_rgba(40,20,10,0.12)] border border-[#f0e6dc] transition-all flex flex-col justify-between shrink-0 group text-left cursor-pointer"
                >
                  <div>
                    {/* 5 Gold Stars */}
                    <div
                      className="text-[#d4af37] text-sm tracking-widest mb-2.5 font-sans"
                      aria-label="5 out of 5 stars"
                    >
                      ★★★★★
                    </div>

                    {/* Reviewer Name */}
                    <h3 className="font-semibold text-gray-900 text-sm tracking-wide">
                      {rev.name}
                    </h3>

                    {/* Review Title */}
                    <h4 className="font-semibold text-gray-800 text-xs sm:text-[13px] mt-1 mb-2 leading-snug line-clamp-2 group-hover:text-[#b38e5d] transition-colors">
                      {rev.title}
                    </h4>

                    {/* Review Quote Body */}
                    <p className="text-xs text-gray-600 font-light leading-relaxed line-clamp-4">
                      {rev.quote}
                    </p>
                  </div>

                  {/* Micro Verified Stamp */}
                  <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400">
                    <span className="flex items-center gap-1 text-emerald-700 font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                      Verified Order
                    </span>
                    <span className="text-gray-400 text-[10px]">Trustpilot</span>
                  </div>
                </a>
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
