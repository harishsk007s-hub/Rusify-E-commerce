import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Search, Heart, ShoppingBag, Menu, X, User, Sparkles, ChevronDown } from 'lucide-react';
import type { Category } from '../types';

interface HeaderProps {
  cartCount: number;
  wishlistCount: number;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onOpenCart: () => void;
  categories?: Category[];
}

const categoryEmojis: Record<string, string> = {
  all: '🍛',
  offers: '🏷️',
  appalam: '🥞',
  millets: '🌾',
  pickles: '🏺',
  vadagam: '🧆',
  combos: '📦',
  cosmetics: '💄',
  dryfish: '🐟',
};

export const Header: React.FC<HeaderProps> = ({
  cartCount,
  wishlistCount,
  searchQuery,
  setSearchQuery,
  onOpenCart,
  categories = [],
}) => {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileCategoriesOpen, setIsMobileCategoriesOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isProductsDropdownOpen, setIsProductsDropdownOpen] = useState(false);
  const dropdownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    if (window.location.pathname !== '/product') navigate('/product');
  };

  const handleMouseEnterProducts = () => {
    if (dropdownTimerRef.current) clearTimeout(dropdownTimerRef.current);
    setIsProductsDropdownOpen(true);
  };

  const handleMouseLeaveProducts = () => {
    dropdownTimerRef.current = setTimeout(() => setIsProductsDropdownOpen(false), 120);
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Products', path: '/product', hasDropdown: true },
    { name: 'Combo', path: '/combo-packs' },
    { name: 'Track Order', path: '/track-order' },
  ];

  return (
    <>
      <div className="w-full bg-primary py-2 text-center text-xs font-semibold tracking-wider text-white border-b border-primary-hover relative z-50 overflow-hidden">
        <div className="animate-[marquee_25s_linear_infinite] whitespace-nowrap inline-flex gap-16">
          <span className="inline-flex items-center gap-1.5 uppercase">
            <Sparkles className="h-3.5 w-3.5 text-accent" /> Use Code <strong className="text-accent">8OFFER</strong> for 8% Off!
          </span>
          <span className="inline-flex items-center gap-1.5 uppercase">🚀 FREE Delivery across India for orders above ₹899!</span>
          <span className="inline-flex items-center gap-1.5 uppercase">📦 Express shipping to Tamil Nadu: 1–3 Days.</span>
          <span className="inline-flex items-center gap-1.5 uppercase">
            <Sparkles className="h-3.5 w-3.5 text-accent" /> Use Code <strong className="text-accent">8OFFER</strong> for 8% Off!
          </span>
          <span className="inline-flex items-center gap-1.5 uppercase">🚀 FREE Delivery across India for orders above ₹899!</span>
        </div>
      </div>

      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 ${
          isScrolled ? 'glassmorphism shadow-md shadow-stone-200/20 py-3' : 'bg-white border-b border-stone-100 py-4'
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">

            <div className="flex items-center gap-4 md:flex-1 md:justify-start">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 text-stone-700 md:hidden hover:bg-stone-50"
              >
                {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
              <Link to="/" className="flex items-center gap-2.5 group">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white font-serif text-xl font-bold shadow-lg shadow-primary/20 group-hover:bg-primary-hover transition-colors">
                  V
                </div>
                <div className="flex flex-col">
                  <span className="font-editorial text-lg font-bold tracking-tight text-stone-900 leading-none group-hover:text-primary transition-colors">
                    Vinoth Store
                  </span>
                  <span className="text-[10px] font-bold tracking-widest text-primary uppercase mt-0.5">
                    Gourmet India
                  </span>
                </div>
              </Link>
            </div>

            <nav className="hidden md:flex items-center justify-center gap-10">
              {navLinks.map((link) =>
                link.hasDropdown ? (
                  <div
                    key={link.name}
                    className="relative"
                    onMouseEnter={handleMouseEnterProducts}
                    onMouseLeave={handleMouseLeaveProducts}
                  >
                    <NavLink
                      to={link.path}
                      className={({ isActive }) =>
                        `flex items-center gap-1 text-sm font-extrabold uppercase tracking-wider transition-colors ${
                          isActive || isProductsDropdownOpen ? 'text-primary' : 'text-stone-600 hover:text-primary'
                        }`
                      }
                    >
                      {link.name}
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform duration-200 ${isProductsDropdownOpen ? 'rotate-180' : ''}`}
                      />
                    </NavLink>

                    {isProductsDropdownOpen && (
                      <div
                        className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-72 rounded-2xl border border-stone-100 bg-white shadow-xl shadow-stone-200/50 overflow-hidden"
                        style={{ animation: 'fadeIn 0.18s ease-out' }}
                        onMouseEnter={handleMouseEnterProducts}
                        onMouseLeave={handleMouseLeaveProducts}
                      >
                        <div className="px-4 pt-4 pb-2">
                          <p className="text-[10px] font-extrabold uppercase tracking-widest text-stone-400">
                            Browse by Category
                          </p>
                        </div>

                        <Link
                          to="/product"
                          onClick={() => setIsProductsDropdownOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 hover:bg-stone-50 transition-colors group"
                        >
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-lg">🍛</span>
                          <div>
                            <p className="text-sm font-bold text-stone-800 group-hover:text-primary transition-colors">All Products</p>
                            <p className="text-[10px] text-stone-400">View complete catalog</p>
                          </div>
                        </Link>

                        <div className="mx-4 my-1 border-t border-stone-100" />

                        <div className="pb-3">
                          {categories.map((cat) => {
                            const key = (cat.id || '').toLowerCase().replace(/\s+/g, '');
                            const nameKey = (cat.name || '').toLowerCase().replace(/\s+/g, '');
                            const emoji = categoryEmojis[key] || categoryEmojis[nameKey] || '🛒';
                            return (
                              <Link
                                key={cat.id}
                                to={`/product?category=${(cat.id || '').toLowerCase()}`}
                                onClick={() => setIsProductsDropdownOpen(false)}
                                className="flex items-center gap-3 px-4 py-2.5 hover:bg-stone-50 transition-colors group"
                              >
                                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-lg group-hover:bg-primary/10 transition-colors">
                                  {emoji}
                                </span>
                                <p className="text-sm font-semibold text-stone-700 group-hover:text-primary transition-colors capitalize">
                                  {cat.name}
                                </p>
                              </Link>
                            );
                          })}
                        </div>

                        <div className="border-t border-stone-100 bg-stone-50 px-4 py-3">
                          <Link
                            to="/product"
                            onClick={() => setIsProductsDropdownOpen(false)}
                            className="flex items-center justify-center gap-1.5 text-xs font-extrabold text-primary uppercase tracking-wider hover:underline"
                          >
                            View All Products →
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <NavLink
                    key={link.name}
                    to={link.path}
                    className={({ isActive }) =>
                      `text-sm font-extrabold uppercase tracking-wider transition-colors ${
                        isActive ? 'text-primary' : 'text-stone-600 hover:text-primary'
                      }`
                    }
                  >
                    {link.name}
                  </NavLink>
                )
              )}
            </nav>

            <div className="flex items-center justify-end gap-3 md:flex-1">
              <div
                className={`relative hidden sm:flex items-center rounded-full border bg-stone-50 transition-all duration-300 ${
                  isSearchFocused ? 'w-64 border-primary ring-2 ring-primary/10 bg-white' : 'w-48 border-stone-200 hover:border-stone-300'
                }`}
              >
                <Search className="absolute left-3.5 h-4 w-4 text-stone-400" />
                <input
                  type="text"
                  placeholder="Search gourmet bites..."
                  value={searchQuery}
                  onChange={handleSearchChange}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setIsSearchFocused(false)}
                  className="w-full bg-transparent py-2 pl-10 pr-4 text-xs text-stone-850 outline-none placeholder-stone-400 font-medium"
                />
              </div>

              <Link to="/wishlist" className="relative flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 text-stone-700 hover:bg-stone-50 transition-colors" title="Wishlist">
                <Heart className="h-4.5 w-4.5" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white shadow-sm">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              <button onClick={onOpenCart} className="relative flex h-10 w-10 items-center justify-center rounded-full bg-stone-900 text-white hover:bg-stone-800 transition-colors shadow-md shadow-stone-900/10" title="Cart Drawer">
                <ShoppingBag className="h-4.5 w-4.5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-[10px] font-extrabold text-stone-950 shadow-md">
                    {cartCount}
                  </span>
                )}
              </button>

              <Link to="/profile" className="h-10 w-10 rounded-full border border-stone-200 bg-stone-50 flex items-center justify-center text-stone-600 cursor-pointer hover:bg-stone-100 transition-colors" title="Profile">
                <User className="h-4.5 w-4.5" />
              </Link>
            </div>
          </div>
        </div>

        {isMobileMenuOpen && (
          <nav className="border-t border-stone-100 bg-white py-4 px-6 md:hidden flex flex-col gap-1 animate-[fadeIn_0.2s_ease-out]">
            <div className="relative flex items-center rounded-full border border-stone-200 bg-stone-50 w-full mb-3">
              <Search className="absolute left-3.5 h-4 w-4 text-stone-400" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="w-full bg-transparent py-2.5 pl-10 pr-4 text-xs outline-none placeholder-stone-400 font-medium text-stone-800"
              />
            </div>

            {navLinks.map((link) =>
              link.hasDropdown ? (
                <div key={link.name}>
                  <div className="flex items-center justify-between">
                    <NavLink
                      to={link.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `text-xs font-bold uppercase tracking-wider py-2 transition-colors ${isActive ? 'text-primary' : 'text-stone-600'}`
                      }
                    >
                      {link.name}
                    </NavLink>
                    <button
                      onClick={() => setIsMobileCategoriesOpen(!isMobileCategoriesOpen)}
                      className="p-1.5 text-stone-500 hover:text-primary transition-colors"
                    >
                      <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isMobileCategoriesOpen ? 'rotate-180' : ''}`} />
                    </button>
                  </div>

                  {isMobileCategoriesOpen && (
                    <div className="ml-2 mt-1 mb-2 flex flex-col border-l-2 border-primary/20 pl-4">
                      <Link
                        to="/product"
                        onClick={() => { setIsMobileMenuOpen(false); setIsMobileCategoriesOpen(false); }}
                        className="flex items-center gap-2.5 py-2 group"
                      >
                        <span className="text-base">🍛</span>
                        <span className="text-xs font-bold text-stone-600 group-hover:text-primary transition-colors">All Products</span>
                      </Link>
                      {categories.map((cat) => {
                        const key = (cat.id || '').toLowerCase().replace(/\s+/g, '');
                        const nameKey = (cat.name || '').toLowerCase().replace(/\s+/g, '');
                        const emoji = categoryEmojis[key] || categoryEmojis[nameKey] || '🛒';
                        return (
                          <Link
                            key={cat.id}
                            to={`/product?category=${(cat.id || '').toLowerCase()}`}
                            onClick={() => { setIsMobileMenuOpen(false); setIsMobileCategoriesOpen(false); }}
                            className="flex items-center gap-2.5 py-2 group"
                          >
                            <span className="text-base">{emoji}</span>
                            <span className="text-xs font-bold text-stone-600 group-hover:text-primary transition-colors capitalize">{cat.name}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <NavLink
                  key={link.name}
                  to={link.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `text-xs font-bold uppercase tracking-wider py-2 transition-colors ${isActive ? 'text-primary' : 'text-stone-600'}`
                  }
                >
                  {link.name}
                </NavLink>
              )
            )}
          </nav>
        )}
      </header>
    </>
  );
};