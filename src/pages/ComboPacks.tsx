import React from 'react';
import { Sparkles } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import type { Product } from '../types';

interface ComboPacksProps {
  products: Product[];
  wishlist: string[];
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, weight: number) => void;
}

export const ComboPacks: React.FC<ComboPacksProps> = ({
  products,
  wishlist,
  onToggleWishlist,
  onAddToCart,
}) => {
  const combos = products.filter((p) => p.category === 'combos');

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      
      {/* Title */}
      <div className="border-b border-stone-250/20 pb-6 mb-8 text-left">
        <span className="text-[10px] font-bold tracking-widest text-primary uppercase">Curated Collections</span>
        <h2 className="font-editorial text-3xl font-semibold text-stone-900 mt-1 flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-accent" /> Combo Gift Packs
        </h2>
        <p className="text-xs text-stone-500 mt-1">
          Specially curated combinations of our premium appalams, pure ghee sweets, and traditional savories. Perfect for home celebrations or premium festive gifting.
        </p>
      </div>

      {combos.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-stone-100 p-8 flex flex-col items-center shadow-sm">
          <span className="text-5xl mb-4 font-editorial">📦</span>
          <h4 className="font-editorial text-lg font-bold text-stone-900">No Combos Available</h4>
          <p className="text-xs text-stone-400 mt-1 max-w-[280px] leading-relaxed">
            Please check back later for our exclusive combos and curated gift box pairings.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
          {combos.map((prod) => (
            <ProductCard
              key={prod.id}
              product={prod}
              isWishlisted={wishlist.includes(prod.id)}
              onToggleWishlist={() => onToggleWishlist(prod.id)}
              onAddToCart={(weight) => onAddToCart(prod, weight)}
            />
          ))}
        </div>
      )}
    </div>
  );
};
