import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useHomepageCatalog } from '../services/homepageCatalog';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useAuthModal } from '../context/AuthModalContext';
import { ChevronDown, MapPin, User, Heart, ShoppingBag, Search, Camera, MessageCircle } from 'lucide-react';

export const HeaderDesktop: React.FC = () => {
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [currency, setCurrency] = useState('INR (₹)');
  const { totalCount, openCart } = useCart();
  const { user, logout } = useAuth();
  const { openAuthModal } = useAuthModal();
  const { categories } = useHomepageCatalog();
  const primaryNav = [
    ...categories.map((category) => ({ name: category.name || category.title || category.slug, url: `/collection/women/${category.slug}` })),
    { name: 'Virtual Atelier', url: '/#bespoke-atelier' },
    { name: 'On Sale', url: '/collection/women/sarees', isSale: true }
  ];

  return (
    <header className="sticky top-0 z-[100] hidden lg:block bg-white border-b border-gray-100 shadow-xs">
      {/* Main Bar */}
      <div className="wrapperContainer flex items-center justify-between h-[64px]">
        {/* Left: Currency */}
        <div className="flex items-center gap-x-5">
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
            <Search className="w-4 h-4 mr-2.5 text-gray-400 flex-shrink-0" />
            <input
              type="search"
              placeholder="Search for products, brands and more"
              className="w-full text-xs xl:text-[13px] placeholder:text-gray-400 font-light focus:outline-none bg-transparent"
            />
            {/* Image Search Button */}
            <div className="flex items-center pl-2.5 gap-x-1.5 border-l border-gray-300 flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity">
              <Camera className="w-4 h-3.5 text-gray-500 flex-shrink-0" />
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
          <div className="relative">
            <button type="button" onClick={() => user ? setAccountOpen((open) => !open) : openAuthModal()} className="flex h-9 w-9 items-center justify-center rounded-full text-gray-700 hover:bg-gray-100" title="Account" aria-label="Account">
              {user ? <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#6B1D2F] text-xs font-semibold text-white">{user.fullName.charAt(0).toUpperCase()}</span> : <User className="w-[19px] h-[19px] stroke-[1.6]" />}
            </button>
            {accountOpen && user && <div className="absolute right-0 top-full z-[120] mt-2 w-48 rounded-xl border border-gray-100 bg-white p-2 shadow-xl">
              <p className="truncate px-3 py-2 text-xs font-medium text-gray-800">{user.fullName}</p>
              <Link to="/orders" onClick={() => setAccountOpen(false)} className="block rounded-lg px-3 py-2 text-xs text-gray-600 hover:bg-gray-50">My Orders</Link>
              <Link to="/addresses" onClick={() => setAccountOpen(false)} className="block rounded-lg px-3 py-2 text-xs text-gray-600 hover:bg-gray-50">Addresses</Link>
              <button type="button" onClick={() => { setAccountOpen(false); void logout(); }} className="w-full rounded-lg px-3 py-2 text-left text-xs text-[#6B1D2F] hover:bg-gray-50">Logout</button>
            </div>}
          </div>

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
            href="https://api.whatsapp.com/send?phone=918754170514"
            target="_blank"
            rel="noreferrer"
            className="flex items-center hover:scale-105 transition-transform text-emerald-600"
            title="WhatsApp Styling Assistance (+91 8754170514)"
          >
            <MessageCircle className="w-5 h-5" />
          </a>
        </div>
      </div>

      {/* Primary Category Navigation Bar */}
      <nav className="border-t border-gray-100 relative">
        <div className="wrapperContainer flex items-center justify-center px-2">
          <ul className="flex flex-wrap items-center justify-center gap-x-5 xl:gap-x-6 text-xs xl:text-[13px] font-normal">
            {primaryNav.map((nav, idx) => (
              <li
                key={idx}
                onMouseEnter={() => setActiveDropdown(nav.name)}
                onMouseLeave={() => setActiveDropdown(null)}
                className="relative h-full flex items-center cursor-pointer group"
              >
                <Link
                  to={nav.url}
                  className={`flex items-center gap-1 transition-colors ${
                    ('isSale' in nav && nav.isSale)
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

      </nav>
    </header>
  );
};
