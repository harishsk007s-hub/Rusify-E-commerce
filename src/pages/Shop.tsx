import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { SlidersHorizontal, ArrowUpDown, Star, RefreshCw } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import type { Product, Category } from '../types';

interface ShopProps {
  products: Product[];
  categories: Category[];
  wishlist: string[];
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, weight: number) => void;
  searchQuery: string;
}

const categoryEmojis: Record<string, string> = {
  all: "🍛",
  offers: "🏷️",
  appalam: "🥞",
  millets: "🌾",
  pickles: "🏺",
  vadagam: "🧆",
  combos: "📦",
  cosmetics: "💄",
  dryfish: "🐟",
};

export const Shop: React.FC<ShopProps> = ({
  products,
  categories,
  wishlist,
  onToggleWishlist,
  onAddToCart,
  searchQuery,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get('category') || 'all';

  const [selectedCategory, setSelectedCategory] = useState<string>(categoryParam);
  const [sortBy, setSortBy] = useState<string>('recommended');
  const [priceRange, setPriceRange] = useState<number>(600);
  const [minRating, setMinRating] = useState<number>(0);
  const [showOnlyBestsellers, setShowOnlyBestsellers] = useState<boolean>(false);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState<boolean>(false);

  // Sync category select with URL parameters
  useEffect(() => {
    const param = searchParams.get('category') || 'all';
    if (param !== selectedCategory) {
      setSelectedCategory(param);
    }
  }, [searchParams]);

  useEffect(() => {
    let result = [...products];

    // 1. Filter by category
    if (selectedCategory !== 'all') {
      result = result.filter((p) => p.category === selectedCategory);
    }

    // 2. Filter by search query
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.ingredients.toLowerCase().includes(q)
      );
    }

    // 3. Filter by price
    result = result.filter((p) => p.price <= priceRange);

    // 4. Filter by rating
    if (minRating > 0) {
      result = result.filter((p) => p.rating >= minRating);
    }

    // 5. Filter by bestseller
    if (showOnlyBestsellers) {
      result = result.filter((p) => p.bestSeller);
    }

    // 6. Apply sorting
    if (sortBy === 'price-asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'name') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    setFilteredProducts(result);
  }, [products, selectedCategory, searchQuery, sortBy, priceRange, minRating, showOnlyBestsellers]);

  const handleCategorySelect = (catId: string) => {
    setSelectedCategory(catId);
    if (catId === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', catId);
    }
    setSearchParams(searchParams);
  };

  const resetFilters = () => {
    setSelectedCategory('all');
    searchParams.delete('category');
    setSearchParams(searchParams);
    setSortBy('recommended');
    setPriceRange(600);
    setMinRating(0);
    setShowOnlyBestsellers(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Editorial Header */}
      <div className="border-b border-stone-250/20 pb-6 mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold tracking-widest text-primary uppercase">Catalog</span>
          <h2 className="font-editorial text-4xl sm:text-5xl font-bold text-stone-900 mt-1.5">
            Gourmet Pantry Shop
          </h2>
          <p className="text-sm sm:text-base text-stone-500 mt-2">
            Carefully curated, small-batch traditional goods.
          </p>
        </div>

        {/* Toolbar Controls */}
        <div className="flex items-center gap-3 self-end w-full md:w-auto justify-between md:justify-end">
          <button
            onClick={() => setIsMobileFilterOpen(true)}
            className="lg:hidden flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-xs font-bold text-stone-700 hover:bg-stone-50"
          >
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </button>

          <div className="flex flex-wrap items-center gap-4">
            {/* Category Dropdown Selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold text-stone-450 whitespace-nowrap">Category:</span>
              <select
                id="category-dropdown-select"
                value={selectedCategory}
                onChange={(e) => handleCategorySelect(e.target.value)}
                className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 outline-none hover:border-stone-300 focus:border-primary cursor-pointer"
              >
                <option value="all">🍛 All Items</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {(categoryEmojis[cat.id] || "🍽️") + " " + cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort Dropdown Selector */}
            <div className="flex items-center gap-2">
              <ArrowUpDown className="h-3.5 w-3.5 text-stone-400" />
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 outline-none hover:border-stone-300 focus:border-primary cursor-pointer"
              >
                <option value="recommended">Recommended</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
                <option value="name">Name A-Z</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Sidebar Filter (Desktop) */}
        <aside className="hidden lg:block space-y-8 pr-4">
          
          {/* Categories Filter Block */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-stone-900 mb-4">Categories</h4>
            <div className="flex flex-col gap-1.5">
              <button
                onClick={() => handleCategorySelect('all')}
                className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
                  selectedCategory === 'all'
                    ? 'bg-primary text-white shadow-sm shadow-primary/10'
                    : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                }`}
              >
                <span className="flex items-center gap-2"><span>🍛</span> All Items</span>
                <span className="text-[10px] opacity-70">({products.length})</span>
              </button>
              {categories.map((cat) => {
                const count = products.filter((p) => p.category === cat.id).length;
                return (
                  <button
                    key={cat.id}
                    onClick={() => handleCategorySelect(cat.id)}
                    className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
                      selectedCategory === cat.id
                        ? 'bg-primary text-white shadow-sm shadow-primary/10'
                        : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>{categoryEmojis[cat.id] || "🍽️"}</span>
                      {cat.name}
                    </span>
                    <span className="text-[10px] opacity-70">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Price Range Filter Block */}
          <div className="border-t border-stone-200/60 pt-6">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-stone-900">Max Price</h4>
              <span className="text-xs font-bold text-primary">₹{priceRange}</span>
            </div>
            <input
              type="range"
              min="50"
              max="1000"
              step="10"
              value={priceRange}
              onChange={(e) => setPriceRange(parseInt(e.target.value))}
              className="w-full h-1 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-primary"
            />
            <div className="flex justify-between text-[10px] text-stone-400 font-bold mt-1">
              <span>₹50</span>
              <span>₹1000</span>
            </div>
          </div>

          {/* Star Rating Filter Block */}
          <div className="border-t border-stone-200/60 pt-6">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-stone-900 mb-4">Minimum Rating</h4>
            <div className="flex flex-col gap-2">
              {[0, 4.5, 4.7, 4.9].map((rate) => (
                <button
                  key={rate}
                  onClick={() => setMinRating(rate)}
                  className={`flex items-center gap-2 text-xs font-semibold ${
                    minRating === rate ? 'text-primary font-bold' : 'text-stone-500 hover:text-stone-850'
                  }`}
                >
                  <div className={`h-4 w-4 rounded-md border flex items-center justify-center transition-colors ${
                    minRating === rate ? 'border-primary bg-primary text-white' : 'border-stone-300 bg-white'
                  }`}>
                    {minRating === rate && <span className="text-[10px] font-bold">✓</span>}
                  </div>
                  {rate === 0 ? (
                    <span>Any Rating</span>
                  ) : (
                    <span className="flex items-center gap-1">
                      {rate.toFixed(1)}+ <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Special Toggle filter Block */}
          <div className="border-t border-stone-200/60 pt-6">
            <button
              onClick={() => setShowOnlyBestsellers(!showOnlyBestsellers)}
              className={`flex items-center gap-2.5 text-xs font-semibold ${
                showOnlyBestsellers ? 'text-primary font-bold' : 'text-stone-500 hover:text-stone-850'
              }`}
            >
              <div className={`h-4 w-4 rounded-md border flex items-center justify-center transition-colors ${
                showOnlyBestsellers ? 'border-primary bg-primary text-white' : 'border-stone-300 bg-white'
              }`}>
                {showOnlyBestsellers && <span className="text-[10px] font-bold">✓</span>}
              </div>
              <span>Show Best Sellers Only</span>
            </button>
          </div>

          {/* Reset button */}
          <div className="border-t border-stone-200/60 pt-6">
            <button
              onClick={resetFilters}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-stone-200 hover:border-stone-300 bg-white py-2.5 text-xs font-bold text-stone-600 hover:text-primary transition-colors cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Clear Filters
            </button>
          </div>

        </aside>

        {/* Catalog Main Panel */}
        <main className="lg:col-span-3">
          <div className="text-xs text-stone-400 font-semibold mb-6 flex justify-between items-center">
            <span>
              Showing <strong>{filteredProducts.length}</strong> products
              {searchQuery && ` matching "${searchQuery}"`}
            </span>
            {selectedCategory !== 'all' && (
              <span className="rounded-full bg-stone-100 px-3 py-1 font-bold text-stone-600 uppercase text-[9px] tracking-wider">
                {selectedCategory}
              </span>
            )}
          </div>

          {filteredProducts.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20 bg-white rounded-2xl border border-stone-100 p-8 flex flex-col items-center"
            >
              <span className="text-4xl">🥨</span>
              <h4 className="font-editorial text-lg font-bold text-stone-900 mt-4">No Products Found</h4>
              <p className="text-xs text-stone-400 mt-1 max-w-[280px] leading-relaxed">
                We couldn't find items matching your criteria. Try adjusting the filters or clear all options to start over.
              </p>
              <button
                onClick={resetFilters}
                className="mt-6 rounded-full bg-primary hover:bg-primary-hover text-white px-6 py-2 text-xs font-bold transition-all shadow-md shadow-primary/10 hover:shadow-primary/20 cursor-pointer"
              >
                Show All Products
              </button>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence>
                {filteredProducts.map((prod) => (
                  <ProductCard
                    key={prod.id}
                    product={prod}
                    isWishlisted={wishlist.includes(prod.id)}
                    onToggleWishlist={() => onToggleWishlist(prod.id)}
                    onAddToCart={(weight) => onAddToCart(prod, weight)}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </main>
      </div>

      {/* Mobile Drawer Filter Drawer Overlay */}
      <AnimatePresence>
        {isMobileFilterOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileFilterOpen(false)}
              className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm lg:hidden"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 z-50 w-full max-w-xs bg-white p-6 shadow-2xl overflow-y-auto lg:hidden flex flex-col justify-between"
            >
              <div className="space-y-6">
                <div className="flex justify-between items-center pb-4 border-b border-stone-100">
                  <h3 className="font-editorial text-lg font-bold text-stone-900">Filters</h3>
                  <button
                    onClick={() => setIsMobileFilterOpen(false)}
                    className="h-8 w-8 rounded-full border border-stone-250/20 flex items-center justify-center text-stone-600 hover:bg-stone-50"
                  >
                    ✕
                  </button>
                </div>

                {/* Categories */}
                <div>
                  <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-stone-400 mb-3.5">Categories</h4>
                  <div className="flex flex-col gap-1">
                    <button
                      onClick={() => { handleCategorySelect('all'); setIsMobileFilterOpen(false); }}
                      className={`flex items-center justify-between rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                        selectedCategory === 'all' ? 'bg-primary text-white' : 'text-stone-600'
                      }`}
                    >
                      <span className="flex items-center gap-2"><span>🍛</span> All Items</span>
                    </button>
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => { handleCategorySelect(cat.id); setIsMobileFilterOpen(false); }}
                        className={`flex items-center justify-between rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                          selectedCategory === cat.id ? 'bg-primary text-white' : 'text-stone-600'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span>{categoryEmojis[cat.id] || "🍽️"}</span>
                          {cat.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price */}
                <div className="border-t border-stone-100 pt-5">
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-stone-400">Max Price</h4>
                    <span className="text-xs font-bold text-primary">₹{priceRange}</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="1000"
                    step="10"
                    value={priceRange}
                    onChange={(e) => setPriceRange(parseInt(e.target.value))}
                    className="w-full h-1 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-primary"
                  />
                </div>

                {/* Rating */}
                <div className="border-t border-stone-100 pt-5">
                  <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-stone-400 mb-3">Minimum Rating</h4>
                  <div className="flex flex-col gap-2">
                    {[0, 4.5, 4.7, 4.9].map((rate) => (
                      <button
                        key={rate}
                        onClick={() => setMinRating(rate)}
                        className={`flex items-center gap-2 text-xs font-semibold ${
                          minRating === rate ? 'text-primary font-bold' : 'text-stone-500'
                        }`}
                      >
                        <div className={`h-4 w-4 rounded-md border flex items-center justify-center ${
                          minRating === rate ? 'border-primary bg-primary text-white' : 'border-stone-300 bg-white'
                        }`}>
                          {minRating === rate && <span className="text-[10px]">✓</span>}
                        </div>
                        {rate === 0 ? <span>Any Rating</span> : <span>{rate.toFixed(1)}+ Stars</span>}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Bestseller */}
                <div className="border-t border-stone-100 pt-5">
                  <button
                    onClick={() => setShowOnlyBestsellers(!showOnlyBestsellers)}
                    className={`flex items-center gap-2.5 text-xs font-semibold ${
                      showOnlyBestsellers ? 'text-primary font-bold' : 'text-stone-500'
                    }`}
                  >
                    <div className={`h-4 w-4 rounded-md border flex items-center justify-center ${
                      showOnlyBestsellers ? 'border-primary bg-primary text-white' : 'border-stone-300 bg-white'
                    }`}>
                      {showOnlyBestsellers && <span className="text-[10px]">✓</span>}
                    </div>
                    <span>Show Best Sellers Only</span>
                  </button>
                </div>
              </div>

              <div className="mt-8 flex gap-3">
                <button
                  onClick={() => { resetFilters(); setIsMobileFilterOpen(false); }}
                  className="flex-1 rounded-xl border border-stone-200 bg-white py-2.5 text-xs font-bold text-stone-600"
                >
                  Reset
                </button>
                <button
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="flex-1 rounded-xl bg-primary text-white py-2.5 text-xs font-bold"
                >
                  Apply
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
};
