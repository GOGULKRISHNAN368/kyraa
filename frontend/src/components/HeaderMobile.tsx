import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useHomepageCatalog } from '../services/homepageCatalog';
import { ProductSearchBox } from './common/ProductSearchBox';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useAuthModal } from '../context/AuthModalContext';
import { X, ChevronRight, ShoppingBag, Heart, Home, MapPin, Phone, Menu, ClipboardList, LogOut } from 'lucide-react';

export const HeaderMobile: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountError, setAccountError] = useState('');
  const [searchOverlayOpen, setSearchOverlayOpen] = useState(false);
  const { categories, products } = useHomepageCatalog();
  const location = useLocation();
  const { totalCount, openCart } = useCart();
  const { user, logout } = useAuth();
  const { openAuthModal } = useAuthModal();

  const handleLogout = async () => {
    setAccountError('');
    try {
      await logout();
      setAccountOpen(false);
      setMenuOpen(false);
    } catch (cause) {
      setAccountError(cause instanceof Error ? cause.message : 'Could not log out. Please try again.');
    }
  };

  return (
    <>
      <header className="sticky top-0 z-[100] lg:hidden bg-white shadow-[0px_1px_3px_0px_rgba(66,66,66,0.12)]">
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
            <Link to="/" className="block text-gray-700 hover:text-black" title="Home" aria-label="Home">
              <Home className="w-5 h-5 stroke-[1.6]" />
            </Link>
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
        <div className={`mobile-category-navigation overflow-x-auto scrollbar-none border-t border-gray-100 px-2 bg-white ${searchOverlayOpen ? 'hidden' : ''}`}>
          <ul className="mx-auto flex w-max min-w-full items-center text-xs font-normal text-[#333333] whitespace-nowrap" style={{ justifyContent: 'safe center' }}>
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
              <Link to="/collection/women/sale" className="font-medium text-[#c04c36]">On Sale</Link>
            </li>
            <li className="px-3 py-2 text-[10px] text-gray-600 sm:hidden">
              <a href="https://api.whatsapp.com/send?phone=918754170514" target="_blank" rel="noreferrer" className="underline">WhatsApp: +91-8754170514</a>
            </li>
          </ul>
        </div>

        {/* Mobile Search Bar */}
        <div className="px-3 pb-2 pt-1 border-b border-gray-100">
          <ProductSearchBox mobile onOverlayChange={setSearchOverlayOpen} />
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
                <button
                  type="button"
                  aria-expanded={Boolean(user && accountOpen)}
                  onClick={() => {
                    if (user) {
                      setAccountError('');
                      setAccountOpen((open) => !open);
                    } else {
                      setMenuOpen(false);
                      openAuthModal();
                    }
                  }}
                  className="flex-1 py-1.5 text-center text-xs font-semibold bg-black text-white uppercase tracking-wider rounded-xs hover:bg-[#6B1D2F] transition-colors"
                >{user ? `Hi, ${user.fullName?.trim().split(/\s+/)[0] || 'Account'}` : 'Sign In'}</button>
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
              {user && accountOpen && <div className="mt-3 rounded border border-gray-200 bg-white p-2 text-xs text-gray-700">
                <p className="truncate px-2 py-1 font-medium text-gray-900">{user.fullName}</p>
                <p className="truncate px-2 pb-2 text-[11px] text-gray-500">{user.email}</p>
                <Link to="/addresses" onClick={() => { setAccountOpen(false); setMenuOpen(false); }} className="block rounded px-2 py-2 hover:bg-gray-50">Addresses</Link>
                <button type="button" onClick={() => void handleLogout()} className="flex w-full items-center gap-2 rounded px-2 py-2 text-left text-[#6B1D2F] hover:bg-gray-50">
                  <LogOut className="h-4 w-4" /> Logout
                </button>
                {accountError && <p role="alert" className="px-2 pt-1 text-[11px] text-red-700">{accountError}</p>}
              </div>}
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
              <Link to="/collection/women/sale" onClick={() => setMenuOpen(false)} className="flex items-center justify-between px-4 py-3 text-sm text-[#c04c36] hover:bg-gray-50 border-b border-gray-100 transition-colors">
                <span className="font-medium">On Sale</span>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </Link>
            </div>

            {/* Quick Links & Services */}
            <div className="border-t border-gray-200 p-4 space-y-3 bg-[#fbfbfb] text-xs text-gray-700">
              <Link
                to="/orders"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-11 items-center gap-2.5"
              >
                <ClipboardList className="w-4 h-4 text-gray-500" />
                <span>My Orders</span>
              </Link>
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
