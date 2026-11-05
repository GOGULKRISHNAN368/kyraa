import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { PRIMARY_NAV } from '../data';
import { useCart } from '../context/CartContext';
import { ChevronDown, MapPin, User, Heart, ShoppingBag } from 'lucide-react';

export const HeaderDesktop: React.FC = () => {
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [currency, setCurrency] = useState('INR (₹)');
  const { totalCount, openCart } = useCart();

  return (
    <header className="sticky top-0 z-[100] hidden lg:block bg-white border-b border-gray-100 shadow-xs">
      {/* Main Bar */}
      <div className="wrapperContainer flex items-center justify-between h-[64px]">
        {/* Left: Brand Logo & Currency */}
        <div className="flex items-center gap-x-5">
          <Link to="/" className="block">
            {/* Elegant Terracotta Aza Logo */}
            <span className="font-serif font-bold text-[34px] tracking-tight text-[#c04c36] leading-none select-none">
              aza
            </span>
          </Link>

          {/* Currency Dropdown */}
          <div className="relative">
            <button
              onClick={() => setCurrencyOpen(!currencyOpen)}
              className="flex items-center gap-1 text-[13px] font-normal text-gray-700 hover:text-black cursor-pointer transition-colors"
            >
              <span>{currency}</span>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
            </button>
            {currencyOpen && (
              <div className="absolute left-0 mt-2 w-32 bg-white border border-gray-200 shadow-lg rounded-sm py-1 z-[110] text-xs">
                {['INR (₹)', 'USD ($)', 'GBP (£)', 'EUR (€)', 'AED (د.إ)', 'CAD ($)', 'AUD ($)'].map((curr) => (
                  <button
                    key={curr}
                    onClick={() => {
                      setCurrency(curr);
                      setCurrencyOpen(false);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-gray-100 transition-colors"
                  >
                    {curr}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Center: Search input */}
        <div className="flex-1 max-w-[560px] mx-6">
          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex items-center border border-gray-200 rounded-sm hover:border-gray-400 focus-within:border-black transition-colors px-3 py-1.5 bg-white"
          >
            <span
              className="bgImages w-[16px] h-[16px] mr-2.5 flex-shrink-0 opacity-60"
              style={{ backgroundPosition: '-241px -268.5px' }}
            />
            <input
              type="search"
              placeholder="Search for products, brands and more"
              className="w-full text-xs xl:text-[13px] placeholder:text-gray-400 font-light focus:outline-none bg-transparent"
            />
            {/* Image Search Button */}
            <div className="flex items-center pl-2.5 gap-x-1.5 border-l border-gray-300 flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity">
              <span
                className="bgImages w-4 h-3.5 flex-shrink-0"
                style={{ backgroundPosition: '-216px -269px' }}
              />
              <span className="text-xs font-light text-gray-600 hidden xl:inline">Image Search</span>
            </div>
          </form>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-x-5 text-[#222222]">
          {/* Find a store */}
          <Link
            to="/collection/women/lehengas"
            className="flex items-center gap-1.5 text-gray-700 hover:text-black transition-colors"
          >
            <MapPin className="w-4 h-4 text-gray-500" />
            <span className="text-xs xl:text-[13px] font-normal">Find a store</span>
          </Link>

          {/* User Account */}
          <button
            className="text-gray-700 hover:text-black transition-colors cursor-pointer"
            title="Account"
          >
            <User className="w-[19px] h-[19px] stroke-[1.6]" />
          </button>

          {/* Wishlist */}
          <Link
            to="/collection/women/lehengas"
            className="text-gray-700 hover:text-black transition-colors cursor-pointer relative"
            title="Wishlist"
          >
            <Heart className="w-[19px] h-[19px] stroke-[1.6]" />
          </Link>

          {/* Cart Bag */}
          <button
            onClick={openCart}
            className="text-gray-700 hover:text-black transition-colors cursor-pointer relative focus:outline-none"
            title="Shopping Bag"
            aria-label={`Shopping Bag (${totalCount} items)`}
          >
            <ShoppingBag className="w-[19px] h-[19px] stroke-[1.6]" />
            {totalCount > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-[#6B1D2F] text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold shadow-xs">
                {totalCount}
              </span>
            )}
          </button>

          {/* WhatsApp */}
          <a
            href="https://api.whatsapp.com/send?phone=918291990059"
            target="_blank"
            rel="noreferrer"
            className="flex items-center hover:scale-105 transition-transform"
            title="WhatsApp Styling Assistance"
          >
            <span
              className="bgImages w-6 h-6"
              style={{ backgroundPosition: '-375px -199px' }}
            />
          </a>
        </div>
      </div>

      {/* Primary Category Navigation Bar */}
      <nav className="border-t border-gray-100 relative">
        <div className="wrapperContainer flex items-center justify-center">
          <ul className="flex items-center justify-center gap-x-5 xl:gap-x-6 h-9 text-xs xl:text-[13px] font-normal">
            {PRIMARY_NAV.map((nav, idx) => (
              <li
                key={idx}
                onMouseEnter={() => setActiveDropdown(nav.name)}
                onMouseLeave={() => setActiveDropdown(null)}
                className="relative h-full flex items-center cursor-pointer group"
              >
                <Link
                  to={nav.url}
                  className={`flex items-center gap-1 transition-colors ${
                    nav.isSale
                      ? 'text-[#c04c36] font-medium'
                      : 'text-gray-800 hover:text-black'
                  }`}
                >
                  {nav.name}
                </Link>
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-black group-hover:w-full transition-all duration-300" />
              </li>
            ))}
          </ul>
        </div>

        {/* Mega Menu Dropdown */}
        {activeDropdown && (
          <div
            onMouseEnter={() => setActiveDropdown(activeDropdown)}
            onMouseLeave={() => setActiveDropdown(null)}
            className="absolute top-full left-0 w-full bg-white border-t border-gray-200 shadow-2xl py-8 px-16 z-[110] transition-all duration-200"
          >
            <div className="wrapperContainer grid grid-cols-5 gap-8 text-xs">
              <div>
                <Link
                  to="/collection/women/kurtas-sets"
                  className="font-semibold text-gray-900 tracking-wider uppercase mb-3 pb-1 border-b border-gray-200 block hover:text-[#6B1D2F] transition-colors"
                >
                  Kurta Sets
                </Link>
                <ul className="space-y-2 text-gray-600 font-light">
                  <li>
                    <Link to="/collection/women/anarkalis" className="hover:text-black hover:translate-x-1 transition-all inline-block">
                      Anarkali Sets
                    </Link>
                  </li>
                  <li>
                    <Link to="/collection/women/sharara-sets" className="hover:text-black hover:translate-x-1 transition-all inline-block">
                      Sharara &amp; Gharara Sets
                    </Link>
                  </li>
                  <li>
                    <Link to="/collection/women/kurtas-sets" className="hover:text-black hover:translate-x-1 transition-all inline-block">
                      Straight Kurta Sets
                    </Link>
                  </li>
                  <li>
                    <Link to="/collection/women/kurtas-sets" className="hover:text-black hover:translate-x-1 transition-all inline-block">
                      Palazzo Sets
                    </Link>
                  </li>
                  <li>
                    <Link to="/collection/women/kurtas-sets" className="hover:text-black hover:translate-x-1 transition-all inline-block">
                      Jacket Kurta Sets
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <Link
                  to="/collection/women/lehengas"
                  className="font-semibold text-gray-900 tracking-wider uppercase mb-3 pb-1 border-b border-gray-200 block hover:text-[#6B1D2F] transition-colors"
                >
                  Lehengas
                </Link>
                <ul className="space-y-2 text-gray-600 font-light">
                  <li>
                    <Link to="/collection/women/lehengas" className="hover:text-black hover:translate-x-1 transition-all inline-block">
                      Bridal Lehengas
                    </Link>
                  </li>
                  <li>
                    <Link to="/collection/women/lehengas" className="hover:text-black hover:translate-x-1 transition-all inline-block">
                      Bridesmaid Lehengas
                    </Link>
                  </li>
                  <li>
                    <Link to="/collection/women/lehengas" className="hover:text-black hover:translate-x-1 transition-all inline-block">
                      Fusion &amp; Printed Lehengas
                    </Link>
                  </li>
                  <li>
                    <Link to="/collection/women/lehengas" className="hover:text-black hover:translate-x-1 transition-all inline-block">
                      Jacket Lehengas
                    </Link>
                  </li>
                  <li>
                    <Link to="/collection/women/lehengas" className="hover:text-black hover:translate-x-1 transition-all inline-block">
                      Kurta Lehengas
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <Link
                  to="/collection/women/sarees"
                  className="font-semibold text-gray-900 tracking-wider uppercase mb-3 pb-1 border-b border-gray-200 block hover:text-[#6B1D2F] transition-colors"
                >
                  Sarees
                </Link>
                <ul className="space-y-2 text-gray-600 font-light">
                  <li>
                    <Link to="/collection/women/sarees" className="hover:text-black hover:translate-x-1 transition-all inline-block">
                      Pre-Draped Sarees
                    </Link>
                  </li>
                  <li>
                    <Link to="/collection/women/sarees" className="hover:text-black hover:translate-x-1 transition-all inline-block">
                      Ruffle &amp; Concept Sarees
                    </Link>
                  </li>
                  <li>
                    <Link to="/collection/women/sarees" className="hover:text-black hover:translate-x-1 transition-all inline-block">
                      Silk &amp; Banarasi Sarees
                    </Link>
                  </li>
                  <li>
                    <Link to="/collection/women/sarees" className="hover:text-black hover:translate-x-1 transition-all inline-block">
                      Organza &amp; Chiffon Sarees
                    </Link>
                  </li>
                  <li>
                    <Link to="/collection/women/sarees" className="hover:text-black hover:translate-x-1 transition-all inline-block">
                      Cocktail Sarees
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-gray-900 tracking-wider uppercase mb-3 pb-1 border-b border-gray-200">
                  Top Designers
                </h4>
                <ul className="space-y-2 text-gray-600 font-light">
                  <li>
                    <Link to="/collection/women/anarkalis" className="hover:text-black hover:translate-x-1 transition-all inline-block">
                      Paulmi &amp; Harsh
                    </Link>
                  </li>
                  <li>
                    <Link to="/collection/women/kurtas-sets" className="hover:text-black hover:translate-x-1 transition-all inline-block">
                      Sheetal Batra
                    </Link>
                  </li>
                  <li>
                    <Link to="/collection/women/lehengas" className="hover:text-black hover:translate-x-1 transition-all inline-block">
                      Tarun Tahiliani
                    </Link>
                  </li>
                  <li>
                    <Link to="/collection/women/dresses" className="hover:text-black hover:translate-x-1 transition-all inline-block">
                      Payal &amp; Zinal
                    </Link>
                  </li>
                  <li>
                    <Link to="/collection/women/gowns" className="hover:text-black hover:translate-x-1 transition-all inline-block">
                      Ridhi Mehra
                    </Link>
                  </li>
                  <li>
                    <Link to="/collection/women/lehengas" className="hover:text-black hover:translate-x-1 transition-all inline-block font-medium text-black">
                      View All 1500+ Designers &rarr;
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Spotlight Visual Card */}
              <div className="bg-[#fcfaf7] p-4 rounded-sm border border-[#e8decb] flex flex-col justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-widest text-[#9c773a] font-semibold">
                    Spotlight Collection
                  </span>
                  <h5 className="font-serif text-base text-gray-900 mt-1 mb-2">
                    The Royal Wedding Edit
                  </h5>
                  <p className="text-gray-500 text-[11px] leading-relaxed mb-4">
                    Handcrafted heirlooms, zari embroideries and timeless bridal couture.
                  </p>
                </div>
                <Link
                  to="/collection/women/lehengas"
                  className="inline-block text-center py-2 px-3 bg-black text-white text-[11px] uppercase tracking-wider font-medium hover:bg-[#6B1D2F] transition-colors rounded-xs"
                >
                  Explore Edit
                </Link>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};
