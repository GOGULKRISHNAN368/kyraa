import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { NAV_CATEGORIES } from '../data';
import { useCart } from '../context/CartContext';
import { X, ChevronRight, User, ShoppingBag, Heart, MapPin, Phone, HelpCircle } from 'lucide-react';

export const HeaderMobile: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('WOMEN');
  const { totalCount, openCart } = useCart();

  const mobileCategories = [
    { title: 'Kurta Sets', slug: 'kurtas-sets' },
    { title: 'Lehengas', slug: 'lehengas' },
    { title: 'Sarees', slug: 'sarees' },
    { title: 'Gowns', slug: 'gowns' },
    { title: 'Dresses', slug: 'dresses' },
    { title: 'Sharara Sets', slug: 'sharara-sets' },
    { title: 'Anarkalis', slug: 'anarkalis' },
    { title: 'Indo-Western', slug: 'indo-western' }
  ];

  return (
    <>
      <header className="sticky top-0 z-[100] lg:hidden bg-white shadow-[0px_1px_3px_0px_rgba(66,66,66,0.12)]">
        {/* Top Icons Bar */}
        <div className="flex items-center justify-between px-3 pt-3 pb-2.5">
          {/* Left: Hamburger + Logo + Currency */}
          <div className="flex items-center gap-x-2.5">
            <button
              onClick={() => setMenuOpen(true)}
              className="w-6 h-5 flex items-center justify-center p-0 cursor-pointer"
              aria-label="Open Menu"
            >
              <span
                className="bgImages block w-5 h-[18px]"
                style={{ backgroundPosition: '-361px -312px' }}
              />
            </button>

            <Link to="/" className="block">
              <span
                className="bgImages block w-[78px] h-[26px]"
                style={{ backgroundPosition: '-550px -10px' }}
                aria-label="Aza Fashions"
              />
            </Link>

            {/* Currency Pill */}
            <div className="ml-1">
              <button className="flex items-center text-[12px] text-gray-700 font-medium">
                <span>INR ₹</span>
                <span
                  className="bgImages block w-2 h-2 ml-0.5"
                  style={{ backgroundPosition: '-444px -269px' }}
                />
              </button>
            </div>
          </div>

          {/* Right: Wishlist + Bag */}
          <div className="flex items-center gap-x-3.5">
            <Link to="/collection/women/lehengas" className="block relative" title="Wishlist">
              <span
                className="bgImages block w-[20px] h-[19px]"
                style={{ backgroundPosition: '-301px -313px' }}
              />
            </Link>
            <button
              onClick={openCart}
              className="block relative cursor-pointer focus:outline-none"
              title="Shopping Bag"
              aria-label={`Shopping Bag (${totalCount} items)`}
            >
              <span
                className="bgImages block w-[20px] h-[19px]"
                style={{ backgroundPosition: '-301px -285px' }}
              />
              {totalCount > 0 && (
                <span className="absolute -top-1 -right-1.5 bg-[#6B1D2F] text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold shadow-xs">
                  {totalCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Horizontal Category Switcher Strip */}
        <div className="overflow-x-auto scrollbar-none border-t border-gray-100 flex px-2 bg-white">
          <ul className="flex text-xs font-normal text-[#333333] whitespace-nowrap">
            {NAV_CATEGORIES.map((cat, idx) => {
              const isActive = activeTab === cat.title;
              return (
                <li key={idx} className="relative px-3 py-2 cursor-pointer">
                  <button
                    onClick={() => setActiveTab(cat.title)}
                    className={`${
                      isActive ? 'text-black font-semibold' : 'text-gray-600'
                    }`}
                  >
                    {cat.title === 'WOMEN'
                      ? 'Women'
                      : cat.title === 'MEN'
                      ? 'Men'
                      : cat.title === 'KIDS'
                      ? 'Kids'
                      : cat.title === 'JEWELLERY'
                      ? 'Jewellery'
                      : cat.title === 'ACCESSORIES'
                      ? 'Accessories'
                      : cat.title === 'AZA EDITORIALS'
                      ? 'Aza Editorials'
                      : "What's Next?"}
                  </button>
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-black" />
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        {/* Mobile Search Bar */}
        <div className="px-3 pb-2 pt-1 border-b border-gray-100">
          <div className="flex items-center bg-[#f5f5f5] rounded-xs px-3 py-1.5 border border-transparent focus-within:border-black transition-colors">
            <span
              className="bgImages w-4 h-4 mr-2.5 flex-shrink-0"
              style={{ backgroundPosition: '-241px -268.5px' }}
            />
            <input
              type="search"
              placeholder="Search for products, brands and more"
              className="w-full text-xs placeholder:text-gray-400 bg-transparent focus:outline-none"
            />
            <button className="flex items-center pl-2 ml-1 border-l border-gray-300 flex-shrink-0">
              <span
                className="bgImages w-4 h-3.5"
                style={{ backgroundPosition: '-216px -269px' }}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Slide-over Mobile Navigation Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-[120] flex lg:hidden">
          {/* Backdrop */}
          <div
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 bg-black/60 transition-opacity"
          />

          {/* Drawer content */}
          <div className="relative w-4/5 max-w-[320px] bg-white h-full flex flex-col shadow-2xl z-10 overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-[#fbfbfb]">
              <div className="flex items-center gap-x-2">
                <span
                  className="bgImages block w-[80px] h-[26px]"
                  style={{ backgroundPosition: '-550px -10px' }}
                />
              </div>
              <button
                onClick={() => setMenuOpen(false)}
                className="p-1 text-gray-500 hover:text-black"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* User Greeting & Auth */}
            <div className="p-4 bg-gray-50 border-b border-gray-200">
              <p className="text-sm font-semibold text-gray-900 mb-2">Welcome to Kyraa Aza</p>
              <div className="flex gap-2">
                <button
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 py-1.5 text-center text-xs font-semibold bg-black text-white uppercase tracking-wider rounded-xs hover:bg-[#6B1D2F] transition-colors"
                >
                  Sign In
                </button>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    openCart();
                  }}
                  className="flex-1 py-1.5 text-center text-xs font-semibold border border-black text-black uppercase tracking-wider rounded-xs hover:bg-gray-100 transition-colors"
                >
                  Bag ({totalCount})
                </button>
              </div>
            </div>

            {/* Main Categories Navigation */}
            <div className="py-2 flex-1">
              <div className="px-4 py-2 text-[11px] font-semibold tracking-wider text-gray-400 uppercase">
                Shop By Category
              </div>
              {mobileCategories.map((cat, i) => (
                <Link
                  key={i}
                  to={`/collection/women/${cat.slug}`}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between px-4 py-3 text-sm text-gray-800 hover:bg-gray-50 border-b border-gray-100 transition-colors"
                >
                  <span className="font-medium text-gray-900">{cat.title}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-full">10 Items</span>
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </div>
                </Link>
              ))}
            </div>

            {/* Quick Links & Services */}
            <div className="border-t border-gray-200 p-4 space-y-3 bg-[#fbfbfb] text-xs text-gray-700">
              <Link
                to="/collection/women/lehengas"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5"
              >
                <MapPin className="w-4 h-4 text-gray-500" />
                <span>Find Aza Boutiques</span>
              </Link>
              <button
                onClick={() => {
                  setMenuOpen(false);
                  openCart();
                }}
                className="flex items-center gap-2.5 w-full text-left"
              >
                <ShoppingBag className="w-4 h-4 text-gray-500" />
                <span>View Shopping Bag ({totalCount})</span>
              </button>
              <a
                href="https://api.whatsapp.com/send?phone=918754170514"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 text-green-700 font-medium"
              >
                <Phone className="w-4 h-4" />
                <span>WhatsApp Styling Support (+91 8754170514)</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
