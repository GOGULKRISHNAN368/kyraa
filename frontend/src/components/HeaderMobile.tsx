import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useHomepageCatalog } from '../services/homepageCatalog';
import { ProductSearchBox } from './common/ProductSearchBox';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useAuthModal } from '../context/AuthModalContext';
import { X, ChevronRight, User, ShoppingBag, Heart, MapPin, Phone, HelpCircle, Menu } from 'lucide-react';

export const HeaderMobile: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { categories, products } = useHomepageCatalog();
  const location = useLocation();
  const { totalCount, openCart } = useCart();
  const { user } = useAuth();
  const { openAuthModal } = useAuthModal();

  return (
    <>
      <header className="sticky top-0 z-[100] lg:hidden bg-white shadow-[0px_1px_3px_0px_rgba(66,66,66,0.12)]">
        <div className="overflow-x-auto whitespace-nowrap border-b border-[#f1e6e1] bg-[#fff8f4] px-3 scrollbar-none">
          <div className="flex w-max items-center gap-4 text-[10px] text-gray-700">
            {categories.map((category) => <Link key={`top-${category.slug}`} to={`/collection/women/${category.slug}`} className="py-2.5">{category.name || category.title || category.slug}</Link>)}
            <a href="https://api.whatsapp.com/send?phone=918754170514" target="_blank" rel="noreferrer" className="hidden py-2.5 underline sm:inline">WhatsApp +91-8754170514</a>
          </div>
        </div>
        {/* Top Icons Bar */}
        <div className="flex items-center justify-between px-3 pt-3 pb-2.5">
          <div className="flex items-center">
            <button
              onClick={() => setMenuOpen(true)}
              className="flex items-center justify-center p-1 text-gray-800 hover:text-black cursor-pointer"
              aria-label="Open Menu"
            >
              <Menu className="w-5 h-5 stroke-[1.8]" />
            </button>
          </div>

          {/* Right: Wishlist + Bag */}
          <div className="flex items-center gap-x-3.5">
            <Link to="/favorites" className="block relative text-gray-700 hover:text-black" title="Wishlist">
              <Heart className="w-5 h-5 stroke-[1.6]" />
            </Link>
            <button
              onClick={openCart}
              className="block relative cursor-pointer focus:outline-none text-gray-700 hover:text-black"
              title="Shopping Bag"
              aria-label={`Shopping Bag (${totalCount} items)`}
            >
              <ShoppingBag className="w-5 h-5 stroke-[1.6]" />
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
          <ul className="flex items-center text-xs font-normal text-[#333333] whitespace-nowrap">
            {categories.map((cat) => {
              const isActive = location.pathname.includes(cat.slug);
              return (
                <li key={cat.slug} className="relative px-3 py-2 cursor-pointer">
                  <Link to={`/collection/women/${cat.slug}`} className={`${
                      isActive ? 'text-black font-semibold' : 'text-gray-600'
                    }`}
                  >
                    {cat.name || cat.title || cat.slug}
                  </Link>
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-black" />
                  )}
                </li>
              );
            })}
            <li className="relative px-3 py-2 cursor-pointer">
              <Link to="/#bespoke-atelier" className="text-gray-600">Virtual Atelier</Link>
            </li>
            <li className="relative px-3 py-2 cursor-pointer">
              <Link to="/collection/women/sarees" className="font-medium text-[#c04c36]">On Sale</Link>
            </li>
            <li className="px-3 py-2 text-[10px] text-gray-600 sm:hidden">
              <a href="https://api.whatsapp.com/send?phone=918754170514" target="_blank" rel="noreferrer" className="underline">WhatsApp: +91-8754170514</a>
            </li>
          </ul>
        </div>

        {/* Mobile Search Bar */}
        <div className="px-3 pb-2 pt-1 border-b border-gray-100">
          <ProductSearchBox mobile />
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
              <span className="text-sm font-semibold tracking-wide text-gray-800">MENU</span>
              <button
                onClick={() => setMenuOpen(false)}
                className="p-1 text-gray-500 hover:text-black cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* User Greeting & Auth */}
            <div className="p-4 bg-gray-50 border-b border-gray-200">
              <p className="text-sm font-semibold text-gray-900 mb-2">Welcome to Kyraa</p>
              <div className="flex gap-2">
                <button type="button" onClick={() => { setMenuOpen(false); if (!user) openAuthModal(); }} className="flex-1 py-1.5 text-center text-xs font-semibold bg-black text-white uppercase tracking-wider rounded-xs hover:bg-[#6B1D2F] transition-colors">{user ? `Hi, ${user.fullName.split(' ')[0]}` : 'Sign In'}</button>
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
              {categories.map((cat) => (
                <Link
                  key={cat.slug}
                  to={`/collection/women/${cat.slug}`}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between px-4 py-3 text-sm text-gray-800 hover:bg-gray-50 border-b border-gray-100 transition-colors"
                >
                    <span className="font-medium text-gray-900">{cat.name || cat.title || cat.slug}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-full">{products.filter((product) => product.category === cat.slug).length} Items</span>
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </div>
                </Link>
              ))}
              <Link to="/#bespoke-atelier" onClick={() => setMenuOpen(false)} className="flex items-center justify-between px-4 py-3 text-sm text-gray-800 hover:bg-gray-50 border-b border-gray-100 transition-colors">
                <span className="font-medium text-gray-900">Virtual Atelier</span>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </Link>
              <Link to="/collection/women/sarees" onClick={() => setMenuOpen(false)} className="flex items-center justify-between px-4 py-3 text-sm text-[#c04c36] hover:bg-gray-50 border-b border-gray-100 transition-colors">
                <span className="font-medium">On Sale</span>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </Link>
            </div>

            {/* Quick Links & Services */}
            <div className="border-t border-gray-200 p-4 space-y-3 bg-[#fbfbfb] text-xs text-gray-700">
              <Link
                to="/favorites"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5"
              >
                <Heart className="w-4 h-4 text-gray-500" />
                <span>Wishlist</span>
              </Link>
              <a
                href="https://www.google.com/maps/search/?api=1&query=10%2C%20Vel%20Kudil%20Building%2C%20Sri%20Dhanam%20Nagar%20Phase%202%2C%20Mylampatti%2C%20Coimbatore%20641062"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5"
              >
                <MapPin className="w-4 h-4 text-gray-500" />
                <span>Find a store</span>
              </a>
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
