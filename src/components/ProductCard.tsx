import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Heart, ShoppingBag, Check } from 'lucide-react';
import type { Product } from '../types';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: () => void;
  onAddToCart: (weight: number) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
}) => {
  const [selectedWeight, setSelectedWeight] = useState<number>(0.5);
  const [added, setAdded] = useState(false);

  // Generate weight options from 0.5 kg to 5.0 kg (step 0.5 kg) for luxury packaging
  const weightOptions: number[] = [];
  for (let w = 0.5; w <= 5.0; w += 0.5) {
    weightOptions.push(w);
  }

  // Scale price based on weight (base is 0.5 kg)
  const currentPrice = Math.round(product.price * (selectedWeight / 0.5));
  const currentOriginalPrice = Math.round(product.originalPrice * (selectedWeight / 0.5));

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onAddToCart(selectedWeight);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  // Determine badges
  const isSale = product.discount > 0;
  const isBestSeller = product.bestSeller;
  const isNew = product.rating >= 4.9 && !isBestSeller;

  return (
    <motion.div
      id={`product-card-${product.id}`}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl bg-white border border-stone-100 p-4 transition-all duration-300 hover:shadow-xl hover:shadow-stone-200/50"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Badges / Wishlist Overlay */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5">
        {isSale && (
          <span className="rounded-full bg-red-50 px-3 py-1 text-[10px] font-bold tracking-wider text-red-600 uppercase">
            {product.discount}% OFF
          </span>
        )}
        {isBestSeller && (
          <span className="rounded-full bg-amber-50 px-3 py-1 text-[10px] font-bold tracking-wider text-amber-700 uppercase">
            Best Seller
          </span>
        )}
        {isNew && (
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold tracking-wider text-emerald-700 uppercase">
            New Arrival
          </span>
        )}
      </div>

      {/* Wishlist Button */}
      <motion.button
        id={`wishlist-btn-${product.id}`}
        title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onToggleWishlist();
        }}
        whileTap={{ scale: 0.8 }}
        className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-stone-100 bg-white/80 shadow-sm backdrop-blur-sm transition-colors hover:bg-white text-stone-600 hover:text-red-500"
      >
        <Heart
          className={`h-4 w-4 transition-colors ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`}
        />
      </motion.button>

      {/* Product Image Link */}
      <Link to={`/product/${product.id}`} className="relative block overflow-hidden rounded-xl bg-stone-50 aspect-square">
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-contain p-4 transition-transform duration-700 ease-out group-hover:scale-105"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23F3F4F6"/><circle cx="50" cy="50" r="30" fill="%23E5E7EB"/></svg>';
          }}
        />
        {/* Subtle Overlay glow on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-stone-900/5 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      </Link>

      {/* Product Info */}
      <div className="mt-4 flex flex-col flex-grow">
        <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
          {product.category}
        </span>
        
        <Link to={`/product/${product.id}`} className="mt-1.5 block">
          <h4 className="text-base font-bold text-stone-900 line-clamp-1 hover:text-primary transition-colors" title={product.name}>
            {product.name}
          </h4>
        </Link>

        {/* Rating */}
        <div className="mt-1.5 flex items-center gap-1">
          <div className="flex text-amber-400">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`h-3 w-3 ${i < Math.floor(product.rating) ? 'fill-amber-400' : 'text-stone-200'}`}
              />
            ))}
          </div>
          <span className="text-xs text-stone-400 font-medium">({product.reviewsCount})</span>
        </div>

        {/* Weight Selector */}
        <div className="mt-3">
          <label htmlFor={`weight-${product.id}`} className="sr-only">Weight</label>
          <select
            id={`weight-${product.id}`}
            value={selectedWeight}
            onChange={(e) => setSelectedWeight(parseFloat(e.target.value))}
            className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs text-stone-600 outline-none transition-colors hover:border-stone-300 focus:border-primary focus:ring-1 focus:ring-primary/20 cursor-pointer"
          >
            {weightOptions.map((w) => (
              <option key={w} value={w}>
                {w.toFixed(1)} kg
              </option>
            ))}
          </select>
        </div>

        {/* Bottom Price & Add to Cart */}
        <div className="mt-4 flex items-center justify-between pt-2 border-t border-stone-50">
          <div className="flex flex-col">
            <span className="text-lg font-extrabold text-stone-950">₹{currentPrice}</span>
            {currentOriginalPrice > currentPrice && (
              <span className="text-xs text-stone-400 line-through">₹{currentOriginalPrice}</span>
            )}
          </div>

          <motion.button
            id={`add-cart-btn-${product.id}`}
            onClick={handleQuickAdd}
            whileTap={{ scale: 0.95 }}
            className={`flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-bold tracking-wide transition-all ${
              added
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-200'
                : 'bg-primary text-white shadow-md shadow-primary/10 hover:bg-primary-hover hover:shadow-primary/20'
            }`}
          >
            <AnimatePresence mode="wait">
              {added ? (
                <motion.div
                  key="added"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  className="flex items-center gap-1"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>Added</span>
                </motion.div>
              ) : (
                <motion.div
                  key="add"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  className="flex items-center gap-1"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  <span>Add</span>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};
