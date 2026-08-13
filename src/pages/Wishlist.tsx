import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import type { Product } from '../types';

interface WishlistProps {
  wishlistItems: Product[];
  onRemoveFromWishlist: (productId: string) => void;
  onAddToCart: (product: Product) => void;
}

export const Wishlist: React.FC<WishlistProps> = ({
  wishlistItems,
  onRemoveFromWishlist,
  onAddToCart,
}) => {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      
      {/* Title */}
      <div className="border-b border-stone-250/20 pb-6 mb-8 text-left">
        <span className="text-[10px] font-bold tracking-widest text-primary uppercase">Saved Items</span>
        <h2 className="font-editorial text-3xl font-semibold text-stone-900 mt-1 flex items-center gap-2">
          <Heart className="h-6 w-6 text-red-500 fill-red-500" /> My Wishlist
        </h2>
      </div>

      {wishlistItems.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-stone-100 p-8 flex flex-col items-center shadow-sm">
          <span className="text-5xl mb-4 font-editorial">💝</span>
          <h4 className="font-editorial text-lg font-bold text-stone-900">Your wishlist is empty</h4>
          <p className="text-xs text-stone-400 mt-1 max-w-[280px] leading-relaxed">
            Explore our collection and click the heart icon on any gourmet product to save it here.
          </p>
          <Link
            to="/product"
            className="mt-6 rounded-full bg-primary hover:bg-primary-hover text-white px-8 py-3 text-xs font-bold transition-all shadow-md shadow-primary/10"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
          {wishlistItems.map((prod) => (
            <ProductCard
              key={prod.id}
              product={prod}
              isWishlisted={true}
              onToggleWishlist={() => onRemoveFromWishlist(prod.id)}
              onAddToCart={() => onAddToCart(prod)}
            />
          ))}
        </div>
      )}
    </div>
  );
};
