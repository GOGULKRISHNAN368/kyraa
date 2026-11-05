import React from 'react';
import { InstagramIcon, FacebookIcon, TwitterIcon, YoutubeIcon } from './SocialIcons';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#fbfbfb] border-t border-gray-300 pt-12 pb-8 text-gray-700">
      <div className="wrapperContainer">
        {/* Top Footer: Brand, App Download, and Link Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 pb-10 border-b border-gray-200">
          {/* Brand & App Download */}
          <div className="lg:col-span-1 flex flex-col items-start">
            <a href="/" className="block mb-4">
              <span
                className="bgImages block w-[100px] h-[30px]"
                style={{ backgroundPosition: '-444px -12px' }}
                aria-label="Aza Fashions"
              />
            </a>
            <p className="text-xs text-gray-500 font-light leading-relaxed mb-6">
              India's premier luxury multi-designer destination showcasing over 1,500 established and emerging couturiers.
            </p>

            <div className="w-full">
              <p className="text-xs font-semibold text-gray-900 uppercase tracking-wider mb-2.5">
                Download the App
              </p>
              <div className="flex gap-2">
                <a
                  href="https://apps.apple.com/in/app/aza-fashions-designer-clothing/id1541608860"
                  target="_blank"
                  rel="noreferrer"
                  className="w-28"
                >
                  <img
                    src="https://static3.azafashions.com/images/icons/appleBtn.png"
                    alt="Download on the App Store"
                    className="w-full h-auto rounded-xs shadow-xs hover:opacity-90 transition-opacity"
                  />
                </a>
                <a
                  href="https://play.google.com/store/apps/details?id=com.azaOnline.azaFashions"
                  target="_blank"
                  rel="noreferrer"
                  className="w-28"
                >
                  <img
                    src="https://static3.azafashions.com/images/icons/androidBtn.png"
                    alt="Get it on Google Play"
                    className="w-full h-auto rounded-xs shadow-xs hover:opacity-90 transition-opacity"
                  />
                </a>
              </div>
            </div>
          </div>

          {/* Column 1: About Aza */}
          <div>
            <h4 className="font-semibold text-xs text-gray-900 uppercase tracking-wider mb-3.5">
              About Aza
            </h4>
            <ul className="space-y-2 text-xs font-light text-gray-600">
              <li><a href="/about-us" className="hover:text-black transition-colors">About Us</a></li>
              <li><a href="/careers" className="hover:text-black transition-colors">Careers</a></li>
              <li><a href="/store-locator" className="hover:text-black transition-colors">Find a Store</a></li>
              <li><a href="/events" className="hover:text-black transition-colors">In Store Events</a></li>
              <li><a href="/press" className="hover:text-black transition-colors">Press &amp; Media</a></li>
              <li><a href="https://www.azafashions.com/blog" target="_blank" rel="noreferrer" className="hover:text-black transition-colors">Aza Magazine</a></li>
            </ul>
          </div>

          {/* Column 2: Customer Care */}
          <div>
            <h4 className="font-semibold text-xs text-gray-900 uppercase tracking-wider mb-3.5">
              Customer Care
            </h4>
            <ul className="space-y-2 text-xs font-light text-gray-600">
              <li><a href="/contact-us" className="hover:text-black transition-colors">Contact Us</a></li>
              <li><a href="/shipping-delivery" className="hover:text-black transition-colors">Shipping &amp; Delivery</a></li>
              <li><a href="/returns-exchanges" className="hover:text-black transition-colors">Returns &amp; Exchanges</a></li>
              <li><a href="/track-order" className="hover:text-black transition-colors">Track Your Order</a></li>
              <li><a href="/faqs" className="hover:text-black transition-colors">FAQs</a></li>
              <li><a href="/privacy-policy" className="hover:text-black transition-colors">Privacy Policy</a></li>
              <li><a href="/terms-conditions" className="hover:text-black transition-colors">Terms of Service</a></li>
            </ul>
          </div>

          {/* Column 3: Top Categories */}
          <div>
            <h4 className="font-semibold text-xs text-gray-900 uppercase tracking-wider mb-3.5">
              Top Categories
            </h4>
            <ul className="space-y-2 text-xs font-light text-gray-600">
              <li><a href="/collection/women/kurta-sets" className="hover:text-black transition-colors">Kurta Sets</a></li>
              <li><a href="/collection/women/lehengas" className="hover:text-black transition-colors">Lehengas</a></li>
              <li><a href="/collection/women/sarees" className="hover:text-black transition-colors">Sarees</a></li>
              <li><a href="/collection/women/gowns" className="hover:text-black transition-colors">Gowns &amp; Dresses</a></li>
              <li><a href="/collection/men" className="hover:text-black transition-colors">Men's Sherwanis</a></li>
              <li><a href="/collection/jewellery" className="hover:text-black transition-colors">Bridal Jewellery</a></li>
              <li><a href="/ready-to-ship" className="hover:text-black transition-colors">Ready to Ship</a></li>
            </ul>
          </div>

          {/* Column 4: Top Designers */}
          <div>
            <h4 className="font-semibold text-xs text-gray-900 uppercase tracking-wider mb-3.5">
              Top Designers
            </h4>
            <ul className="space-y-2 text-xs font-light text-gray-600">
              <li><a href="/designers/anita-dongre" className="hover:text-black transition-colors">Anita Dongre</a></li>
              <li><a href="/designers/tarun-tahiliani" className="hover:text-black transition-colors">Tarun Tahiliani</a></li>
              <li><a href="/designers/seema-gujral" className="hover:text-black transition-colors">Seema Gujral</a></li>
              <li><a href="/designers/amit-aggarwal" className="hover:text-black transition-colors">Amit Aggarwal</a></li>
              <li><a href="/designers/masaba" className="hover:text-black transition-colors">House of Masaba</a></li>
              <li><a href="/designers/ritu-kumar" className="hover:text-black transition-colors">Ritu Kumar</a></li>
              <li><a href="/designers" className="hover:text-black font-medium transition-colors">A-Z Designer Directory &rarr;</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom Strip: Social, Payment Methods & Copyright */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-gray-500 font-light">
          {/* Social icons */}
          <div className="flex items-center gap-4">
            <span className="font-semibold uppercase text-gray-900 text-[11px] tracking-wider">
              Follow Us
            </span>
            <div className="flex items-center gap-3 text-gray-700">
              <a href="https://www.instagram.com/azafashions" target="_blank" rel="noreferrer" className="hover:text-black">
                <InstagramIcon className="w-4 h-4" />
              </a>
              <a href="https://www.facebook.com/AzaFashions" target="_blank" rel="noreferrer" className="hover:text-black">
                <FacebookIcon className="w-4 h-4" />
              </a>
              <a href="https://twitter.com/aza_fashions" target="_blank" rel="noreferrer" className="hover:text-black">
                <TwitterIcon className="w-4 h-4" />
              </a>
              <a href="https://www.youtube.com" target="_blank" rel="noreferrer" className="hover:text-black">
                <YoutubeIcon className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Payment Methods */}
          <div className="flex items-center gap-2">
            <span className="font-semibold uppercase text-gray-900 text-[11px] tracking-wider mr-1">
              We Accept
            </span>
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-gray-600">
              <span className="px-2 py-1 bg-white border border-gray-200 rounded-xs">Visa</span>
              <span className="px-2 py-1 bg-white border border-gray-200 rounded-xs">Mastercard</span>
              <span className="px-2 py-1 bg-white border border-gray-200 rounded-xs">Amex</span>
              <span className="px-2 py-1 bg-white border border-gray-200 rounded-xs">PayPal</span>
              <span className="px-2 py-1 bg-white border border-gray-200 rounded-xs">UPI</span>
            </div>
          </div>

          {/* Copyright */}
          <div>
            <p>&copy; {new Date().getFullYear()} Aza Fashions Private Limited. All Rights Reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  );
};
